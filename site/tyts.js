(() => {
'use strict';
const IC = {"volume-2":"<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/> <path d=\"M16 9a5 5 0 0 1 0 6\"/> <path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\"/>","languages":"<path d=\"m5 8 6 6\"/> <path d=\"m4 14 6-6 2-3\"/> <path d=\"M2 5h12\"/> <path d=\"M7 2h1\"/> <path d=\"m22 22-5-10-5 10\"/> <path d=\"M14 18h6\"/>","scan-text":"<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/> <path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/> <path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/> <path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/> <path d=\"M7 8h8\"/> <path d=\"M7 12h10\"/> <path d=\"M7 16h6\"/>","keyboard":"<path d=\"M10 8h.01\"/> <path d=\"M12 12h.01\"/> <path d=\"M14 8h.01\"/> <path d=\"M16 12h.01\"/> <path d=\"M18 8h.01\"/> <path d=\"M6 8h.01\"/> <path d=\"M7 16h10\"/> <path d=\"M8 12h.01\"/> <rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/>","mic":"<path d=\"M12 19v3\"/> <path d=\"M19 10v2a7 7 0 0 1-14 0v-2\"/> <rect x=\"9\" y=\"2\" width=\"6\" height=\"13\" rx=\"3\"/>","audio-lines":"<path d=\"M2 10v3\"/> <path d=\"M6 6v11\"/> <path d=\"M10 3v18\"/> <path d=\"M14 8v7\"/> <path d=\"M18 5v13\"/> <path d=\"M22 10v3\"/>","spell-check":"<path d=\"m20 15-5.5 5.5L12 18\"/> <path d=\"m4 16 6-12 5.115 10.23\"/> <path d=\"M6 12h8\"/>","download":"<path d=\"M12 15V3\"/> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/> <path d=\"m7 10 5 5 5-5\"/>","copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/> <path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","play":"<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\"/>","pause":"<rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/> <rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/>","check":"<path d=\"M20 6 9 17l-5-5\"/>","star":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\"/>","file-audio":"<path d=\"M4 6.835V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-.343\"/> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/> <path d=\"M2 19a2 2 0 0 1 4 0v1a2 2 0 0 1-4 0v-4a6 6 0 0 1 12 0v4a2 2 0 0 1-4 0v-1a2 2 0 0 1 4 0\"/>","users":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/> <path d=\"M16 3.128a4 4 0 0 1 0 7.744\"/> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/> <circle cx=\"9\" cy=\"7\" r=\"4\"/>","lock":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/> <path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/>","monitor":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/> <line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\"/> <line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\"/>","video":"<path d=\"m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5\"/> <rect x=\"2\" y=\"6\" width=\"14\" height=\"12\" rx=\"2\"/>","hard-drive":"<path d=\"M10 16h.01\"/> <path d=\"M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/> <path d=\"M21.946 12.013H2.054\"/> <path d=\"M6 16h.01\"/>","globe":"<circle cx=\"12\" cy=\"12\" r=\"10\"/> <path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/> <path d=\"M2 12h20\"/>","monitor-speaker":"<path d=\"M5.5 20H8\"/> <path d=\"M17 9h.01\"/> <rect width=\"10\" height=\"16\" x=\"12\" y=\"4\" rx=\"2\"/> <path d=\"M8 6H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h4\"/> <circle cx=\"17\" cy=\"15\" r=\"1\"/>","text-cursor":"<path d=\"M17 22h-1a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4h1\"/> <path d=\"M7 22h1a4 4 0 0 0 4-4\"/> <path d=\"M7 2h1a4 4 0 0 1 4 4\"/>","x":"<path d=\"M18 6 6 18\"/> <path d=\"m6 6 12 12\"/>","chevron-right":"<path d=\"m9 18 6-6-6-6\"/>","rotate-ccw":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/> <path d=\"M3 3v5h5\"/>","cpu":"<path d=\"M12 20v2\"/> <path d=\"M12 2v2\"/> <path d=\"M17 20v2\"/> <path d=\"M17 2v2\"/> <path d=\"M2 12h2\"/> <path d=\"M2 17h2\"/> <path d=\"M2 7h2\"/> <path d=\"M20 12h2\"/> <path d=\"M20 17h2\"/> <path d=\"M20 7h2\"/> <path d=\"M7 20v2\"/> <path d=\"M7 2v2\"/> <rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/> <rect x=\"8\" y=\"8\" width=\"8\" height=\"8\" rx=\"1\"/>","external-link":"<path d=\"M15 3h6v6\"/> <path d=\"M10 14 21 3\"/> <path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\"/>","pencil-line":"<path d=\"M13 21h8\"/> <path d=\"m15 5 4 4\"/> <path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/>","circle-check":"<circle cx=\"12\" cy=\"12\" r=\"10\"/> <path d=\"m16 9-5.5 5.5L8 12\"/>","skip-back":"<path d=\"M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z\"/> <path d=\"M3 20V4\"/>","skip-forward":"<path d=\"M21 4v16\"/> <path d=\"M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z\"/>","square":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/>","pin":"<path d=\"M12 17v5\"/> <path d=\"M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z\"/>","arrow-left-right":"<path d=\"M8 3 4 7l4 4\"/> <path d=\"M4 7h16\"/> <path d=\"m16 21 4-4-4-4\"/> <path d=\"M20 17H4\"/>","chevron-down":"<path d=\"m6 9 6 6 6-6\"/>","shield-check":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/> <path d=\"m9 12 2 2 4-4\"/>","wifi-off":"<path d=\"M12 20h.01\"/> <path d=\"M8.5 16.429a5 5 0 0 1 7 0\"/> <path d=\"M5 12.859a10 10 0 0 1 5.17-2.69\"/> <path d=\"M19 12.859a10 10 0 0 0-2.007-1.523\"/> <path d=\"M2 8.82a15 15 0 0 1 4.177-2.643\"/> <path d=\"M22 8.82a15 15 0 0 0-11.288-3.764\"/> <path d=\"m2 2 20 20\"/>","message-square":"<path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\"/>","send-horizontal":"<path d=\"M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z\"/> <path d=\"M6 12h16\"/>","loader":"<path d=\"M12 2v4\"/> <path d=\"m16.2 7.8 2.9-2.9\"/> <path d=\"M18 12h4\"/> <path d=\"m16.2 16.2 2.9 2.9\"/> <path d=\"M12 18v4\"/> <path d=\"m4.9 19.1 2.9-2.9\"/> <path d=\"M2 12h4\"/> <path d=\"m4.9 4.9 2.9 2.9\"/>"};
const ico = (n) => `<svg class="lu" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || '');
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- The page's language: the English page sets nothing; a translated one sets window.TYTS before this script ---------- */
const PAGE = window.TYTS || {};
const merge = (base, over) => { const out = { ...base }; Object.keys(over || {}).forEach((k) => { out[k] = over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) ? merge(base[k], over[k]) : over[k]; }); return out; };
// The page's own words. Tyts's windows drawn on the page (the cards, the talk's lines) stay in English, as in Tyts.
const T = merge({
  closed: '<b>Card closed.</b> Select a sentence and press {mod}+C twice to open it again.',
  freeNote: 'Tyts would translate this on your computer. This page carries translations of the duck story only.',
  pressKey: 'press a key…',
  yourKey: 'your key',
  eg: 'e.g.',
  keyAria: 'Your key to {act}: {k}. Click to set it again',
  setAria: 'Set your key to {act}',
  takenListen: '{k} is this page’s own key for translating.',
  taken: '{k} is taken: it would {act}.',
  setTranslate: 'Set. Select a line on this page and press {k}.',
  setOther: 'Set. In Tyts, {k} would {act}.',
  selectFirst: 'Select a line first, then press your key.',
  wouldNow: 'In Tyts, {k} would now {act}.',
  selectSentence: 'select a sentence first',
  onceMore: 'once more',
  fixed: 'fixed',
  acts: { menu: "open Tyts's menu", translate: 'translate the selected text', inplace: 'translate the selected text in place', dictate: 'start dictating', meeting: 'record a call', }
}, PAGE.text);
const t = (s, v = {}) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
// The examples in the version's language: the English and Ukrainian pages type Ukrainian, the Russian page Russian.
const DEMO = merge({
  typed: 'ghbdsn cdsn',
  fixed: 'привіт світ',
  kb: [
    { wrong: 'ghbdsn', fix: 'привіт', from: 'EN', to: 'UK' },
    { text: ' як справи, глянь ' },
    { wrong: 'згдд', fix: 'pull', from: 'UK', to: 'EN' },
    { text: ' request' }
  ],
  quack: 'uk'
}, PAGE.demo);
// The language links take the place on the page along.
$$('.langs a').forEach((a) => a.addEventListener('click', () => { a.href = a.getAttribute('href').split('#')[0] + location.hash; }));

/* ---------- The duck's one word: the browser's own voice, when it has one ---------- */
const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
function pickVoice(lang) {
  if (!synth) return null;
  let vs = [];
  try { vs = synth.getVoices() || []; } catch (e) { vs = []; }
  const mine = vs.filter((v) => (v.lang || '').toLowerCase().startsWith(lang));
  return mine.find((v) => v.localService) || mine[0] || null;
}
function speak(text, lang = 'en') {
  if (!synth) return;
  try {
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(lang);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = ({ uk: 'uk-UA', ru: 'ru-RU' })[lang] || 'en-US';
    synth.speak(u);
  } catch (e) {}
}

/* ---------- Header ---------- */
const nav = $('#nav');
const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- The stage: the chain line, Tyts's opening moment ---------- */
const TYPED = DEMO.typed;
const FIXED = DEMO.fixed;
const main = $('#lineMain');
const sub = $('#lineSub');
const steps = $$('#steps .step');
let stageRun = 0;
function stepState(n) {
  steps.forEach((s, i) => {
    s.classList.toggle('wait', n > 0 && i + 1 > n);
    $$('.key', s).forEach((k) => k.classList.toggle('lit', i + 1 === n));
  });
}
function pressKeys(n) {
  const ks = $$('.key', steps[n - 1]);
  ks.forEach((k) => k.classList.add('press'));
  setTimeout(() => ks.forEach((k) => k.classList.remove('press')), 140);
}
function englishLine() {
  main.innerHTML = '<span class="w">hello</span> <span class="w">world</span><span class="caret"></span>';
}
async function playStage() {
  const run = ++stageRun;
  const alive = () => run === stageRun;
  stepState(1); $$('.key', steps[0]).forEach((k) => k.classList.remove('lit'));
  steps[0].classList.remove('wait');
  sub.classList.add('off');
  main.classList.add('typing');
  main.innerHTML = '<span class="caret"></span>';
  const caret = $('.caret', main);
  const chars = [];
  await sleep(300);
  for (const c of TYPED) {
    if (!alive()) return;
    const s = document.createElement('span');
    s.className = 'ch'; s.textContent = c;
    main.insertBefore(s, caret); chars.push(s);
    await sleep(70 + Math.random() * 70);
  }
  await sleep(450); if (!alive()) return;
  stepState(1); pressKeys(1);
  chars.forEach((s, i) => setTimeout(() => {
    if (!alive()) return;
    s.classList.add('flip');
    setTimeout(() => { s.textContent = FIXED[i]; }, 150);
    setTimeout(() => s.classList.remove('flip'), 320);
  }, i * 55));
  await sleep(55 * TYPED.length + 900); if (!alive()) return;
  stepState(2); pressKeys(2); setTimeout(() => pressKeys(2), 180);
  main.classList.add('leave');
  await sleep(240); if (!alive()) return;
  main.classList.remove('typing');
  englishLine();
  sub.textContent = FIXED;
  main.classList.remove('leave');
  sub.classList.remove('off');
  await sleep(1600); if (!alive()) return;
  stepState(0);
}
// The chain plays again and again while the stage is on screen, resting on its last frame between runs;
// Replay plays it at once.
let stageOn = false;
let stageGen = 0;
const STAGE_REST = 3800;
function stageLoop() {
  const g = ++stageGen;
  stageOn = true;
  (async () => {
    while (stageOn && g === stageGen) {
      await playStage();
      if (!stageOn || g !== stageGen) break;
      await sleep(STAGE_REST);
    }
  })();
}
$('#replay').addEventListener('click', () => { if (reduce) playStage(); else stageLoop(); });
if (!reduce) {
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting && !stageOn) stageLoop();
      else if (!e.isIntersecting) stageOn = false;
    }), { threshold: 0.35 }).observe($('#stage'));
  } else playStage();
}

/* ---------- The duck story and Tyts's card ---------- */
const STORY = [
  'Every morning, an old duck crossed the street to the bakery.',
  'Nobody knew where it lived, but the baker always kept a warm crust for it.',
  'One day the duck brought a friend, and the queue grew a little longer.'
];
const LANGS = { uk: 'Ukrainian', de: 'German', es: 'Spanish', fr: 'French', it: 'Italian', pl: 'Polish', ru: 'Russian' };
const TR = {
  uk: ['Щоранку стара качка переходила вулицю до пекарні.', 'Ніхто не знав, де вона живе, але пекар завжди залишав для неї теплу скоринку.', 'Одного дня качка привела подругу, і черга стала трохи довшою.'],
  de: ['Jeden Morgen überquerte eine alte Ente die Straße zur Bäckerei.', 'Niemand wusste, wo sie wohnte, aber der Bäcker hob immer eine warme Kruste für sie auf.', 'Eines Tages brachte die Ente eine Freundin mit, und die Schlange wurde ein wenig länger.'],
  es: ['Cada mañana, un viejo pato cruzaba la calle hasta la panadería.', 'Nadie sabía dónde vivía, pero el panadero siempre le guardaba una corteza caliente.', 'Un día el pato trajo a un amigo, y la cola se hizo un poco más larga.'],
  pl: ['Każdego ranka stara kaczka przechodziła przez ulicę do piekarni.', 'Nikt nie wiedział, gdzie mieszka, ale piekarz zawsze zostawiał dla niej ciepłą skórkę.', 'Pewnego dnia kaczka przyprowadziła koleżankę i kolejka zrobiła się trochę dłuższa.'],
  fr: ['Chaque matin, un vieux canard traversait la rue jusqu’à la boulangerie.', 'Personne ne savait où il vivait, mais le boulanger lui gardait toujours une croûte chaude.', 'Un jour, le canard amena un ami, et la file d’attente s’allongea un peu.'],
  it: ['Ogni mattina, una vecchia anatra attraversava la strada fino alla panetteria.', 'Nessuno sapeva dove vivesse, ma il fornaio teneva sempre da parte una crosta calda per lei.', 'Un giorno l’anatra portò un’amica, e la fila si allungò un po’.'],
  ru: ['Каждое утро старая утка переходила улицу к пекарне.', 'Никто не знал, где она живёт, но пекарь всегда оставлял для неё тёплую корочку.', 'Однажды утка привела подругу, и очередь стала немного длиннее.']
};
// The card's language: a translated page's own; on the English page the browser's, else Ukrainian; a pick in the card wins.
let lang = TR[PAGE.lang] ? PAGE.lang : 'uk';
try {
  const pref = (navigator.languages || [navigator.language || '']).map((l) => (l || '').slice(0, 2).toLowerCase()).find((l) => TR[l]);
  if (pref && !TR[PAGE.lang]) lang = pref;
  const saved = localStorage.getItem('tyts-lang');
  if (saved && TR[saved]) lang = saved;
} catch (e) {}

// Words as spans, so a sentence wraps and selects as text.
const tokens = (text) => esc(text);

const story = $('#story');
story.innerHTML = STORY.map((s, i) => `<span class="s" data-i="${i}">${tokens(s)}</span>`).join(' ');
const slot = $('#cardSlot');
const floatLayer = $('#floatLayer');
const MOD = isMac ? '⌘' : 'Ctrl';
$('#modKey').textContent = MOD;
const mkCard = (host, float) => ({ host, float, kind: 'Translate', mode: 'story', idx: [0, 1], en: [], lower: true, via: [MOD, 'C', '×2'], el: null });
const bandCard = mkCard(slot, false);
const floatCard = mkCard(floatLayer, true);
const card = bandCard; // the band's card, for code that only knows one
const cardOf = (node) => (floatCard.el && floatCard.el.contains(node) ? floatCard : bandCard.el && bandCard.el.contains(node) ? bandCard : null);
function capsHtml(parts, lit) { return parts.map((p) => p === '×2' ? '<span class="x2">×2</span>' : `<kbd class="key${lit ? ' lit' : ''}">${esc(p)}</kbd>`).join(''); }

function renderCard(c, pop) {
  const tr = c.mode === 'story' ? c.idx.map((i) => TR[lang][i]) : null;
  const el = document.createElement('div');
  el.className = 'kcard' + (pop ? ' pop' : '');
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Tyts card: ' + c.kind);
  el.innerHTML = `
    <div class="kc-head">
      <span class="keys">${c.via ? capsHtml(c.via, true) : ''}</span>
      <span class="kc-title">${c.kind}</span>
      <span class="kc-tools">
        <button class="kc-lang" type="button" aria-pressed="${c.lower}" title="Show or hide the translation">${lang.toUpperCase()}</button>
        <button class="kc-icon" type="button" data-act="close" aria-label="Close the card">${ico('x')}</button>
      </span>
    </div>
    <div class="kc-en" data-words>${c.en.map((s, i) => `<span class="s" data-i="${i}">${tokens(s)}</span>`).join(' ')}</div>
    <div class="kc-bar">
      <button class="kc-btn" type="button" data-act="copy-en">${ico('copy')}<span>Copy</span></button>
    </div>
    <div class="kc-lower"${c.lower ? '' : ' hidden'}>
      <div class="kc-tr">${tr ? tr.map((s, i) => `<span class="t" data-i="${i}">${esc(s)}</span>`).join(' ') : `<span class="free">${T.freeNote}</span>`}</div>
      <div class="kc-bar"><button class="kc-btn" type="button" data-act="copy-tr">${ico('copy')}<span>Copy</span></button></div>
    </div>
    <div class="kc-foot">
      <span>${tr ? 'Translated' : 'English'}</span>
      <label>Your language <select class="langSel" aria-label="Your language">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}"${k === lang ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
    </div>`;
  if (c.float) {
    if (c.el) c.el.remove();
    floatLayer.appendChild(el);
    if (c.at) { el.style.left = c.at.left + 'px'; el.style.top = c.at.top + 'px'; }
  } else {
    slot.innerHTML = '';
    slot.appendChild(el);
    $$('#story .s').forEach((s) => s.classList.toggle('picked', c.mode === 'story' && c.idx.includes(+s.dataset.i)));
  }
  c.el = el;
}
async function copyText(text, btn) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { ok = false; }
  const label = $('span', btn);
  if (label) { const was = label.textContent; label.textContent = ok ? 'Copied' : 'Select and copy'; setTimeout(() => { label.textContent = was; }, 1200); }
}
function onCardClick(e) {
  const t = e.target;
  const c = cardOf(t); if (!c) return;
  const act = t.closest('[data-act]');
  const a = act && act.dataset.act;
  if (a === 'close') { closeCard(c); return; }
  if (a === 'copy-en') { copyText(c.en.join(' '), act); return; }
  if (a === 'copy-tr') { copyText(c.mode === 'story' ? c.idx.map((i) => TR[lang][i]).join(' ') : '', act); return; }
  if (t.closest('.kc-lang')) { c.lower = !c.lower; t.closest('.kc-lang').setAttribute('aria-pressed', c.lower); $('.kc-lower', c.el).hidden = !c.lower; return; }
  const s = t.closest('.kc-en .s');
  if (s && c.mode === 'story') {
    const i = +s.dataset.i;
    const was = s.classList.contains('pair');
    $$('.pair', c.el).forEach((p) => p.classList.remove('pair'));
    if (!was) { s.classList.add('pair'); const tt = $(`.kc-tr .t[data-i="${i}"]`, c.el); if (tt) tt.classList.add('pair'); }
  }
}
slot.addEventListener('click', onCardClick);
floatLayer.addEventListener('click', onCardClick);
document.addEventListener('change', (e) => {
  if (!e.target.classList || !e.target.classList.contains('langSel')) return;
  lang = e.target.value;
  try { localStorage.setItem('tyts-lang', lang); } catch (err) {}
  [bandCard, floatCard].forEach((c) => { if (c.el) renderCard(c, false); });
});
function closeCard(c) {
  if (c.float) { if (c.el) c.el.remove(); c.el = null; return; }
  c.el = null;
  $$('#story .s').forEach((s) => s.classList.remove('picked'));
  slot.innerHTML = `<div class="closed-note">${t(T.closed, { mod: MOD })}</div>`;
}
// A text in the band opens the band's card; any other text, a card by the selection, as Tyts opens it by the pointer.
function openCard(mode, data, opts = {}) {
  const c = opts.rect ? floatCard : bandCard;
  c.kind = 'Translate';
  c.via = opts.via || [MOD, 'C', '×2'];
  c.mode = mode;
  if (mode === 'story') { c.idx = data; c.en = data.map((i) => STORY[i]); }
  else { c.idx = []; c.en = (data.match(/[^.!?]+[.!?]*["”’)]*\s*/g) || [data]).map((s) => s.trim()).filter(Boolean).slice(0, 6); }
  c.lower = true;
  if (c.float) {
    const cw = document.documentElement.clientWidth; const w = Math.min(460, cw - 32);
    c.at = { left: Math.max(16, Math.min(opts.rect.left + scrollX, cw - w - 16)), top: opts.rect.bottom + scrollY + 10 };
  }
  renderCard(c, true);
  if (c.float) {
    const r = c.el.getBoundingClientRect();
    if (r.bottom > innerHeight) scrollBy({ top: r.bottom - innerHeight + 24, behavior: reduce ? 'auto' : 'smooth' });
  } else {
    const r = slot.getBoundingClientRect();
    if (r.top < 64 || r.bottom > innerHeight) slot.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: r.height > innerHeight - 80 ? 'start' : 'center' });
  }
}
// A click elsewhere hides the card by the selection, as Tyts's card hides when it is not pinned.
addEventListener('pointerdown', (e) => { if (floatCard.el && !floatCard.el.contains(e.target)) closeCard(floatCard); }, { capture: true });

/* ---------- Keys the visitor sets: a dashed cap records the next key pressed ---------- */
const toastEl = $('#toast');
let toastT = 0;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); }
const MODS = { Control: 'Ctrl', Shift: 'Shift', Alt: 'Alt', Meta: isMac ? '⌘' : 'Win' };
const ACT_NAME = T.acts;
const keysSet = {};
let recording = null; let tapMod = null; let tapAt = 0;
const same = (a, b) => !!a && !!b && a.join('+') === b.join('+');
function keyFrom(e) {
  if (e.repeat) return null;
  if (MODS[e.key]) {
    const now = performance.now();
    if (tapMod === e.key && now - tapAt <= 400) { tapMod = null; return [MODS[e.key], '×2']; }
    tapMod = e.key; tapAt = now; return null;
  }
  tapMod = null;
  const name = e.key === 'Pause' ? 'Pause' : /^F\d{1,2}$/.test(e.key) ? e.key : (e.code || '').startsWith('Key') ? e.code.slice(3) : (e.code || '').startsWith('Digit') ? e.code.slice(5) : e.key.length === 1 ? e.key.toUpperCase() : e.key;
  const mods = [e.ctrlKey && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift', e.metaKey && (isMac ? '⌘' : 'Win')].filter(Boolean);
  if (!mods.length && !/^(Pause|F\d{1,2}|Insert|ScrollLock)$/.test(name)) return null;
  if (mods.length === 1 && mods[0] === 'Shift' && name.length === 1) return null;
  return [...mods, name];
}
function renderKeys() {
  $$('button.rec').forEach((b) => {
    const k = keysSet[b.dataset.act];
    const listening = recording === b.dataset.act;
    b.classList.toggle('listening', listening);
    b.classList.toggle('set', !!k && !listening);
    b.classList.toggle('key', !k || listening);
    b.classList.toggle('mine', !k || listening);
    b.innerHTML = listening ? T.pressKey : k ? capsHtml(k) : T.yourKey;
    b.setAttribute('aria-label', k ? t(T.keyAria, { act: ACT_NAME[b.dataset.act], k: k.join(' ') }) : t(T.setAria, { act: ACT_NAME[b.dataset.act] }));
  });
  $$('.kslot[data-act="translate"]').forEach((s) => {
    const k = keysSet.translate; const lit = !!s.dataset.lit;
    s.innerHTML = k ? capsHtml(k, lit) : (lit ? '' : `<span class="eg">${T.eg}</span>`) + capsHtml(['Shift', '×2'], lit);
  });
}
function setKey(act, parts) {
  if (same(parts, [MOD, 'C', '×2']) || same(parts, [MOD, 'C'])) { toast(t(T.takenListen, { k: parts.join(' ') })); return; }
  const other = Object.keys(keysSet).find((a) => a !== act && same(keysSet[a], parts));
  if (other) { toast(t(T.taken, { k: parts.join(' '), act: ACT_NAME[other] })); return; }
  keysSet[act] = parts; recording = null; renderKeys();
  toast(t(act === 'translate' ? T.setTranslate : T.setOther, { k: parts.join(' '), act: ACT_NAME[act] }));
}
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('button.rec'); if (!b) return;
  recording = recording === b.dataset.act ? null : b.dataset.act; tapMod = null; renderKeys();
});

// Ctrl+C twice: two copies 40–650 ms apart, as Tyts counts them.
const more = $('#more');
const hintKeys = $$('#hintKeys .key');
let lastCopy = 0;
function flashKeys() { hintKeys.forEach((k) => { k.classList.add('lit', 'press'); }); setTimeout(() => hintKeys.forEach((k) => k.classList.remove('press')), 120); setTimeout(() => hintKeys.forEach((k) => k.classList.remove('lit')), 700); }
function hint(msg) { more.textContent = msg; more.classList.add('on'); clearTimeout(more._t); more._t = setTimeout(() => more.classList.remove('on'), 1400); }
function fromSelection(opts = {}) {
  const sel = getSelection();
  const text = sel ? sel.toString().replace(/\s+/g, ' ').trim() : '';
  if (!text || !sel.rangeCount) { if (opts.kind === 'Translate') toast(T.selectFirst); else hint(T.selectSentence); return; }
  const range = sel.getRangeAt(0);
  if (cardOf(range.commonAncestorContainer)) return;
  const idx = $$('#story .s').filter((s) => range.intersectsNode(s)).map((s) => +s.dataset.i);
  const inBand = $('#try').contains(range.commonAncestorContainer);
  if (idx.length) { openCard('story', idx, opts); return; }
  const rects = range.getClientRects(); const rect = rects.length ? rects[rects.length - 1] : range.getBoundingClientRect();
  openCard('free', text.slice(0, 600), inBand ? opts : { ...opts, rect });
}
const inField = (t) => t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
document.addEventListener('keydown', (e) => {
  if (recording) {
    if (e.key === 'Escape') { recording = null; renderKeys(); return; }
    if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); delete keysSet[recording]; recording = null; renderKeys(); return; }
    const k = keyFrom(e); if (k) { e.preventDefault(); setKey(recording, k); }
    return;
  }
  if (e.key === 'Escape') {
    const c = floatCard.el ? floatCard : bandCard.el ? bandCard : null;
    if (c) closeCard(c);
    return;
  }
  const k = inField(e.target) ? null : keyFrom(e);
  if (k) {
    if (same(k, keysSet.translate)) { e.preventDefault(); fromSelection({ kind: 'Translate', via: k }); return; }
    const act = Object.keys(keysSet).find((a) => same(keysSet[a], k));
    if (act) { e.preventDefault(); toast(t(T.wouldNow, { k: k.join(' '), act: ACT_NAME[act] })); return; }
  }
  const isC = e.code === 'KeyC' || (e.key || '').toLowerCase() === 'c';
  if (!isC || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.repeat) return;
  const now = performance.now();
  flashKeys();
  if (lastCopy && now - lastCopy >= 40 && now - lastCopy <= 650) { lastCopy = 0; more.classList.remove('on'); fromSelection(); }
  else { lastCopy = now; hint(T.onceMore); }
});
document.addEventListener('keyup', (e) => { if (!MODS[e.key] && tapMod) tapMod = null; });
$('#tapTry').addEventListener('click', async () => {
  const s = $('#story .s[data-i="2"]');
  try { const r = document.createRange(); r.selectNodeContents(s); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); } catch (e) {}
  flashKeys(); await sleep(220); flashKeys(); await sleep(160);
  openCard('story', [2]);
});
bandCard.en = bandCard.idx.map((i) => STORY[i]);
renderCard(bandCard, false);
renderKeys();

/* ---------- Keyboard mock: two words fixed as they are typed ---------- */
const kmField = $('#kmField');
const kmLog = $('#kmLog');
const badge = $('#lbadge');
const KB = DEMO.kb;
let kbRun = 0;
async function playKb() {
  const run = ++kbRun; const alive = () => run === kbRun;
  kmField.innerHTML = '<span class="lbadge" id="lbadge">EN</span><span class="caret"></span>';
  const b = $('.lbadge', kmField); const caret = $('.caret', kmField);
  kmLog.innerHTML = '';
  placeAt(b, caret);
  for (const t of KB) {
    if (!alive()) return;
    if (t.text) {
      for (const c of t.text) { if (!alive()) return; caret.before(document.createTextNode(c)); placeAt(b, caret); await sleep(55 + Math.random() * 45); }
    } else {
      const w = document.createElement('span'); caret.before(w);
      const chars = [];
      for (const c of t.wrong) { if (!alive()) return; const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.appendChild(s); chars.push(s); placeAt(b, caret); await sleep(80 + Math.random() * 50); }
      await sleep(320); if (!alive()) return;
      chars.forEach((s, i) => setTimeout(() => { s.classList.add('flip'); setTimeout(() => { s.textContent = t.fix[i]; }, 150); setTimeout(() => s.classList.remove('flip'), 320); }, i * 45));
      await sleep(45 * chars.length + 340); if (!alive()) return;
      w.className = 'fx';
      b.textContent = t.to; b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
      const li = document.createElement('li');
      li.innerHTML = `<span class="tag">${T.fixed}</span><span>${t.wrong} → <span class="to">${t.fix}</span></span><span>${t.from} → ${t.to}</span>`;
      kmLog.appendChild(li);
      await sleep(380);
    }
  }
}
// The badge sits just after the caret, as Tyts's does; at the right edge it drops under the caret.
function placeAt(b, c) {
  const lh = c.offsetHeight || 24;
  const right = c.offsetLeft + 10;
  const room = right + b.offsetWidth + 8 <= kmField.clientWidth;
  b.style.left = (room ? right : Math.max(8, c.offsetLeft - b.offsetWidth / 2)) + 'px';
  b.style.top = (room ? c.offsetTop + (lh - b.offsetHeight) / 2 : c.offsetTop + lh + 4) + 'px';
}
placeAt(badge, $('.caret', kmField));
addEventListener('resize', () => { const b = $('.lbadge', kmField); const c = $('.caret', kmField); if (b && c) placeAt(b, c); });

/* ---------- Dictation badge: the phrase as it is heard, the time, a wave of the last seconds ---------- */
const PHRASE = "Let's move the release to Friday and keep the old installer for now.";
const dbText = $('#dbText');
const dbTime = $('#dbTime');
const canvas = $('#dbWave');
const ctx = canvas.getContext('2d');
const levels = new Array(60).fill(0.08);
let talking = false;
let waveOn = false;
function sizeCanvas() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  const r = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.round(r.width * dpr));
  canvas.height = Math.max(1, Math.round(r.height * dpr));
}
function markColor() { return getComputedStyle(document.documentElement).getPropertyValue('--mark').trim() || '#ff5a36'; }
let color = markColor();
const repaint = () => { color = markColor(); drawWave(); };
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', repaint); } catch (e) {}
new MutationObserver(repaint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
function drawWave() {
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const n = levels.length; const step = w / n; const bw = Math.max(1.5, step * 0.5);
  ctx.fillStyle = color; ctx.globalAlpha = 0.75;
  for (let i = 0; i < n; i++) {
    const v = levels[i]; const bh = Math.max(bw, v * h);
    const x = i * step + (step - bw) / 2; const y = (h - bh) / 2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, bw, bh, bw / 2); else ctx.rect(x, y, bw, bh);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
let lastPush = 0;
function frame(t) {
  if (!waveOn) return;
  if (t - lastPush > 50) {
    lastPush = t;
    const base = talking ? 0.25 + Math.random() * 0.65 * (0.6 + 0.4 * Math.sin(t / 180)) : 0.06 + Math.random() * 0.04;
    levels.shift(); levels.push(Math.min(1, base));
    drawWave();
  }
  requestAnimationFrame(frame);
}
function seedWave() { for (let i = 0; i < levels.length; i++) levels[i] = i > 12 ? 0.2 + Math.abs(Math.sin(i * 1.7)) * 0.6 : 0.08; }
sizeCanvas(); seedWave(); drawWave();
addEventListener('resize', () => { sizeCanvas(); drawWave(); });
let dbRun = 0;
async function playDictation() {
  const run = ++dbRun; const alive = () => run === dbRun;
  const words = PHRASE.split(' ');
  dbText.innerHTML = '';
  const t0 = performance.now();
  const clock = setInterval(() => { if (!alive()) { clearInterval(clock); return; } const s = Math.floor((performance.now() - t0) / 1000); dbTime.textContent = `0:${String(s).padStart(2, '0')}`; }, 250);
  talking = true;
  await sleep(500);
  for (let i = 0; i < words.length; i++) {
    if (!alive()) { clearInterval(clock); return; }
    const sp = document.createElement('span'); sp.className = 'new'; sp.textContent = (i ? ' ' : '') + words[i];
    dbText.appendChild(sp);
    await sleep(220 + Math.random() * 160);
  }
  talking = false;
  await sleep(1600);
  clearInterval(clock);
}

/* ---------- Mocks play while they are on screen ---------- */
function loop(el, fn, gap) {
  let on = false; let gen = 0;
  const run = async () => { const g = ++gen; while (on && g === gen) { await fn(); if (!on || g !== gen) break; await sleep(gap); } };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !on) { on = true; run(); }
    else if (!e.isIntersecting) on = false;
  }), { threshold: 0.35 });
  io.observe(el);
}
if (!reduce && 'IntersectionObserver' in window) {
  loop(kmField.closest('.km'), playKb, 3200);
  loop($('.dbadge'), playDictation, 2200);
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !waveOn) { waveOn = true; requestAnimationFrame(frame); }
    else if (!e.isIntersecting) waveOn = false;
  }), { threshold: 0.1 });
  io.observe(canvas);
}

/* ---------- The duck says its name ---------- */
const quack = $('#quack');
quack.addEventListener('click', () => {
  quack.classList.add('talk');
  if (pickVoice(DEMO.quack)) speak('Тиць!', DEMO.quack); else speak('Tyts!');
  setTimeout(() => quack.classList.remove('talk'), 260);
  setTimeout(() => quack.classList.add('talk'), 380);
  setTimeout(() => quack.classList.remove('talk'), 640);
});
})();
