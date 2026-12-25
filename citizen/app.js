/* Liberty Path: study for the 2025 U.S. naturalization civics test.
   Plain JS, no build. Progress stays on this phone (localStorage, mirrored to IndexedDB for the reminder worker). */
(() => {
'use strict';

/* Bump on every change so Mike can see which update is on his phone (also bump CACHE in sw.js). */
const VERSION = '1.2', UPDATED = 'Dec 25, 2026';
const C = window.CIVICS, P = window.PATH, IMG = window.IMAGES || {};
const Q = C.questions;                       // [{n,q,a,s,d}]
const QN = Object.fromEntries(Q.map((q) => [q.n, q]));
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DAY = 864e5;
const NEED = { 10: 2, 48: 2, 65: 3, 67: 2, 69: 2, 81: 5, 126: 3 };  // "Name two / three / five" questions
const BOX_DAYS = [0, 1, 3, 7, 16, 35];

/* ---------------- State ---------------- */
const KEY = 'lp-state-v1';
const fresh = () => ({
  v: 1, cards: {}, stories: {}, days: {}, best: 0, interviews: [],
  settings: { state: '', rep: '', goal: 30, remindOn: false, remindTime: '19:00', mode6520: false, rate: 0.95, notifiedDay: '', voice: '' }
});
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); S.settings = Object.assign(fresh().settings, S.settings); } catch { S = fresh(); }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
  mirror();
}
function mirror() {  // copy for the service worker (background reminder on Android)
  try {
    const req = indexedDB.open('lp', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onsuccess = () => { try { req.result.transaction('kv', 'readwrite').objectStore('kv').put(JSON.stringify({ settings: S.settings, days: S.days }), 'state'); } catch {} };
  } catch {}
}

/* ---------------- Dates, XP, streak ---------------- */
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const xpToday = () => S.days[ymd()] || 0;
function addXP(n, show = true) {
  const k = ymd(), before = S.days[k] || 0;
  S.days[k] = before + n;
  if (before < S.settings.goal && S.days[k] >= S.settings.goal) { setTimeout(() => celebrate('Daily goal done! 🔥 ' + streak() + ' day streak'), 400); }
  const st = streak(); if (st > S.best) S.best = st;
  save();
  if (show) floatXP('+' + n + ' XP');
}
function streak() {
  const goal = S.settings.goal; let d = new Date(), n = 0;
  if ((S.days[ymd(d)] || 0) < goal) d = addDays(d, -1);   // today not done yet: streak still alive from yesterday
  while ((S.days[ymd(d)] || 0) >= goal) { n++; d = addDays(d, -1); }
  return n;
}

/* ---------------- Answers (with your state and the current officials) ---------------- */
function myState() { return C.states[S.settings.state] || null; }
function answers(q) {
  const st = myState();
  switch (q.d) {
    case 'us_senators': return st ? (st.sen.length ? st.sen : [st.senNote || 'My state has no U.S. senators']) : null;
    case 'us_representative': {
      if (!st) return null;
      const r = st.reps.find((x) => x[0] === S.settings.rep) || (st.reps.length === 1 ? st.reps[0] : null);
      return r ? [r[1]] : null;
    }
    case 'governor': return st ? [st.gov || 'D.C. does not have a governor'] : null;
    case 'state_capital': return st ? [st.capital || 'D.C. is not a state and does not have a capital'] : null;
    default: return q.a;
  }
}
const needsState = (q) => ['us_senators', 'us_representative', 'governor', 'state_capital'].includes(q.d);
const pool = () => (S.settings.mode6520 ? Q.filter((q) => q.s) : Q);
const usable = (q) => answers(q) !== null;

/* ---------------- Spaced repetition (Leitner boxes) ---------------- */
const card = (n) => S.cards[n] || { b: 0, due: 0, r: 0, w: 0 };
function grade(n, ok) {
  const c = card(n);
  if (ok) { c.b = Math.min(5, c.b + 1); c.r++; } else { c.b = c.b > 1 ? 1 : 0; c.w++; }
  c.due = Date.now() + BOX_DAYS[c.b] * DAY - 3600e3;
  c.seen = Date.now();
  S.cards[n] = c;
}
const level = (n) => card(n).b;
const mastered = (n) => level(n) >= 3;
function readiness(list = pool()) {
  const pts = list.reduce((t, q) => t + Math.min(level(q.n), 4) / 4, 0);
  return Math.round((pts / list.length) * 100);
}
const due = () => pool().filter((q) => usable(q) && S.cards[q.n] && card(q.n).due <= Date.now());
const unitQs = (u) => pool().filter((q) => q.n >= u.from && q.n <= u.to);
const unitPct = (u) => { const l = unitQs(u); return l.length ? readiness(l) : 100; };

/* ---------------- Answer checking (typed or spoken) ---------------- */
const NUMS = { 'twenty seven': '27', 'twentyseven': '27', 'one hundred': '100', 'a hundred': '100', 'four hundred thirty five': '435', 'four hundred and thirty five': '435', 'nineteen twenty': '1920', 'eighteen seventy': '1870', 'seventeen seventy six': '1776', 'seventeen eighty seven': '1787', 'eighteen oh three': '1803', 'nineteen twenty nine': '1929', thirteen: '13', fifty: '50', eighteen: '18', two: '2', four: '4', five: '5', six: '6', nine: '9', one: '1', twelve: '12', first: '1st', fourteenth: '14th', fifteenth: '15th', nineteenth: '19th', tenth: '10th', 'twenty second': '22nd', sixteenth: '16th' };
const STOP = new Set('the a an of to and in is it that for be they their by with from on at as are was we or our this its can do does who what when why how there have has not no us u s'.split(' '));
function norm(s) {
  let t = String(s).toLowerCase().replace(/[’']/g, '').replace(/\[[^\]]*\]/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  for (const [w, d] of Object.entries(NUMS).sort((a, b) => b[0].length - a[0].length)) t = t.replace(new RegExp('\\b' + w + '\\b', 'g'), d);
  return t.replace(/\b(\d+)(st|nd|rd|th)\b/g, '$1');
}
const keys = (s) => norm(s).split(' ').filter((w) => w && !STOP.has(w));
function variants(a) {
  const noParen = a.replace(/\([^)]*\)/g, ' ');
  const out = [a, noParen, noParen.replace(/\b(of|in|to) the United States\b/gi, ' ')];
  const inner = a.match(/\(([^)]*)\)/); if (inner && /\d/.test(inner[1])) out.push(inner[1]);
  return out;
}
function matchOne(input, a) {
  const ni = ' ' + norm(input) + ' ', it = new Set(keys(input));
  return variants(a).some((v) => {
    const nv = norm(v); if (!nv) return false;
    if (ni.includes(' ' + nv + ' ')) return true;
    const k = keys(v); if (!k.length) return false;
    const hit = k.filter((w) => it.has(w) || [...it].some((x) => x.length > 4 && w.length > 4 && (x.startsWith(w.slice(0, 5)) || w.startsWith(x.slice(0, 5))))).length;
    return k.length <= 3 ? hit === k.length : hit / k.length >= 0.75;
  });
}
function check(q, input) {
  const list = answers(q) || [];
  if (!norm(input)) return false;
  const hits = list.filter((a) => matchOne(input, a)).length;
  return hits >= (NEED[q.n] || 1);
}

/* ---------------- Speech ---------------- */
const synth = window.speechSynthesis;
let voices = [];
function loadVoices() { voices = synth ? synth.getVoices().filter((v) => /^en[-_]US/i.test(v.lang)) : []; }
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }
function pickVoice() {
  if (S.settings.voice) { const v = voices.find((x) => x.name === S.settings.voice); if (v) return v; }
  return voices.find((v) => /natural|enhanced|premium|samantha|google us english|aria|jenny/i.test(v.name)) || voices[0];
}
function ttsSay(text, onend, rate) {   // the phone's own voice: only a backup now
  if (!text) { onend && onend(); return; }
  if (!synth) { onend && setTimeout(onend, Math.max(2500, text.split(' ').length * 380)); return; }
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice(); if (v) u.voice = v;
  u.lang = 'en-US'; u.rate = rate || S.settings.rate;
  let done = false; const fin = () => { if (!done) { done = true; onend && onend(); } };
  u.onend = fin; u.onerror = fin;
  synth.speak(u);
}
/* Recorded narration (natural AI voice, files in audio/). parts = [{k: recording key, t: text, slow}]. */
const AUD = new Set(window.AUDIO || []);
const player = new Audio(); player.preload = 'auto';
let speakToken = 0;
function speak(parts, onend) {
  hush(); const my = ++speakToken;
  const list = parts.filter((p) => p && (p.t || p.k));
  let i = 0;
  const next = () => {
    if (my !== speakToken) return;
    if (i >= list.length) { onend && onend(); return; }
    const p = list[i++];
    const tts = () => my === speakToken && ttsSay(p.t, next, p.slow ? S.settings.rate * 0.85 : undefined);
    if (p.k && AUD.has(p.k)) {
      player.onended = next; player.onerror = tts;
      player.src = 'audio/' + p.k + '.mp3';
      player.playbackRate = (S.settings.rate / 0.95) * (p.slow ? 0.85 : 1);
      player.play().catch(tts);
    } else tts();
  };
  next();
}
const say = (text, onend, rate) => speak([{ t: text, slow: rate && rate < 0.9 }], onend);
function hush() { speakToken++; try { player.onended = player.onerror = null; player.pause(); } catch {} if (synth) synth.cancel(); }
const qPart = (q) => ({ k: 'q/' + q.n, t: q.q });
const aPart = (q) => { const a = answers(q); return a ? { k: needsState(q) ? '' : 'a/' + q.n, t: 'Answer: ' + a[0].replace(/\([^)]*\)/g, '') } : null; };
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen(btn, onText) {
  if (!SR) { toast('Voice answers are not available in this browser. Type instead.'); return; }
  hush();
  const r = new SR(); r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 3;
  btn.classList.add('on');
  r.onresult = (e) => { const alts = [...e.results[0]].map((x) => x.transcript); onText(alts); };
  r.onerror = (e) => { if (e.error === 'not-allowed') toast('Allow the microphone to answer by voice.'); };
  r.onend = () => btn.classList.remove('on');
  try { r.start(); } catch { btn.classList.remove('on'); }
}

