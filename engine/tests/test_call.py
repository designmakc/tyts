"""A call recorded from the whole computer's sound: the microphone as "me", the system's sound split by voice,
and the summary kept in transcript.json (searched, exported, kept when transcribed again)."""

import json
import os
import sqlite3

import numpy as np
import pytest

import app as engine
import audio
import export
import jobs
import settings as settings_module
from jobs import Worker
from store import Store
from test_security import KEY, Client

MIC, SYSTEM = 0.1, 0.2  # each track's samples, so the fake model knows which one it hears
SUMMARY = {"text": "### Short\nThe budget is approved.", "template": "general", "mine": False, "language": "en", "made": "2026-11-06T12:00:00"}


def w(word, start, end):
    return {"word": word, "start": start, "end": end}


class FakeModel:
    name, device, compute = "fake", "cpu", "int8"

    def transcribe(self, samples, language, hotwords, step):
        if abs(float(samples[-1]) - MIC) < 1e-6:
            # My microphone heard me, and the speakers' "hello" a moment after they said it.
            return [{"words": [w(" unique", 0, 0.5), w(" hello", 5.1, 5.6)]}], "en"
        return [{"words": [w(" hello", 5, 5.5), w(" budget", 6, 6.5)]}], "en"


class FakeBench:
    def words(self, *args):
        pass


@pytest.fixture()
def client(tmp_path, monkeypatch):
    s = settings_module.Settings(tmp_path / "speech.json")
    s.update({"dataDir": str(tmp_path / "Transcripts")})
    monkeypatch.setattr(engine, "settings", s)
    monkeypatch.setattr(engine.state, "store", None)
    monkeypatch.setattr(engine.worker, "submit", lambda id: None)
    return Client()


def worker() -> Worker:
    """The real job code, with the sound and the models made up."""
    out = object.__new__(Worker)
    out.settings = engine.settings
    out.get_store = engine.state.get_store
    out.words_model = lambda: FakeModel()
    out.bench = FakeBench()
    out.yield_to_dictation = lambda: None
    out._speakers = lambda id, samples, wanted, progress: ([(0, 10, "SPEAKER_00")], "ok")
    out.diarizer = jobs.Diarizer()
    return out


@pytest.fixture()
def fake_sound(monkeypatch):
    def decode(path, progress=None):
        return np.full(audio.RATE * 10, MIC if "mic" in str(path) else SYSTEM, dtype=np.float32)

    monkeypatch.setattr(audio, "decode", decode)
    monkeypatch.setattr(audio, "save_opus", lambda samples, path, **kw: path.write_bytes(b"ogg"))


def record(client) -> str:
    started = client.post("/recordings", headers=KEY, json={"source": "system", "app": "Zoom", "tracks": {"mic": {"startedAt": 0}, "system": {"startedAt": 0}}})
    assert started.status_code == 200
    id = started.json()["id"]
    for track in ("mic", "system"):
        assert client.request("PUT", f"/recordings/{id}/{track}/0", headers=KEY, content=b"webm").status_code == 204
    assert client.post(f"/recordings/{id}/finish", headers=KEY, json={"lost": 2}).status_code == 200
    return id


def test_a_call_is_recorded_from_two_tracks_with_its_program_and_lost_chunks(client, fake_sound):
    id = record(client)
    store = engine.state.get_store()
    row = store.row(id)
    assert row["title"] == "Call" and row["source"] == "system"
    assert row["job"]["app"] == "Zoom" and row["job"]["lost"] == 2
    # The library names the program while it records and once it is done (the job is cut down then).
    assert [r["app"] for r in client.get("/transcripts", headers=KEY).json()] == ["Zoom"]
    worker()._transcribe(id, store.row(id))
    t = store.transcript(id)
    assert t["app"] == "Zoom" and t["lost"] == 2
    assert [r["app"] for r in client.get("/transcripts", headers=KEY).json()] == ["Zoom"]
    assert [r["app"] for r in client.get("/transcripts", headers=KEY, params={"q": "budget"}).json()] == ["Zoom"]
    # The two-track way: my microphone is "me", the echo of their "hello" is gone from it.
    assert [(u["speaker"], u["text"]) for u in t["utterances"]] == [("me", "unique"), ("S1", "hello budget")]
    assert {x["track"] for x in t["words"]} == {"mic", "system"}


def test_no_lost_chunks_are_not_written(client, fake_sound):
    started = client.post("/recordings", headers=KEY, json={"source": "system", "tracks": {"system": {"startedAt": 0}}})
    id = started.json()["id"]
    client.request("PUT", f"/recordings/{id}/system/0", headers=KEY, content=b"webm")
    assert client.post(f"/recordings/{id}/finish", headers=KEY, json={"lost": 0}).status_code == 200
    worker()._transcribe(id, engine.state.get_store().row(id))
    t = engine.state.get_store().transcript(id)
    assert "lost" not in t and "app" not in t