/* ---------------- Icons ---------------- */
const I = {
  path: '<path d="M6 20c0-4 4-5 6-8s0-6 4-8"/><circle cx="6" cy="20" r="2"/><circle cx="16" cy="4" r="2"/>',
  cards: '<rect x="3" y="6" width="14" height="14" rx="3"/><path d="M7 2h11a3 3 0 0 1 3 3v11"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  chart: '<path d="M4 20h16"/><path d="M7 16v-4M12 16V6M17 16v-7"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  flame: '<path d="M12 22c4.4 0 7-2.9 7-6.6 0-3.6-2.4-5.8-4.1-8.4-.6 1.9-1.6 3.1-2.9 3.6.4-3.3-.8-6.3-3.6-8.6.2 3.6-1.6 5.7-3.2 7.7C4.3 11.1 5 12.8 5 15.4 5 19.1 7.6 22 12 22z" fill="currentColor" stroke="none"/>',
  play: '<path d="M7 4v16l13-8z" fill="currentColor"/>',
  pause: '<path d="M7 4h4v16H7zM13 4h4v16h-4z" fill="currentColor" stroke="none"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  prev: '<path d="M6 5v14"/><path d="M19 5l-10 7 10 7z" fill="currentColor"/>',
  skip: '<path d="M18 5v14"/><path d="M5 5l10 7-10 7z" fill="currentColor"/>',
  speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
  film: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor" stroke="none"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="currentColor" stroke="none"/>',
  repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>',
  pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21a2 2 0 0 0 4 0"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>'
};
const ico = (n, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${I[n]}</svg>`;
const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#0A3161"/><path d="M14 50c6-10 16-8 20-16s2-14 14-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/><path d="M48 8l3 6.4 7 1-5 4.9 1.2 7L48 24l-6.2 3.3 1.2-7-5-4.9 7-1z" fill="#B31942"/><circle cx="14" cy="50" r="5" fill="#fff"/></svg>';

/* ---------------- Pictures ---------------- */
function pic(title, cls = '', credit = true) {
  const m = IMG[title];
  if (!m) return '';
  const cr = credit ? `<a class="credit" href="${esc(m.page)}" target="_blank" rel="noopener">${esc(m.credit)}</a>` : '';
  return `<img src="${esc(m.f)}" alt="${esc(m.alt || title)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="${cls}" onerror="this.parentNode.classList.add('noimg');this.nextElementSibling&&this.nextElementSibling.remove();this.remove()">${cr}`;
}
const hasPic = (t) => !!IMG[t];

/* ---------------- Drawn diagrams for the stories ---------------- */
const W = '#fff', R = '#E0476B', B = '#8DB6F0', G = '#D9A520';
const T = (x, y, s, size = 16, fill = W, anchor = 'middle', weight = 600) => `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-family="Public Sans, sans-serif" font-weight="${weight}" text-anchor="${anchor}">${s}</text>`;
const A = (i, inner) => `<g class="a" style="--i:${i}">${inner}</g>`;
const ART = {
  branches: () => `<svg viewBox="0 0 400 320">${A(0, `<path d="M200 30L360 100H40z" fill="${W}" opacity=".95"/>${T(200, 88, 'THE CONSTITUTION', 14, '#0A3161', 'middle', 800)}`)}
    ${[['Legislative', 'Congress', 'makes laws', 75, B], ['Executive', 'President', 'carries out laws', 200, R], ['Judicial', 'Supreme Court', 'explains laws', 325, G]].map(([a, b, c, x, col], i) => A(i + 1, `<rect x="${x - 52}" y="112" width="104" height="150" rx="10" fill="${col}"/>${T(x, 150, a, 16, '#05152E', 'middle', 800)}${T(x, 182, b, 14, '#05152E')}${T(x, 238, c, 13, '#05152E')}`)).join('')}
    ${A(4, `<path d="M75 280 Q200 318 325 280" fill="none" stroke="${W}" stroke-width="3" stroke-dasharray="6 6"/>${T(200, 312, 'checks and balances', 15, W)}`)}</svg>`,
  congress: () => {
    let s = '', h = '';
    for (let i = 0; i < 100; i++) s += `<circle cx="${30 + (i % 20) * 9}" cy="${70 + Math.floor(i / 20) * 9}" r="3.4" fill="${B}"/>`;
    for (let i = 0; i < 435; i++) h += `<circle cx="${216 + (i % 29) * 6.2}" cy="${70 + Math.floor(i / 29) * 6.6}" r="2.4" fill="${R}"/>`;
    return `<svg viewBox="0 0 400 320">${A(0, T(110, 40, 'SENATE', 18, W, 'middle', 800) + s + T(110, 150, '100 senators', 22, B, 'middle', 800) + T(110, 176, '2 per state', 15) + T(110, 198, '6-year terms', 15))}
      ${A(1, T(305, 40, 'HOUSE', 18, W, 'middle', 800) + h + T(305, 196, '435 members', 22, R, 'middle', 800) + T(305, 222, 'by population', 15) + T(305, 244, '2-year terms', 15))}
      ${A(2, T(200, 296, 'Together they are Congress', 17, G, 'middle', 700))}</svg>`;
  },
  terms: () => `<svg viewBox="0 0 400 300">${[['President', 4, G], ['Senator', 6, B], ['Representative', 2, R]].map(([n, y, c], i) => A(i, `${T(20, 60 + i * 80, n, 17, W, 'start', 700)}${Array.from({ length: y }, (_, k) => `<rect x="${20 + k * 58}" y="${72 + i * 80}" width="52" height="26" rx="6" fill="${c}"/>`).join('')}${T(380, 92 + i * 80, y + ' yrs', 18, c, 'end', 800)}`)).join('')}</svg>`,
  wethepeople: () => `<svg viewBox="0 0 400 300">${A(0, `<rect x="40" y="30" width="320" height="200" rx="6" fill="#F3E7C9"/>`)}${A(1, `<text x="200" y="120" text-anchor="middle" font-family="Libre Caslon Display, Georgia, serif" font-size="50" font-style="italic" fill="#2A1E0E" textLength="280" lengthAdjust="spacingAndGlyphs">We the People</text>`)}${A(2, `<path d="M70 150h260M70 172h230M70 194h250" stroke="#8C7A55" stroke-width="3"/>`)}${A(3, T(200, 275, 'Power comes from the people', 19, G, 'middle', 700))}</svg>`,
  district: () => `<svg viewBox="0 0 400 300">${A(0, `<path d="M60 40h140l40 30h100v170H80l-20-40z" fill="${B}" opacity=".25" stroke="${B}" stroke-width="3"/>`)}${A(1, `<path d="M200 40v200M60 140h280M120 140l-20 100" stroke="${W}" stroke-width="2" stroke-dasharray="6 5"/>${T(130, 95, '1', 26, W, 'middle', 800)}${T(270, 95, '2', 26, W, 'middle', 800)}${T(150, 200, '3', 26, W, 'middle', 800)}${T(270, 200, '4', 26, W, 'middle', 800)}`)}${A(2, T(200, 280, 'Each district elects 1 representative', 17, G, 'middle', 700))}</svg>`,
  veto: () => `<svg viewBox="0 0 400 300">${A(0, `<rect x="30" y="80" width="90" height="110" rx="8" fill="${B}"/>${T(75, 140, 'Congress', 15, '#05152E', 'middle', 800)}${T(75, 160, 'passes bill', 12, '#05152E')}`)}${A(1, `<path d="M128 135h60" stroke="${W}" stroke-width="4" marker-end="url(#ar)"/><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0l8 4-8 4z" fill="${W}"/></marker></defs><rect x="196" y="80" width="80" height="110" rx="8" fill="${W}"/>${T(236, 140, 'President', 14, '#05152E', 'middle', 800)}`)}${A(2, `<rect x="296" y="50" width="90" height="70" rx="8" fill="#3BB273"/>${T(341, 92, 'SIGN = law', 13, '#05152E', 'middle', 800)}<rect x="296" y="150" width="90" height="70" rx="8" fill="${R}"/>${T(341, 192, 'VETO = no', 13, '#05152E', 'middle', 800)}`)}${A(3, T(200, 270, 'Congress can override with 2/3', 17, G, 'middle', 700))}</svg>`,
  electoral: () => `<svg viewBox="0 0 400 300">${A(0, `<rect x="30" y="110" width="340" height="40" rx="20" fill="#1C2E4D"/><rect x="30" y="110" width="${340 * 270 / 538}" height="40" rx="20" fill="${R}"/><path d="M${30 + 340 * 270 / 538} 96v68" stroke="${W}" stroke-width="3"/>`)}${A(1, T(200, 80, '538 electoral votes', 22, W, 'middle', 800))}${A(2, T(30 + 340 * 270 / 538, 192, '270 to win', 22, G, 'middle', 800))}${A(3, T(200, 250, 'Electors per state = senators + representatives', 14))}</svg>`,
  scale: () => `<svg viewBox="0 0 400 300">${A(0, `<path d="M200 40v190M140 240h120" stroke="${G}" stroke-width="6" stroke-linecap="round"/><path d="M80 90h240" stroke="${G}" stroke-width="6" stroke-linecap="round"/>`)}${A(1, `<path d="M80 90l-40 80h80zM320 90l-40 80h80z" fill="none" stroke="${G}" stroke-width="3"/><path d="M40 170a40 16 0 0 0 80 0zM280 170a40 16 0 0 0 80 0z" fill="${G}"/>`)}${A(2, T(80, 210, 'the law', 15) + T(320, 210, 'the Constitution', 15))}${A(3, T(200, 284, 'Does the law follow the Constitution?', 16, B, 'middle', 700))}</svg>`,
  federalism: () => `<svg viewBox="0 0 400 300">${A(0, `<rect x="20" y="30" width="170" height="200" rx="12" fill="${B}"/>${T(105, 62, 'Federal only', 16, '#05152E', 'middle', 800)}${['Print money', 'Declare war', 'Create an army', 'Make treaties'].map((t, i) => T(105, 100 + i * 30, t, 14, '#05152E')).join('')}`)}${A(1, `<rect x="210" y="30" width="170" height="200" rx="12" fill="${R}"/>${T(295, 62, 'States only', 16, '#05152E', 'middle', 800)}${['Schools', 'Police and fire', "Driver's licenses", 'Zoning'].map((t, i) => T(295, 100 + i * 30, t, 14, '#05152E')).join('')}`)}${A(2, T(200, 272, '10th Amendment: the rest goes to', 15) + T(200, 294, 'the states or the people', 15, G, 'middle', 700))}</svg>`,
  duties: () => `<svg viewBox="0 0 400 300">${[['Vote', B], ['Pay taxes', G], ['Serve on a jury', R], ['Obey the law', B], ['Join your community', G], ['Selective Service (men 18-25)', R]].map(([t, c], i) => A(i, `<rect x="${i % 2 ? 205 : 20}" y="${30 + Math.floor(i / 2) * 82}" width="175" height="66" rx="12" fill="${c}"/>${T(i % 2 ? 292 : 107, 70 + Math.floor(i / 2) * 82, t, t.length > 18 ? 11.5 : 15, '#05152E', 'middle', 800)}`)).join('')}</svg>`,
  colonies: () => {
    const n = ['New Hampshire', 'Massachusetts', 'Rhode Island', 'Connecticut', 'New York', 'New Jersey', 'Pennsylvania', 'Delaware', 'Maryland', 'Virginia', 'North Carolina', 'South Carolina', 'Georgia'];
    return `<svg viewBox="0 0 400 330">${n.map((t, i) => A(i * 0.4, `<rect x="${i % 2 ? 205 : 25}" y="${8 + i * 24}" width="170" height="22" rx="5" fill="${i % 2 ? W : R}"/>${T(i % 2 ? 290 : 110, 24 + i * 24, t, 13, i % 2 ? '#B31942' : W, 'middle', 700)}`)).join('')}${A(6, T(200, 326, 'North to south along the Atlantic', 14, G, 'middle', 700))}</svg>`;
  },
  flag: () => {
    let s = ''; for (let i = 0; i < 13; i++) s += `<rect x="40" y="${40 + i * 15}" width="320" height="15" fill="${i % 2 ? '#fff' : '#B31942'}"/>`;
    let st = ''; for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) st += `<circle cx="${52 + c * 22 + (r % 2 ? 11 : 0)}" cy="${50 + r * 11.4}" r="3" fill="#fff"/>`;
    return `<svg viewBox="0 0 400 320">${A(0, s)}${A(1, `<rect x="40" y="40" width="150" height="105" fill="#0A3161"/>${st}`)}${A(2, T(110, 270, '13 stripes', 22, R, 'middle', 800) + T(110, 294, '13 original colonies', 14))}${A(3, T(290, 270, '50 stars', 22, B, 'middle', 800) + T(290, 294, 'one for each state', 14))}</svg>`;
  },
  motto: () => `<svg viewBox="0 0 400 300">${A(0, `<circle cx="200" cy="120" r="90" fill="none" stroke="${G}" stroke-width="5"/>`)}${A(1, `<text x="200" y="130" text-anchor="middle" font-family="Libre Caslon Display, Georgia, serif" font-size="30" fill="${G}">E PLURIBUS UNUM</text>`)}${A(2, Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * Math.PI * 2; return `<circle cx="${200 + Math.cos(a) * 70}" cy="${120 + Math.sin(a) * 70}" r="5" fill="${W}"/>`; }).join(''))}${A(3, T(200, 260, 'Out of many, one', 26, W, 'middle', 700))}</svg>`
};

/* ---------------- Toasts and celebrations ---------------- */
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2800); }
function floatXP(txt) { const t = document.createElement('div'); t.className = 'xp'; t.textContent = txt; document.body.appendChild(t); setTimeout(() => t.remove(), 1200); }
function celebrate(msg) {
  toast(msg);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
  const x = c.getContext('2d'), cols = ['#B31942', '#0A3161', '#D9A520', '#8DB6F0', '#ffffff'];
  const ps = Array.from({ length: 120 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * .4, v: 2 + Math.random() * 4, r: Math.random() * 6, s: 5 + Math.random() * 6, c: cols[Math.floor(Math.random() * 5)] }));
  let f = 0; (function tick() { x.clearRect(0, 0, c.width, c.height); ps.forEach((p) => { p.y += p.v; p.x += Math.sin((f + p.r * 10) / 20); x.fillStyle = p.c; x.save(); x.translate(p.x, p.y); x.rotate(f / 10 + p.r); x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (++f < 150) requestAnimationFrame(tick); else c.remove(); })();
}

/* ---------------- Router ---------------- */
const view = $('#view');
let flowCleanup = null;
function go(h) { location.hash = h; }
function route() {
  closeFlow();
  const h = location.hash.replace(/^#/, '') || 'path';
  const [name, arg] = h.split('-unit-');
  window.scrollTo(0, 0);
  document.querySelectorAll('.tabbar button').forEach((b) => b.toggleAttribute('aria-current', false));
  const tab = { path: 'path', practice: 'practice', interview: 'interview', progress: 'progress' }[name] || (h.startsWith('unit-') ? 'path' : '');
  if (tab) { const b = $(`.tabbar [data-go="${tab}"]`); b && b.setAttribute('aria-current', 'page'); }
  if (h.startsWith('unit-')) return renderUnit(h.slice(5));
  ({ path: renderHome, practice: renderPractice, interview: renderInterviewHome, progress: renderProgress, settings: renderSettings }[name] || renderHome)(arg);
  view.insertAdjacentHTML('beforeend', `<p class="ver">Liberty Path version ${VERSION} · updated ${UPDATED}</p>`);
  renderTop();
}
function renderTop() {
  const st = streak(), doneToday = xpToday() >= S.settings.goal;
  $('#streak').innerHTML = ico('flame') + st;
  $('#streak').classList.toggle('off', !doneToday);
  $('#streak').setAttribute('aria-label', `${st} day streak${doneToday ? ', today done' : ''}`);
}

/* ---------------- Home: the study path ---------------- */
function nextUnit() {
  return P.units.find((u) => unitQs(u).length && (!S.stories[u.id] || unitPct(u) < 60)) || P.units[0];
}
function renderHome() {
  const goal = S.settings.goal, xp = xpToday(), pct = Math.min(100, Math.round((xp / goal) * 100));
  const nu = nextUnit(), d = due().length, st = streak();
  const days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i - 6));
  const L = pool();
  const cat = (f, t) => readiness(L.filter((q) => q.n >= f && q.n <= t).length ? L.filter((q) => q.n >= f && q.n <= t) : L);
  view.innerHTML = `
  <section class="hero">
    <p class="eyebrow">${st ? `${st} day streak · keep it going` : 'Your road to citizenship'}</p>
    <h1>${xp >= goal ? 'Goal done today' : greet()}</h1>
    <p>${xp >= goal ? 'Great work. Extra practice still counts toward mastery.' : `Earn ${goal - xp} more XP today to keep your streak.`}</p>
    <div class="today">
      <div class="ring" style="--p:${pct}"><div><b>${xp}</b><span>of ${goal} XP</span></div></div>
      <div style="display:grid;gap:10px">
        <button class="btn" data-act="continue">${ico('play')} ${S.stories[nu.id] ? 'Continue' : 'Start'}: ${esc(nu.title)}</button>
        ${d ? `<button class="btn red" data-act="review">${ico('repeat')} Review ${d} due card${d > 1 ? 's' : ''}</button>` : ''}
      </div>
    </div>
    <div class="week">${days.map((x) => { const k = ymd(x), ok = (S.days[k] || 0) >= goal; return `<div>${'SMTWTFS'[x.getDay()]}<i class="${ok ? 'done' : ''} ${k === ymd() ? 'today' : ''}">${ok ? ico('flame') : ''}</i></div>`; }).join('')}</div>
  </section>
  <section class="card">
    <div class="ready"><div><p class="eyebrow">Interview readiness${S.settings.mode6520 ? ' · 65/20 (20 questions)' : ''}</p><div class="big">${readiness()}%</div></div>
      <button class="btn ghost" data-go="interview">${ico('mic')} Mock interview</button>
      <div class="bar red"><i style="width:${readiness()}%"></i></div></div>
    <div class="split"><div><b>${cat(1, 72)}%</b>Government</div><div><b>${cat(73, 118)}%</b>History</div><div><b>${cat(119, 128)}%</b>Symbols</div></div>
    ${!S.settings.state ? `<p class="note">Pick your state in <a href="#settings">Settings</a> to study your senators, representative, governor, and capital.</p>` : ''}
  </section>
  <h2 class="section-title">Your study path</h2>
  <div class="path">${P.units.map((u) => {
    const p = unitPct(u), full = p >= 100, count = unitQs(u).length;
    return `<button class="unit ${u === nu ? 'next' : ''}" data-go="unit-${u.id}" style="--c:${u.color}" ${count ? '' : 'disabled'}>
      <div class="node ${full ? 'full' : ''}" style="--p:${p}"><span>${full ? ico('check') : u.n}</span></div>
      <div class="ucard"><div><p class="eyebrow">${esc(u.kicker)}${u === nu ? '<span class="badge">Next</span>' : ''}</p><h3>${esc(u.title)}</h3><small>${count} questions · ${p}% mastered${S.stories[u.id] ? ' · story watched' : ''}</small></div>
      <div class="thumb">${pic(u.cover, '', false)}</div></div></button>`;
  }).join('')}</div>`;
}
function greet() { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; }