def test_bad_lost_and_long_app(client):
    long = client.post("/recordings", headers=KEY, json={"source": "system", "app": "x" * 200, "tracks": {"system": {"startedAt": 0}}})
    assert len(engine.state.get_store().row(long.json()["id"])["job"]["app"]) == 80
    id = long.json()["id"]
    client.request("PUT", f"/recordings/{id}/system/0", headers=KEY, content=b"webm")
    assert client.post(f"/recordings/{id}/finish", headers=KEY, json={"lost": -1}).status_code == 400


def test_a_summary_made_before_is_kept_searched_and_survives_a_redo(client, fake_sound):
    """Tyts no longer makes summaries; one made by an earlier Tyts stays in its transcript."""
    id = record(client)
    store = engine.state.get_store()
    worker()._transcribe(id, store.row(id))
    store.save(id, {**store.transcript(id), "summary": SUMMARY})
    assert [r["summarized"] for r in client.get("/transcripts", headers=KEY).json()] == [1]
    assert [r["id"] for r in client.get("/transcripts", headers=KEY, params={"q": "approved"}).json()] == [id]
    # Transcribed again from its saved sound: the summary, the program and the lost chunks stay.
    store.update(id, status="queued", job={"kind": "system", "task": "redo", "keepAudio": True,
                                           "inputs": [{"path": str(store.folder(id) / "audio.ogg"), "track": "main", "offset": 0, "temp": False}]})
    worker()._transcribe(id, store.row(id))
    t = store.transcript(id)
    assert t["summary"] == SUMMARY and t["app"] == "Zoom" and t["lost"] == 2


def test_an_older_library_gets_the_new_columns(tmp_path):
    db = sqlite3.connect(tmp_path / "index.db")
    db.executescript("""
        create table transcripts(id text primary key, title text not null, source text not null, created text not null,
          duration real default 0, status text not null, stage text default '', progress real default 0,
          error text default '', language text default '', speakers_status text default '', job text default '{}', touched text default '');
        insert into transcripts(id, title, source, created, status) values('2026-01-01_000000-abcd', 'Old', 'file', '2026-01-01T00:00:00', 'done');
    """)
    db.commit()
    db.close()
    row = Store(tmp_path).list()[0]
    assert row["summarized"] == 0 and row["app"] is None


T = {
    "title": "Weekly sync", "created": "2026-03-05T14:07:00", "duration": 125, "source": "system",
    "speakers": {"me": {"name": "Me"}, "S1": {"name": "Speaker 1"}},
    "utterances": [{"speaker": "me", "start": 0, "end": 4, "text": "Hello there."}, {"speaker": "S1", "start": 5, "end": 7, "text": "Fine."}],
    "summary": {**SUMMARY, "text": "### Decisions\n- Ship on Friday"},
}


def test_exports_put_the_summary_on_top(tmp_path):
    md = export.to_md(T)
    assert "Call" in export.meta_line(T)
    assert md.index("## Summary") < md.index("- Ship on Friday") < md.index("Hello there.")
    txt = export.to_txt(T)
    assert txt.index("Summary") < txt.index("- Ship on Friday") < txt.index("Hello there.")
    export.to_docx(T, tmp_path / "t.docx")
    from docx import Document
    paragraphs = [p.text for p in Document(str(tmp_path / "t.docx")).paragraphs]
    assert paragraphs.index("Summary") < paragraphs.index("Ship on Friday") < next(i for i, p in enumerate(paragraphs) if "Hello there." in p)


def test_notes_are_kept_searched_exported_and_no_edit(client, fake_sound):
    id = record(client)
    store = engine.state.get_store()
    worker()._transcribe(id, store.row(id))
    got = client.request("PATCH", f"/transcripts/{id}", headers=KEY, json={"notes": "Ask Olga about the invoice"})
    assert got.status_code == 200 and got.json()["notes"] == "Ask Olga about the invoice"
    t = store.transcript(id)
    assert t["notes"] == "Ask Olga about the invoice" and "edited" not in t
    assert [r["id"] for r in client.get("/transcripts", headers=KEY, params={"q": "invoice"}).json()] == [id]
    md = export.to_md(t)
    assert md.index("## Notes") < md.index("Ask Olga") < md.index("## Transcript")
    # Cut to its most; emptied, it is gone.
    client.request("PATCH", f"/transcripts/{id}", headers=KEY, json={"notes": "x" * (engine.NOTES_MAX + 5)})
    assert len(store.transcript(id)["notes"]) == engine.NOTES_MAX
    client.request("PATCH", f"/transcripts/{id}", headers=KEY, json={"notes": "  "})
    assert "notes" not in store.transcript(id)
    assert client.get("/transcripts", headers=KEY, params={"q": "invoice"}).json() == []


def test_exports_without_a_summary_are_as_before():
    plain = {k: v for k, v in T.items() if k != "summary"}
    assert "Summary" not in export.to_md(plain) and "Summary" not in export.to_txt(plain)
    assert "Transcript" not in export.to_txt(plain)