/* ---------------- Unit page ---------------- */
function renderUnit(id) {
  const u = P.units.find((x) => x.id === id); if (!u) return renderHome();
  const qs = unitQs(u), p = unitPct(u), seen = qs.filter((q) => S.cards[q.n]).length;
  view.innerHTML = `
  <div class="cover" style="--u:${u.color}">${pic(u.cover, '', false)}<button class="iconbtn back" data-go="path" aria-label="Back">${ico('back')}</button>
    <div class="ct"><p class="eyebrow">Unit ${u.n} · ${esc(u.kicker)}</p><h1>${esc(u.title)}</h1></div></div>
  <p class="goal">${esc(u.goal)}</p>
  <div class="bar" style="margin:10px 2px 0"><i style="width:${p}%;background:${u.color}"></i></div>
  <p class="small muted" style="margin:6px 2px 0">${p}% mastered · ${qs.length} questions</p>
  <div class="steps">
    <button class="step ${S.stories[u.id] ? 'done' : ''}" data-act="story" data-u="${u.id}"><div class="ic">${ico(S.stories[u.id] ? 'check' : 'film')}</div><div><b>1. Watch the story</b><small>${u.story.length} scenes · about ${Math.round(u.story.reduce((t, s) => t + s.text.split(' ').length, 0) / 140 + 0.5)} min, narrated</small></div><span class="chev">${ico('next', 'width="20" height="20"')}</span></button>
    <button class="step ${seen === qs.length ? 'done' : ''}" data-act="learn" data-u="${u.id}"><div class="ic">${ico(seen === qs.length ? 'check' : 'book')}</div><div><b>2. Learn the questions</b><small>${seen} of ${qs.length} studied · pictures, meaning, memory tips</small></div><span class="chev">${ico('next', 'width="20" height="20"')}</span></button>
    <button class="step ${p >= 75 ? 'done' : ''}" data-act="quiz" data-u="${u.id}"><div class="ic">${ico(p >= 75 ? 'check' : 'quiz')}</div><div><b>3. Quiz yourself</b><small>Multiple choice on this unit</small></div><span class="chev">${ico('next', 'width="20" height="20"')}</span></button>
    <button class="step" data-act="listen" data-u="${u.id}"><div class="ic">${ico('headphones')}</div><div><b>Listen mode</b><small>Hands-free audio: question, pause, answer. Good for driving.</small></div><span class="chev">${ico('next', 'width="20" height="20"')}</span></button>
  </div>
  <h2 class="section-title">Short videos</h2>
  <div class="card vids">${u.videos.map((v) => `<a href="https://www.youtube.com/results?search_query=${encodeURIComponent(v.q)}" target="_blank" rel="noopener"><span class="yt"><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg></span><span><b>${esc(v.label)}</b><br><small class="muted">Opens short videos on YouTube</small></span></a>`).join('')}</div>
  <h2 class="section-title">Questions in this unit</h2>
  <div class="qlist">${qs.map((q, i) => `<button class="qrow" data-act="learn" data-u="${u.id}" data-i="${i}"><span class="num">${q.n}${q.s ? '<span class="star">★</span>' : ''}</span><span>${esc(q.q)}</span><span class="dot l${level(q.n)}" title="Level ${level(q.n)}"></span></button>`).join('')}</div>
  <p class="note">Dots: grey new · gold learning · green mastered. ★ = one of the 20 questions for the 65/20 rule.</p>`;
}

/* ---------------- Full-screen flow helpers ---------------- */
let flowEl = null;
function openFlow(cls = '') {
  closeFlow();
  flowEl = document.createElement('div'); flowEl.className = 'flow ' + cls; flowEl.setAttribute('role', 'dialog'); flowEl.setAttribute('aria-modal', 'true');
  document.body.appendChild(flowEl); document.body.style.overflow = 'hidden';
  return flowEl;
}
function closeFlow() {
  if (flowCleanup) { const f = flowCleanup; flowCleanup = null; f(); }
  hush();
  if (flowEl) { flowEl.remove(); flowEl = null; document.body.style.overflow = ''; }
}
function exitFlow() { closeFlow(); route(); }

/* ---------------- Story player (the "short video") ---------------- */
function playStory(u) {
  const el = openFlow('story');
  let i = 0, paused = false, muted = false, timer = null, token = 0;
  el.innerHTML = `<div class="segs">${u.story.map(() => '<i><b></b></i>').join('')}</div>
    <div class="top"><span>Unit ${u.n} · ${esc(u.title)}</span><button class="iconbtn" data-x aria-label="Close">${ico('x')}</button></div>
    <div class="stage"></div>
    <div class="controls"><button class="iconbtn" data-prev aria-label="Previous scene">${ico('prev')}</button><button class="iconbtn" data-pp aria-label="Pause">${ico('pause')}</button><button class="iconbtn" data-next aria-label="Next scene">${ico('skip')}</button><button class="iconbtn" data-mute aria-label="Mute">${ico('speaker')}</button></div>`;
  const stage = $('.stage', el), segs = el.querySelectorAll('.segs i');
  function show() {
    const s = u.story[i], my = ++token; clearTimeout(timer); hush();
    segs.forEach((g, k) => { g.classList.toggle('done', k < i); g.firstChild.style.transition = 'none'; g.firstChild.style.width = k < i ? '100%' : '0'; });
    const words = s.text.split(' ');
    const dur = Math.max(5.5, words.length * 0.42 / S.settings.rate);
    const m = s.img && IMG[s.img];
    stage.innerHTML = `${m ? `<div class="pic play ${m.contain ? 'contain' : ''}" style="--dur:${dur + 2}s">${pic(s.img, '', false)}</div><a class="credit" href="${esc(m.page)}" target="_blank" rel="noopener">${esc(m.credit)}</a>` : `<div class="art">${(ART[s.art] || ART.branches)()}</div>`}
      <div class="tapzones"><button data-prev aria-label="Previous"></button><button data-next aria-label="Next"></button></div>
      <div class="cap fadein"><h2>${esc(s.title)}</h2><p>${words.map((w) => `<span class="w">${esc(w)} </span>`).join('')}</p></div>`;
    const ws = stage.querySelectorAll('.w');
    const bar = segs[i].firstChild;
    requestAnimationFrame(() => { bar.style.transition = `width ${dur}s linear`; bar.style.width = '100%'; });
    // highlight words as they are read (timed, because speech boundary events are unreliable on phones)
    let k = 0; const step = (dur * 1000 * 0.92) / ws.length;
    const hl = setInterval(() => { if (paused) return; if (k < ws.length) ws[k++].classList.add('on'); else clearInterval(hl); }, step);
    const prevClean = flowCleanup; flowCleanup = () => { clearInterval(hl); clearTimeout(timer); prevClean && prevClean(); };
    let spoke = false, timeUp = false;
    const advance = () => { if (my !== token || paused) return; if (spoke && timeUp) nextScene(); };
    timer = setTimeout(() => { timeUp = true; if (muted) spoke = true; advance(); }, dur * 1000);
    if (!muted) speak([{ k: `s/${u.id}-${i}`, t: s.title + '. ' + s.text }], () => { spoke = true; setTimeout(advance, 500); }); else spoke = true;
  }
  function nextScene() { if (i < u.story.length - 1) { i++; show(); } else finish(); }
  function prevScene() { if (i > 0) i--; show(); }
  function finish() {
    clearTimeout(timer); hush(); token++;
    const first = !S.stories[u.id]; S.stories[u.id] = Date.now(); save();
    if (first) addXP(10);
    stage.innerHTML = `<div class="result" style="padding-top:12vh">${ico('film', 'class="medal" style="color:#D9A520"')}<h1>Story complete</h1><p style="color:#DCE5F3">Now learn the ${unitQs(u).length} questions from this unit. You will recognize the answers.</p></div>`;
    $('.controls', el).innerHTML = `<button class="btn red" data-learn style="flex:1">${ico('book')} Learn the questions</button><button class="btn ghost" data-again>${ico('repeat')} Replay</button>`;
  }
  el.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-x')) return exitFlow();
    if (t.hasAttribute('data-next')) { paused = false; return nextScene(); }
    if (t.hasAttribute('data-prev')) { paused = false; return prevScene(); }
    if (t.hasAttribute('data-learn')) { closeFlow(); return startLearn(u, 0); }
    if (t.hasAttribute('data-again')) { location.reload(); return; }
    if (t.hasAttribute('data-mute')) { muted = !muted; t.innerHTML = ico(muted ? 'mute' : 'speaker'); if (muted) hush(); else show(); return; }
    if (t.hasAttribute('data-pp')) {
      paused = !paused; t.innerHTML = ico(paused ? 'play' : 'pause');
      const bar = segs[i].firstChild;
      if (paused) { hush(); clearTimeout(timer); const w = getComputedStyle(bar).width; bar.style.transition = 'none'; bar.style.width = w; stage.querySelectorAll('.pic img').forEach((im) => (im.style.animationPlayState = 'paused')); }
      else show();
    }
  });
  show();
}

/* ---------------- Learn cards ---------------- */
function learnCard(q, { reveal = true } = {}) {
  const ex = P.explain[q.n] || {}, list = answers(q);
  const imgT = ex.img && hasPic(ex.img) ? ex.img : null, m = imgT && IMG[imgT];
  const ans = list ? list.map((a, i) => `<div class="${i === 0 ? 'best' : ''}">${i === 0 ? '<small>Easiest answer to say</small>' : ''}${esc(a)}</div>`).join('') : `<div>Pick your state in Settings to see your answer.</div>`;
  const need = NEED[q.n] ? `<p class="small muted" style="margin:-6px 0 12px">Say ${['', 'one', 'two', 'three', 'four', 'five'][NEED[q.n]]} of these.</p>` : '';
  const local = needsState(q) && myState() ? `<p class="note">For ${esc(myState().name)}, from official lists as of ${esc(C.meta.asOf)}. Officials can change after elections.</p>` : '';
  const live = ['speaker_of_house', 'president', 'vice_president', 'chief_justice', 'us_senators', 'us_representative', 'governor'].includes(q.d) ? `<p class="note">This answer can change. Check <a href="https://www.uscis.gov/citizenship/testupdates" target="_blank" rel="noopener">uscis.gov/citizenship/testupdates</a> close to your interview.</p>` : '';
  const extra = q.n === 120 ? '<p class="note">USCIS also accepts: New Jersey, near New York City, and on the Hudson (River).</p>' : q.n === 117 ? '<p class="note">For a complete list of tribes, see bia.gov.</p>' : '';
  return `<article class="lcard fadein">
    ${m ? `<div class="limg ${m.contain ? 'contain' : ''}">${pic(imgT)}</div>` : ''}
    <div class="lin">
      <div class="qnum">Question ${q.n} of 128 ${q.s ? '<span class="star">★ 65/20</span>' : ''}<span class="grow"></span><button class="speak" data-say="${q.n}">${ico('speaker')} Hear it</button></div>
      <h2 class="qtext">${esc(q.q)}</h2>
      ${reveal ? `<div class="answers">${ans}</div>${need}
      ${ex.e ? `<p class="explain">${esc(ex.e)}</p>` : ''}
      ${ex.t ? `<div class="tip">${ico('bulb')}<div><b>Memory tip</b><br>${esc(ex.t)}</div></div>` : ''}${local}${live}${extra}` : ''}
    </div></article>`;
}
function sayQ(n, withAnswer = true) {
  const q = QN[n];
  speak([qPart(q), withAnswer && aPart(q)]);
}
function startLearn(u, start = 0) {
  const qs = unitQs(u);
  const el = openFlow();
  let i = start;
  function show() {
    const q = qs[i];
    el.innerHTML = `<div class="flowbar"><button class="iconbtn" data-x aria-label="Close">${ico('x')}</button><div class="bar"><i style="width:${(i / qs.length) * 100}%;background:${u.color}"></i></div><span class="small muted">${i + 1}/${qs.length}</span></div>
      <div class="flowbody">${learnCard(q)}</div>
      <div class="flowfoot"><button class="btn ghost" data-again>${ico('repeat')} Study again</button><button class="btn" data-got>${ico('check')} I know it</button></div>`;
  }
  el.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-x')) return exitFlow();
    if (t.dataset.say) return sayQ(+t.dataset.say);
    if (t.hasAttribute('data-got') || t.hasAttribute('data-again')) {
      const q = qs[i], c = card(q.n);
      if (t.hasAttribute('data-got')) { if (c.b < 1) { c.b = 1; } c.due = Date.now() + DAY; } else { c.b = 0; c.due = Date.now(); }
      c.seen = Date.now(); S.cards[q.n] = c; addXP(1, false);
      if (++i >= qs.length) {
        save();
        el.innerHTML = `<div class="flowbody"><div class="result">${ico('book', 'class="medal" style="color:' + u.color + '"')}<h1>Unit studied</h1><p class="muted">You went through all ${qs.length} questions. Lock them in with a quick quiz.</p></div></div>
          <div class="flowfoot"><button class="btn ghost" data-x>Done</button><button class="btn red" data-quiz>${ico('quiz')} Take the quiz</button></div>`;
        return;
      }
      show(); flowEl.querySelector('.flowbody').scrollTop = 0;
    }
    if (t.hasAttribute('data-quiz')) { closeFlow(); return startQuiz(unitQs(u).filter(usable), { title: u.title, color: u.color }); }
  });
  show();
}

/* ---------------- Multiple-choice quiz ---------------- */
const NAMES = ['Mike Johnson', 'Donald J. Trump', 'JD Vance', 'John Roberts', 'Joe Biden', 'Kamala Harris', 'Chuck Schumer', 'Nancy Pelosi', 'Clarence Thomas', 'Mitch McConnell'];
const kind = (a) => /\(\d+\)|^\d|\b1[6-9]\d\d\b|\b\d+(st|nd|rd|th)\b/.test(a) ? 'num' : 'txt';
const clean = (a) => norm(a.replace(/\([^)]*\)/g, ''));
function options(q) {
  const list = answers(q); const right = list[Math.floor(Math.random() * Math.min(list.length, 3))];
  const bad = new Set(list.map(clean));
  let cands = [];
  const st = myState();
  if (['president', 'vice_president', 'speaker_of_house', 'chief_justice'].includes(q.d)) cands = NAMES;
  else if (q.d === 'us_senators') cands = Object.values(C.states).flatMap((s) => s.sen).filter((n) => !st.sen.includes(n));
  else if (q.d === 'governor') cands = Object.values(C.states).map((s) => s.gov).filter(Boolean);
  else if (q.d === 'state_capital') cands = Object.values(C.states).map((s) => s.capital).filter(Boolean);
  else if (q.d === 'us_representative') cands = Object.values(C.states).flatMap((s) => s.reps.map((r) => r[1]));
  else {
    const u = P.units.find((x) => q.n >= x.from && q.n <= x.to);
    const near = Q.filter((x) => x.n !== q.n && !x.d && x.n >= u.from - 6 && x.n <= u.to + 6);
    const far = Q.filter((x) => x.n !== q.n && !x.d);
    const k = kind(right);
    const from = (L) => L.flatMap((x) => x.a.slice(0, 3)).filter((a) => kind(a) === k);
    cands = [...from(near), ...from(far)];
  }
  const picked = []; const seen = new Set(bad);
  const shuffled = cands.map((a) => [Math.random(), a]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const nearFirst = cands.length > 30 && !q.d ? cands.slice(0, 40).sort(() => Math.random() - .5).concat(shuffled) : shuffled;
  for (const a of nearFirst) { const c = clean(a); if (!c || seen.has(c)) continue; seen.add(c); picked.push(a); if (picked.length === 3) break; }
  return { right, opts: [right, ...picked].sort(() => Math.random() - .5) };
}
function startQuiz(list, { title = 'Quick quiz', color = '#0A3161', n = 10 } = {}) {
  list = list.filter(usable);
  if (!list.length) { toast('Nothing to quiz here yet.'); return; }
  const qs = list.slice().sort(() => Math.random() - .5).slice(0, n);
  const el = openFlow(); let i = 0, right = 0; const missed = [];
  function show() {
    const q = qs[i], { right: r, opts } = options(q);
    el.innerHTML = `<div class="flowbar"><button class="iconbtn" data-x aria-label="Close">${ico('x')}</button><div class="bar"><i style="width:${(i / qs.length) * 100}%;background:${color}"></i></div><span class="small muted">${i + 1}/${qs.length}</span></div>
      <div class="flowbody"><div class="qnum" style="margin-top:8px">${esc(title)} · Question ${q.n}${q.s ? ' <span class="star">★</span>' : ''}<span class="grow"></span><button class="speak" data-say="${q.n}">${ico('speaker')}</button></div>
        <h2 class="qtext">${esc(q.q)}</h2>${NEED[q.n] ? '<p class="small muted">Pick one correct answer.</p>' : ''}
        <div class="opts">${opts.map((o) => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div id="fb"></div></div>
      <div class="flowfoot"><button class="btn" data-next hidden>Continue</button></div>`;
    el.dataset.right = r;
  }
  el.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-x')) return exitFlow();
    if (t.dataset.say) return speak([qPart(QN[+t.dataset.say])]);
    if (t.dataset.o !== undefined && !t.disabled) {
      const q = qs[i], ok = t.dataset.o === el.dataset.right;
      el.querySelectorAll('.opt').forEach((b) => { b.disabled = true; if (b.dataset.o === el.dataset.right) b.classList.add('right'); });
      if (!ok) { t.classList.add('wrong'); missed.push(q); }
      grade(q.n, ok); if (ok) right++; addXP(ok ? 2 : 1, false);
      const ex = P.explain[q.n] || {};
      $('#fb', el).innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'} fadein"><b>${ok ? 'Correct!' : 'Not quite.'}</b>${ok ? '' : `The answer: <b style="display:inline">${esc(el.dataset.right)}</b>`}<p>${esc(ex.e || '')}</p></div>`;
      if (navigator.vibrate) navigator.vibrate(ok ? 15 : [30, 40, 30]);
      $('[data-next]', el).hidden = false;
      return;
    }
    if (t.hasAttribute('data-next')) {
      if (++i < qs.length) return show();
      save();
      const pct = Math.round((right / qs.length) * 100);
      el.innerHTML = `<div class="flowbody"><div class="result"><div class="score">${right}/${qs.length}</div><h1>${pct >= 80 ? 'Excellent!' : pct >= 60 ? 'Good job' : 'Keep going'}</h1><p class="muted">${missed.length ? 'These will come back in your daily review:' : 'Perfect round. These move up toward mastered.'}</p></div>
        ${missed.map((q) => `<div class="card"><p class="eyebrow">Question ${q.n}</p><b>${esc(q.q)}</b><p style="margin:6px 0 0">${esc(answers(q)[0])}</p></div>`).join('')}</div>
        <div class="flowfoot"><button class="btn ghost" data-x>Done</button><button class="btn" data-more>${ico('repeat')} Another round</button></div>`;
      if (pct >= 80) celebrate('Great round!');
      return;
    }
    if (t.hasAttribute('data-more')) { closeFlow(); return startQuiz(list, { title, color, n }); }
  });
  show();
}

/* ---------------- Flashcard review (spaced repetition) ---------------- */
function startReview(list, title = 'Daily review') {
  list = list.filter(usable);
  if (!list.length) { toast('Nothing due right now. Learn a new unit!'); return; }
  const qs = list.slice(0, 20); const el = openFlow(); let i = 0, shown = false, ok = 0;
  function show() {
    const q = qs[i];
    el.innerHTML = `<div class="flowbar"><button class="iconbtn" data-x aria-label="Close">${ico('x')}</button><div class="bar red"><i style="width:${(i / qs.length) * 100}%"></i></div><span class="small muted">${i + 1}/${qs.length}</span></div>
      <div class="flowbody"><p class="eyebrow" style="margin-top:6px">${esc(title)} · say the answer out loud, then check</p>${learnCard(q, { reveal: shown })}</div>
      <div class="flowfoot">${shown ? `<button class="btn red" data-g="0">Missed it</button><button class="btn good" data-g="1">Got it</button>` : `<button class="btn" data-show>Show answer</button>`}</div>`;
  }
  el.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-x')) return exitFlow();
    if (t.dataset.say) return sayQ(+t.dataset.say, shown);
    if (t.hasAttribute('data-show')) { shown = true; return show(); }
    if (t.dataset.g) {
      const good = t.dataset.g === '1'; grade(qs[i].n, good); if (good) ok++; addXP(2, false);
      shown = false;
      if (++i < qs.length) return show();
      save();
      el.innerHTML = `<div class="flowbody"><div class="result">${ico('repeat', 'class="medal" style="color:#B31942"')}<div class="score">${ok}/${qs.length}</div><h1>Review done</h1><p class="muted">Cards you got right come back in a few days. Missed ones come back tomorrow.</p></div></div><div class="flowfoot"><button class="btn" data-x>Done</button></div>`;
    }
  });
  show();
}