def test_notes_typed_while_the_call_records_become_the_transcripts_and_survive_a_redo(client, fake_sound):
    started = client.post("/recordings", headers=KEY, json={"source": "system", "app": "Zoom", "tracks": {"mic": {"startedAt": 0}, "system": {"startedAt": 0}}})
    id = started.json()["id"]
    assert client.get(f"/recordings/{id}/notes", headers=KEY).json() == {"notes": ""}
    assert client.request("PUT", f"/recordings/{id}/notes", headers=KEY, json={"notes": "Send the offer by Friday"}).status_code == 204
    assert client.get(f"/recordings/{id}/notes", headers=KEY).json() == {"notes": "Send the offer by Friday"}
    for track in ("mic", "system"):
        client.request("PUT", f"/recordings/{id}/{track}/0", headers=KEY, content=b"webm")
    client.post(f"/recordings/{id}/finish", headers=KEY, json={})
    store = engine.state.get_store()
    worker()._transcribe(id, store.row(id))
    assert store.transcript(id)["notes"] == "Send the offer by Friday"
    # Made: the notes are the transcript's now, and a redo keeps what was changed there.
    assert client.request("PUT", f"/recordings/{id}/notes", headers=KEY, json={"notes": "x"}).status_code == 409
    client.request("PATCH", f"/transcripts/{id}", headers=KEY, json={"notes": "Sent"})
    store.update(id, status="queued", job={"kind": "system", "task": "redo", "keepAudio": True,
                                           "inputs": [{"path": str(store.folder(id) / "audio.ogg"), "track": "main", "offset": 0, "temp": False}]})
    worker()._transcribe(id, store.row(id))
    assert store.transcript(id)["notes"] == "Sent"
    assert client.get("/recordings/nope/notes", headers=KEY).status_code == 404


def test_speaker_hints_are_marks_not_edits(client, fake_sound):
    id = client.post("/recordings", headers=KEY, json={"source": "system", "tracks": {"system": {"startedAt": 0}}}).json()["id"]
    client.request("PUT", f"/recordings/{id}/system/0", headers=KEY, content=b"webm")
    client.post(f"/recordings/{id}/finish", headers=KEY, json={})
    store = engine.state.get_store()
    worker()._transcribe(id, store.row(id))
    speaker = next(iter(store.transcript(id)["speakers"]))
    got = client.request("PATCH", f"/transcripts/{id}", headers=KEY, json={
        "speakerHints": {speaker: "Olga Petrova", "S9": "Nobody", "me": "Me Myself"},
    })
    assert got.status_code == 200
    t = store.transcript(id)
    assert t["speakerHints"] == ({speaker: "Olga Petrova"} if speaker != "me" else {})
    assert "edited" not in t
    client.request("PATCH", f"/transcripts/{id}", headers=KEY, json={"speakerHints": {speaker: None}})
    t = store.transcript(id)
    assert "speakerHints" not in t
    # Only Tyts: no key, or a page's Origin, is refused.
    assert client.request("PATCH", f"/transcripts/{id}", json={"speakerHints": {}}).status_code == 401
    assert client.request("PATCH", f"/transcripts/{id}", headers={"origin": "chrome-extension://" + "a" * 32}, json={"speakerHints": {}}).status_code in (401, 403)


def test_speakers_turned_off_load_no_model_and_keep_no_voice(client, fake_sound, monkeypatch):
    """Tyts's switches (callSpeakers, callVoices): off, the speakers' model is never asked for; voices are neither kept nor offered."""
    kept = []
    monkeypatch.setattr(jobs.voices.known, "keep", lambda id, prints: kept.append(id))
    monkeypatch.setattr(jobs.voices.known, "suggest", lambda id, t: {"S1": {"name": "Olga", "score": 0.9}})
    engine.settings.update({"speakers": False})
    w = worker()
    del w._speakers  # the real one: it must not reach the model
    w.diarizer.load = lambda token: pytest.fail("the speakers' model was loaded")
    id = record(client)
    store = engine.state.get_store()
    w._transcribe(id, store.row(id))
    t = store.transcript(id)
    assert t["speakersStatus"] == "off" and t["utterances"]
    assert client.post(f"/transcripts/{id}/speakers", headers=KEY, json={}).status_code == 409
    # Speakers on, voices off: the turns are made, nothing of a voice is kept or offered.
    engine.settings.update({"speakers": True, "voices": False})
    kept.clear()
    id = record(client)
    worker()._transcribe(id, store.row(id))
    assert kept == []
    assert client.get(f"/transcripts/{id}", headers=KEY).json()["transcript"]["voiceHints"] == {}
    engine.settings.update({"voices": True})
    assert client.get(f"/transcripts/{id}", headers=KEY).json()["transcript"]["voiceHints"] != {}
    id = record(client)
    worker()._transcribe(id, store.row(id))
    assert kept == [id]