/* ---------------- Listen mode (hands-free) ---------------- */
function startListen(list, title) {
  list = list.filter(usable);
  const el = openFlow(); let i = 0, playing = true, t1 = null, my = 0;
  function show() {
    const q = list[i], a = answers(q), me = ++my;
    el.innerHTML = `<div class="flowbar"><button class="iconbtn" data-x aria-label="Close">${ico('x')}</button><div class="bar"><i style="width:${(i / list.length) * 100}%"></i></div><span class="small muted">${i + 1}/${list.length}</span></div>
      <div class="flowbody"><p class="eyebrow" style="margin-top:8px">${esc(title)} · Listen mode</p><p class="listen-q">${esc(q.q)}</p><p class="listen-a" id="la"></p><p class="muted" id="lt"></p></div>
      <div class="flowfoot"><button class="btn ghost" data-p>${ico('prev')}</button><button class="btn" data-pp>${ico(playing ? 'pause' : 'play')} ${playing ? 'Pause' : 'Play'}</button><button class="btn ghost" data-n>${ico('skip')}</button></div>`;
    if (!playing) return;
    speak([qPart(q)], () => {
      if (me !== my || !playing) return;
      t1 = setTimeout(() => {
        if (me !== my || !playing) return;
        const ex = P.explain[q.n] || {};
        $('#la', el).textContent = a[0]; $('#lt', el).textContent = ex.t || '';
        speak([aPart(q), ex.t && { k: 't/' + q.n, t: ex.t }], () => { if (me !== my || !playing) return; t1 = setTimeout(() => { if (me === my && playing) next(); }, 1200); });
      }, 3500);
    });
  }
  function next() { if (i < list.length - 1) { i++; show(); } else { addXP(5); exitFlow(); toast('Listening session done.'); } }
  flowCleanup = () => clearTimeout(t1);
  el.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-x')) return exitFlow();
    clearTimeout(t1); hush();
    if (t.hasAttribute('data-pp')) { playing = !playing; my++; show(); }
    if (t.hasAttribute('data-n')) { playing = true; next(); }
    if (t.hasAttribute('data-p')) { playing = true; if (i > 0) i--; show(); }
  });
  show();
}

/* ---------------- Practice tab ---------------- */
function renderPractice() {
  const d = due().length, weak = pool().filter((q) => card(q.n).w > card(q.n).r && usable(q));
  view.innerHTML = `<h1 style="font-size:36px;margin:8px 2px 4px">Practice</h1><p class="muted" style="margin:0 2px 16px">Short sessions every day beat long ones once a week.</p>
  <div class="tiles">
    <button class="tile wide feature" data-act="review"><div class="ic">${ico('repeat')}</div><div><b>Daily review</b><br><small>${d ? `${d} card${d > 1 ? 's' : ''} due now. Spaced repetition brings back each question right before you forget it.` : 'All caught up. New cards appear as you learn units.'}</small></div></button>
    <button class="tile" data-act="quick"><div class="ic">${ico('bolt')}</div><b>Quick quiz</b><small>10 random questions, multiple choice</small></button>
    <button class="tile" data-act="weak"><div class="ic" style="background:var(--red)">${ico('target')}</div><b>Weak spots</b><small>${weak.length ? weak.length + ' questions you miss most' : 'None yet. Nice!'}</small></button>
    <button class="tile" data-act="starred"><div class="ic" style="background:#D9A520">${ico('star')}</div><b>The 20 starred</b><small>The questions marked ★ (all you need under the 65/20 rule)</small></button>
    <button class="tile" data-act="listenall"><div class="ic" style="background:#1F7A6B">${ico('headphones')}</div><b>Listen mode</b><small>Hands-free audio of all questions</small></button>
    <button class="tile" data-act="all"><div class="ic" style="background:#4B3F8C">${ico('cards')}</div><b>All 128 flashcards</b><small>Go through everything in order</small></button>
    <button class="tile" data-act="rw"><div class="ic" style="background:#7A4B2B">${ico('pen')}</div><b>Reading & writing</b><small>Practice the English test sentences</small></button>
  </div>
  <h2 class="section-title">Quiz by unit</h2>
  <div class="qlist">${P.units.map((u) => `<button class="qrow" data-act="uquiz" data-u="${u.id}" style="grid-template-columns:42px minmax(0,1fr) 44px"><span class="num" style="color:${u.color}">${u.n}</span><span>${esc(u.title)}</span><span class="small muted">${unitPct(u)}%</span></button>`).join('')}</div>`;
}

/* ---------------- Reading and writing practice ---------------- */
function startRW() {
  const el = openFlow(); let i = Math.floor(Math.random() * C.rw.length), mode = 'read';
  function show() {
    const s = C.rw[i];
    el.innerHTML = `<div class="flowbar"><button class="iconbtn" data-x aria-label="Close">${ico('x')}</button><div class="grow"></div><div class="seg" style="width:220px"><button data-m="read" aria-pressed="${mode === 'read'}">Reading</button><button data-m="write" aria-pressed="${mode === 'write'}">Writing</button></div></div>
      <div class="flowbody"><p class="eyebrow" style="margin-top:8px">${esc(s.t)} · The officer asks you to ${mode === 'read' ? 'read one of three sentences out loud' : 'write one of three sentences'}. You need one right.</p>
      ${mode === 'read' ? `<p class="listen-q">${esc(s.r)}</p><button class="btn red block" data-rec>${ico('mic')} Read it out loud</button><p class="heard" id="hd"></p><button class="speak" data-hear="r/${i}" data-txt="${esc(s.r)}">${ico('speaker')} Hear how it sounds</button>`
      : `<p class="muted">Listen, then type exactly what you hear.</p><button class="btn block" data-hear="w/${i}" data-txt="${esc(s.w)}">${ico('speaker')} Play the sentence</button><input class="field" id="wr" style="margin-top:14px" autocomplete="off" autocapitalize="sentences" placeholder="Type the sentence"><button class="btn ghost block" data-chk style="margin-top:10px">Check</button><div id="wd" class="diff" style="margin-top:14px;font-size:18px"></div>`}
      </div><div class="flowfoot"><button class="btn" data-nx>Next sentence</button></div>`;
  }
  el.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-x')) return exitFlow();
    if (t.dataset.m) { mode = t.dataset.m; return show(); }
    if (t.dataset.hear) return speak([{ k: t.dataset.hear, t: t.dataset.txt, slow: 1 }]);
    if (t.hasAttribute('data-nx')) { i = (i + 1) % C.rw.length; addXP(1, false); return show(); }
    if (t.hasAttribute('data-rec')) return listen(t, (alts) => {
      const want = keys(C.rw[i].r), best = alts.map((a) => { const k = new Set(keys(a)); return want.filter((w) => k.has(w)).length / want.length; }).sort((a, b) => b - a)[0];
      $('#hd', el).innerHTML = `I heard: “${esc(alts[0])}” · ${best >= 0.8 ? '<b style="color:var(--good)">Great reading!</b>' : '<b style="color:var(--bad)">Try again, slowly and clearly.</b>'}`;
      if (best >= 0.8) addXP(2);
    });
    if (t.hasAttribute('data-chk')) {
      const want = C.rw[i].w, got = $('#wr', el).value.trim();
      const a = want.replace(/[.?!,]/g, '').toLowerCase().split(/\s+/), b = got.replace(/[.?!,]/g, '').toLowerCase().split(/\s+/);
      const okAll = a.join(' ') === b.join(' ');
      $('#wd', el).innerHTML = (okAll ? '<b style="color:var(--good)">Perfect!</b><br>' : '<b>Correct sentence:</b><br>') + want.split(' ').map((w, k) => (b[k] || '') === w.replace(/[.?!,]/g, '').toLowerCase() ? esc(w) : `<ins>${esc(w)}</ins>`).join(' ');
      if (okAll) addXP(2);
    }
  });
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'wr') $('[data-chk]', el).click(); });
  show();
}

/* ---------------- Mock interview ---------------- */
function renderInterviewHome() {
  const m = S.settings.mode6520, total = m ? 10 : 20, pass = m ? 6 : 12;
  const last = S.interviews.slice(-5).reverse();
  view.innerHTML = `<section class="hero" style="margin-top:8px"><p class="eyebrow">Like the real thing</p><h1>Mock interview</h1>
    <p>The officer reads up to ${total} questions out loud. Answer by voice or by typing. You pass with ${pass} correct. The officer stops as soon as you reach ${pass} correct or miss ${total - pass + 1}.</p>
    <div style="margin-top:16px"><button class="btn" data-act="interview">${ico('mic')} Start interview</button></div></section>
    <div class="card"><p class="eyebrow">How the real civics test works</p>
      <p style="margin:6px 0">• It is <b>oral</b>: the officer asks, you answer in English.<br>• Questions come from the 128 official questions${m ? ' (only the 20 ★ ones for 65/20, and you may use your language)' : ''}.<br>• Answer with the official answers when you can. Short answers are fine.<br>• If you fail, you get a second try within about 90 days.</p>
      <p class="note">Source: USCIS M-1778 (09/25), 2025 version. For applications filed on or after October 20, 2025.</p></div>
    ${last.length ? `<h2 class="section-title">Recent interviews</h2>${last.map((r) => `<div class="card row"><div class="grow"><b>${r.pass ? 'Passed' : 'Not yet'}</b><br><small class="muted">${new Date(r.t).toLocaleDateString()}</small></div><div style="font-family:var(--display);font-size:28px">${r.c}/${r.c + r.w}</div></div>`).join('')}` : ''}`;
}
function startInterview() {
  const m = S.settings.mode6520, total = m ? 10 : 20, pass = m ? 6 : 12, fail = total - pass + 1;
  const qs = pool().filter(usable).sort(() => Math.random() - .5).slice(0, total);
  if (qs.length < total) { toast('Pick your state in Settings first.'); return go('settings'); }
  const el = openFlow(); let i = 0, c = 0, w = 0; const log = [];
  function show() {
    const q = qs[i];
    el.innerHTML = `<div class="flowbar"><button class="iconbtn" data-x aria-label="Close">${ico('x')}</button><b class="grow">Question ${i + 1}</b><span class="small muted">USCIS civics test</span></div>
      <div class="flowbody"><div class="score2"><div><b>${c}</b>correct of ${pass} needed<div class="bar good"><i style="width:${(c / pass) * 100}%"></i></div></div><div><b>${w}</b>missed (stop at ${fail})<div class="bar red"><i style="width:${(w / fail) * 100}%"></i></div></div></div>
      <div class="officer"><div class="av">${ico('user', 'style="color:#fff"')}</div><div class="bubble">${esc(q.q)}</div></div>
      <div class="row" style="margin-top:10px;justify-content:flex-end"><button class="speak" data-rep>${ico('speaker')} Repeat question</button></div>
      <div class="answerbox"><input id="ans" autocomplete="off" placeholder="Type your answer" enterkeyhint="send"><button class="mic" data-mic aria-label="Answer by voice">${ico('mic')}</button></div>
      <p class="heard" id="heard"></p><div id="res"></div></div>
      <div class="flowfoot"><button class="btn ghost" data-idk>I don't know</button><button class="btn" data-sub>Answer</button></div>`;
    setTimeout(() => speak([qPart(q)]), 250);
  }
  function judge(input) {
    const q = qs[i], ok = check(q, input);
    showResult(ok, input);
  }
  function showResult(ok, input) {
    const q = qs[i];
    $('#res', el).innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'} fadein"><b>${ok ? 'Correct' : input ? 'That does not match the official answers' : 'Here is the answer'}</b>Accepted answers: ${esc(answers(q).slice(0, 4).join(' · '))}${NEED[q.n] ? ` (name ${['', 'one', 'two', 'three', 'four', 'five'][NEED[q.n]]})` : ''}
      ${input ? `<div class="row" style="margin-top:10px"><button class="btn ghost" data-ov="${ok ? 0 : 1}" style="min-height:40px;font-size:14px">${ok ? 'Actually, mark it wrong' : 'I said it right, count it'}</button></div>` : ''}</div>`;
    el.dataset.ok = ok ? 1 : 0; el.dataset.input = input || '';
    $('.flowfoot', el).innerHTML = `<button class="btn" data-go2>${ico('next')} Next</button>`;
    speak(ok ? [{ k: 'm/correct', t: 'Correct.' }] : [aPart(q)]);
  }
  function next() {
    const q = qs[i], ok = el.dataset.ok === '1';
    grade(q.n, ok); log.push({ q, ok, said: el.dataset.input }); if (ok) c++; else w++;
    if (c >= pass || w >= fail || ++i >= qs.length) return end();
    show();
  }
  function end() {
    const passed = c >= pass;
    S.interviews.push({ t: Date.now(), c, w, pass: passed }); save(); addXP(15);
    el.innerHTML = `<div class="flowbody"><div class="result"><div class="score">${c}/${c + w}</div><h1>${passed ? 'You passed!' : 'Not this time'}</h1><p class="muted">${passed ? 'The officer would move on to the reading and writing test now.' : `You needed ${pass} correct. The questions you missed are now in your daily review.`}</p></div>
      ${log.map((l) => `<div class="card"><p class="eyebrow" style="color:${l.ok ? 'var(--good)' : 'var(--bad)'}">${l.ok ? 'Correct' : 'Missed'} · Question ${l.q.n}</p><b>${esc(l.q.q)}</b>${l.said ? `<p class="small muted" style="margin:6px 0 0">You said: ${esc(l.said)}</p>` : ''}<p style="margin:4px 0 0">${esc(answers(l.q)[0])}</p></div>`).join('')}</div>
      <div class="flowfoot"><button class="btn ghost" data-x>Done</button><button class="btn" data-again>${ico('repeat')} New interview</button></div>`;
    speak([passed ? { k: 'm/passed', t: 'Congratulations. You passed the civics test.' } : { k: 'm/failed', t: 'Good effort. Keep practicing.' }]);
    if (passed) celebrate('You passed the mock interview!');
  }
  el.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-x')) return exitFlow();
    if (t.hasAttribute('data-rep')) return speak([{ ...qPart(qs[i]), slow: 1 }]);
    if (t.hasAttribute('data-sub')) return judge($('#ans', el).value);
    if (t.hasAttribute('data-idk')) return showResult(false, '');
    if (t.dataset.ov) { el.dataset.ok = t.dataset.ov; t.closest('.row').innerHTML = `<small class="muted">Marked as ${t.dataset.ov === '1' ? 'correct' : 'wrong'}.</small>`; return; }
    if (t.hasAttribute('data-go2')) return next();
    if (t.hasAttribute('data-again')) { closeFlow(); return startInterview(); }
    if (t.hasAttribute('data-mic')) return listen(t, (alts) => {
      const q = qs[i], best = alts.find((a) => check(q, a)) || alts[0];
      $('#ans', el).value = best; $('#heard', el).textContent = 'I heard: “' + best + '”';
      judge(best);
    });
  });
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'ans') judge(e.target.value); });
  show();
}

/* ---------------- Progress ---------------- */
function renderProgress() {
  const L = pool(), m = L.filter((q) => mastered(q.n)).length, learning = L.filter((q) => S.cards[q.n] && !mastered(q.n)).length;
  const today = new Date(), start = addDays(today, -7 * 12 + 1 - today.getDay());
  const cells = Array.from({ length: 7 * 12 + 7 }, (_, k) => addDays(start, k)).filter((d) => d <= addDays(today, 6 - today.getDay()));
  const goal = S.settings.goal;
  const ints = S.interviews.length, passed = S.interviews.filter((x) => x.pass).length;
  const totalXP = Object.values(S.days).reduce((a, b) => a + b, 0);
  view.innerHTML = `<h1 style="font-size:36px;margin:8px 2px 14px">Progress</h1>
  <div class="stats"><div><b>${streak()}</b>day streak</div><div><b>${S.best}</b>best streak</div><div><b>${totalXP}</b>total XP</div></div>
  <div class="card" style="margin-top:14px"><div class="ready"><div><p class="eyebrow">Interview readiness</p><div class="big">${readiness()}%</div></div><div class="small muted" style="text-align:right">${m} mastered<br>${learning} learning<br>${L.length - m - learning} new</div><div class="bar red"><i style="width:${readiness()}%"></i></div></div>
    <p class="note">A question counts as mastered after you get it right on 3 different days. Mock interviews: ${passed} passed of ${ints}.</p></div>
  <div class="card"><p class="eyebrow">Study days, last 12 weeks</p><div class="heat" style="margin-top:10px">${cells.map((d) => { const x = S.days[ymd(d)] || 0; const h = d > today ? 'fut' : x >= goal ? 'h3' : x >= goal / 2 ? 'h2' : x > 0 ? 'h1' : ''; return `<i class="${h} ${ymd(d) === ymd() ? 'now' : ''}" title="${ymd(d)}: ${x} XP"></i>`; }).join('')}</div>
    <p class="note">Dark orange: daily goal reached. Light: some study.</p></div>
  <div class="card"><p class="eyebrow">Mastery by unit</p>${P.units.map((u) => `<div class="urow"><span class="n" style="color:${u.color}">${u.n}</span><div>${esc(u.title)}<div class="bar"><i style="width:${unitPct(u)}%;background:${u.color}"></i></div></div><b style="text-align:right">${unitPct(u)}%</b></div>`).join('')}</div>`;
}

/* ---------------- Settings ---------------- */
function renderSettings() {
  const st = myState(), s = S.settings;
  const names = Object.entries(C.states).sort((a, b) => a[1].name.localeCompare(b[1].name));
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  view.innerHTML = `<div class="row" style="margin:8px 0 14px"><button class="iconbtn" data-go="path" aria-label="Back">${ico('back')}</button><h1 style="font-size:34px">Settings</h1></div>
  <div class="card">
    <div class="set"><label for="st">My state</label><select id="st"><option value="">Choose your state</option>${names.map(([k, v]) => `<option value="${k}" ${k === s.state ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></div>
    ${st && st.reps.length > 1 ? `<div class="set"><label for="rep">My congressional district</label><select id="rep"><option value="">Choose your district</option>${st.reps.map((r) => `<option value="${esc(r[0])}" ${r[0] === s.rep ? 'selected' : ''}>${esc(r[0])}: ${esc(r[1])}</option>`).join('')}</select><small class="muted">Not sure? Enter your ZIP code at <a href="https://www.house.gov/representatives/find-your-representative" target="_blank" rel="noopener">house.gov</a>.</small></div>` : ''}
    ${st ? `<div class="officials"><div><span>Senators (Q23)</span><b>${esc(st.sen.join(', ') || st.senNote || 'None')}</b></div><div><span>Representative (Q29)</span><b>${esc((answers(QN[29]) || ['Choose your district'])[0])}</b></div><div><span>Governor (Q61)</span><b>${esc(st.gov || 'None')}</b></div><div><span>Capital (Q62)</span><b>${esc(st.capital || 'None')}</b></div></div>
    <p class="note">Official lists as of ${esc(C.meta.asOf)}. A new Congress starts January 3, 2027 and some governors change in January. Check <a href="https://www.uscis.gov/citizenship/testupdates" target="_blank" rel="noopener">uscis.gov/citizenship/testupdates</a> before your interview.</p>` : ''}
  </div>
  <h2 class="section-title">Daily goal and reminder</h2>
  <div class="card">
    <div class="set"><span class="lbl">Daily goal</span><div class="seg">${[[15, 'Easy'], [30, 'Steady'], [50, 'Serious'], [80, 'Intense']].map(([g, l]) => `<button data-goal="${g}" aria-pressed="${s.goal === g}">${l}<br><small>${g} XP</small></button>`).join('')}</div><small class="muted">About 1 XP per card studied, 2 per quiz answer. 30 XP is roughly 10 minutes.</small></div>
    <div class="set"><div class="switch"><label for="rem">Remind me to study every day</label><input type="checkbox" id="rem" ${s.remindOn ? 'checked' : ''}></div>
      <label for="rt" class="small muted">Time</label><input type="time" id="rt" value="${esc(s.remindTime)}">
      <small class="muted">${perm === 'granted' ? 'Notifications are on.' : perm === 'denied' ? 'Notifications are blocked for this site in your phone settings.' : perm === 'unsupported' ? 'This browser cannot show notifications. Use the calendar option below.' : 'Turn it on to allow notifications.'} The phone shows the reminder if you have not reached your goal by that time. On iPhone, add the app to your Home Screen first.</small></div>
    <div class="set"><span class="lbl">Most reliable reminder: your calendar</span><small class="muted">Your phone's calendar will alert you every day at that time, even when the app is closed.</small>
      <div class="row" style="flex-wrap:wrap"><button class="btn ghost" data-act="ics">${ico('cal')} Add to my calendar</button><a class="btn ghost" id="gcal" target="_blank" rel="noopener">${ico('cal')} Google Calendar</a></div></div>
  </div>
  <h2 class="section-title">Test options</h2>
  <div class="card">
    <div class="set"><div class="switch"><label for="m65">65/20 special consideration</label><input type="checkbox" id="m65" ${s.mode6520 ? 'checked' : ''}></div><small class="muted">For people 65 or older with a green card for 20+ years: study only the 20 ★ questions; the officer asks 10 and you need 6.</small></div>
    <div class="set"><span class="lbl">Voice speed</span><div class="seg">${[[0.8, 'Slow'], [0.95, 'Normal'], [1.1, 'Fast']].map(([r, l]) => `<button data-rate="${r}" aria-pressed="${s.rate === r}">${l}</button>`).join('')}</div>
    ${voices.length > 1 ? `<label for="vc" class="small muted">Backup voice (only for your state's officials and if a recording can't play)</label><select id="vc"><option value="">Automatic</option>${voices.map((v) => `<option ${v.name === s.voice ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>` : ''}
    <button class="speak" data-act="testvoice" style="margin-top:6px">${ico('speaker')} Test voice</button></div>
    <div class="set"><span class="lbl">Which test do I take?</span><small class="muted">If you filed your N-400 on or after October 20, 2025, you take this 2025 test (128 questions, 12 of 20 to pass). If you filed before that date, you take the 2008 test (100 questions, 6 of 10). Your interview notice and <a href="https://www.uscis.gov/citizenship/find-study-materials-and-resources/study-for-the-test" target="_blank" rel="noopener">uscis.gov</a> confirm it.</small></div>
  </div>
  <h2 class="section-title">Your data</h2>
  <div class="card">
    <p class="small muted" style="margin-top:0">Progress is saved only on this phone. Copy a backup code to move it to another phone.</p>
    <div class="row" style="flex-wrap:wrap"><button class="btn ghost" data-act="backup">Copy backup</button><button class="btn ghost" data-act="restore">Restore</button><button class="btn ghost" data-act="reset" style="color:var(--bad)">Reset</button></div>
    <textarea id="bk" class="field" style="height:90px;padding:10px;margin-top:10px;font-size:13px" hidden></textarea>
    <p class="note">Questions: USCIS M-1778 (09/25), public domain. Officials: CC0 dataset by ByKite (github.com/ByKite/uscis-civics-test-dataset). Pictures: Wikimedia Commons, credited on each picture. This app is a study aid, not a government site.</p>
  </div>`;
  updateGcal();
}
function updateGcal() {
  const a = $('#gcal'); if (!a) return;
  const [h, m] = S.settings.remindTime.split(':'), d = new Date(); d.setHours(+h, +m, 0, 0);
  const f = (x) => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
  a.href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: 'Study for my citizenship test 🇺🇸', details: 'Open Liberty Path: ' + location.href.split('#')[0], dates: f(d) + '/' + f(new Date(d.getTime() + 15 * 60e3)), recur: 'RRULE:FREQ=DAILY' });
}
function downloadICS() {
  const [h, m] = S.settings.remindTime.split(':'), d = new Date(); d.setHours(+h, +m, 0, 0);
  const f = (x) => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
  const url = location.href.split('#')[0];
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Liberty Path//EN', 'BEGIN:VEVENT', 'UID:liberty-path-daily@study', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(d), 'DTEND:' + f(new Date(d.getTime() + 15 * 60e3)), 'RRULE:FREQ=DAILY', 'SUMMARY:Study for my citizenship test', 'DESCRIPTION:Keep your streak! Open Liberty Path: ' + url, 'URL:' + url, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Time to study for your citizenship test', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'liberty-path-daily-reminder.ics'; document.body.appendChild(a); a.click(); a.remove();
  toast('Open the downloaded file to add the daily reminder.');
}

/* ---------------- Reminders ---------------- */
async function enableNotifications() {
  if (!('Notification' in window)) { toast('Notifications are not available here. Use the calendar reminder.'); return false; }
  let p = Notification.permission;
  if (p === 'default') p = await Notification.requestPermission();
  if (p !== 'granted') { toast('Notifications were not allowed. The calendar reminder still works.'); return false; }
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (reg && 'periodicSync' in reg) await reg.periodicSync.register('lp-remind', { minInterval: 3 * 3600e3 }).catch(() => {});
  } catch {}
  return true;
}
async function checkReminder() {
  const s = S.settings; if (!s.remindOn || !('Notification' in window) || Notification.permission !== 'granted') return;
  const [h, m] = s.remindTime.split(':'), t = new Date(); t.setHours(+h, +m, 0, 0);
  if (Date.now() < t.getTime() || xpToday() >= s.goal || s.notifiedDay === ymd()) return;
  s.notifiedDay = ymd(); save();
  const body = streak() ? `Keep your ${streak()} day streak going. ${s.goal - xpToday()} XP to go.` : 'A few minutes today brings you closer to your oath.';
  try { const reg = await navigator.serviceWorker?.ready; if (reg) return reg.showNotification('Time to study 🇺🇸', { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'lp-daily' }); } catch {}
  try { new Notification('Time to study 🇺🇸', { body }); } catch {}
}

/* ---------------- Events ---------------- */
document.addEventListener('click', async (e) => {
  if (flowEl && flowEl.contains(e.target)) return;
  const t = e.target.closest('[data-go],[data-act],[data-goal],[data-rate],[data-say]'); if (!t) return;
  if (t.dataset.go) return go(t.dataset.go);
  if (t.dataset.say) return sayQ(+t.dataset.say);
  if (t.dataset.goal) { S.settings.goal = +t.dataset.goal; save(); return renderSettings(); }
  if (t.dataset.rate) { S.settings.rate = +t.dataset.rate; save(); renderSettings(); return speak([{ k: 'm/test2', t: 'What is the supreme law of the land? The Constitution.' }]); }
  const u = P.units.find((x) => x.id === t.dataset.u);
  switch (t.dataset.act) {
    case 'continue': { const n = nextUnit(); return S.stories[n.id] ? go('unit-' + n.id) : playStory(n); }
    case 'review': return startReview(due().sort((a, b) => card(a.n).due - card(b.n).due));
    case 'story': return playStory(u);
    case 'learn': return startLearn(u, +(t.dataset.i || 0));
    case 'quiz': case 'uquiz': return startQuiz(unitQs(u), { title: u.title, color: u.color });
    case 'listen': return startListen(unitQs(u), u.title);
    case 'listenall': return startListen(pool(), 'All questions');
    case 'quick': return startQuiz(pool(), { title: 'Quick quiz' });
    case 'weak': { const w = pool().filter((q) => card(q.n).w > 0).sort((a, b) => (card(b.n).w - card(b.n).r) - (card(a.n).w - card(a.n).r)); return w.length ? startReview(w, 'Weak spots') : toast('No weak spots yet. Take a quiz first.'); }
    case 'starred': return startReview(Q.filter((q) => q.s), 'The 20 starred questions');
    case 'all': return startReview(pool(), 'All flashcards');
    case 'rw': return startRW();
    case 'interview': return startInterview();
    case 'ics': return downloadICS();
    case 'testvoice': return speak([{ k: 'm/test', t: 'Who wrote the Declaration of Independence? Thomas Jefferson.' }]);
    case 'backup': { const b = $('#bk'); b.hidden = false; b.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); b.select(); try { await navigator.clipboard.writeText(b.value); toast('Backup code copied.'); } catch { toast('Select and copy the code below.'); } return; }
    case 'restore': { const b = $('#bk'); if (b.hidden || !b.value.trim()) { b.hidden = false; b.value = ''; b.placeholder = 'Paste your backup code here, then tap Restore again'; b.focus(); return; } try { const d = JSON.parse(decodeURIComponent(escape(atob(b.value.trim())))); if (!d.cards) throw 0; S = Object.assign(fresh(), d); S.settings = Object.assign(fresh().settings, d.settings); save(); toast('Progress restored.'); renderSettings(); } catch { toast('That code did not work.'); } return; }
    case 'reset': { if (t.dataset.sure) { S = fresh(); save(); toast('Progress reset.'); return go('path'); } t.dataset.sure = 1; t.textContent = 'Tap again to erase everything'; return; }
  }
});
document.addEventListener('change', async (e) => {
  const id = e.target.id;
  if (id === 'st') { S.settings.state = e.target.value; S.settings.rep = ''; save(); renderSettings(); }
  if (id === 'rep') { S.settings.rep = e.target.value; save(); renderSettings(); }
  if (id === 'm65') { S.settings.mode6520 = e.target.checked; save(); }
  if (id === 'vc') { S.settings.voice = e.target.value; save(); say('Who is the father of our country? George Washington.'); }
  if (id === 'rt') { S.settings.remindTime = e.target.value || '19:00'; S.settings.notifiedDay = ''; save(); updateGcal(); }
  if (id === 'rem') { if (e.target.checked) { const ok = await enableNotifications(); S.settings.remindOn = ok; e.target.checked = ok; } else S.settings.remindOn = false; save(); renderSettings(); }
});
document.addEventListener('keydown', (e) => {
  if (!flowEl) return;
  if (e.key === 'Escape') exitFlow();
  if (flowEl.classList.contains('story')) { if (e.key === 'ArrowRight') $('[data-next]', flowEl)?.click(); if (e.key === 'ArrowLeft') $('[data-prev]', flowEl)?.click(); }
});
addEventListener('hashchange', route);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkReminder(); if (!flowEl) renderTop(); } else hush(); });

/* ---------------- Boot ---------------- */
$('#brand').innerHTML = LOGO + '<span>Liberty Path</span>';
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
mirror();
window.__lp = { check: (n, s) => check(QN[n], s) };
route();
checkReminder();
setInterval(checkReminder, 60e3);
})();
