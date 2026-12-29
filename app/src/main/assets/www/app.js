'use strict';
{
const $ = (s, e = document) => e.querySelector(s), app = $('#app'), W = 390;
let H = 844, k = 1;
const COL = ['teal', 'orange', 'yellow', 'violet', 'green', 'stone'], COLN = { teal: 'kék', orange: 'narancs', yellow: 'sárga', violet: 'lila', green: 'zöld', stone: 'szürke', gold: 'arany' };
const BELTS = [['Fehér', 'feher', 0], ['Sárga', 'sarga', 9], ['Narancs', 'narancs', 21], ['Zöld', 'zold', 39], ['Kék', 'kek', 60], ['Barna', 'barna', 100], ['Fekete', 'fekete', 150]];
const LIMITS = [10, 15, 20, 30, 45, 0], MAXES = [5, 10, 20, 30, 50, 100];
const AREAS = [['iras', 'Írás', 'Titkos tekercs'], ['matek', 'Matek', 'Kockabánya'], ['logika', 'Logika', 'Nindzsa-ösvény']];
const REAL = ['Építs tornyot 10 kockából, két színnel!', 'Építs hidat, ami alatt átfér egy kisautó!', 'Építs falat: egy piros, egy kék, egy piros, egy kék kocka…', 'Építs házat, amin van ajtó és ablak!', 'Építs egy számot kockákból: legyen 7!', 'Építs lépcsőt: 1, 2, 3, 4 kocka magasra!', 'Építs egy állatot! Találja ki apa vagy anya, mi az!', 'Építs garázst a kedvenc járművednek!', 'Építs két egyforma tornyot, mindkettő 5 kockából legyen!', 'Építs egy betűt kockákból, amit már ismersz!', 'Építs nindzsaházat titkos bejárattal!', 'Építs labirintust, amin végig tudsz tolni egy golyót!'];

// ---------- mentés ----------
const KEY = 'nindzsasziget';
const fresh = () => ({ v: 3, name: '', set: 'a i í m l o ó e t z n s k á'.split(' '), max: 10, limit: 0, sound: true, voice: true, days: {}, missions: 0, belt: 0, inv: { teal: 4, orange: 4, yellow: 4, violet: 2, green: 2, stone: 4, gold: 0 }, builds: {}, stats: {}, pending: [], real: 0, level: 0, island: 0, figs: {}, figDone: {}, el: 16, apples: 2, drg: { name: 'Dragon', xp: 0, seen: 0 }, decor: {}, skin: '', skins: [''] });
let S = fresh();
try { const t = localStorage.getItem(KEY); if (t) { S = Object.assign(S, JSON.parse(t)); if (S.v < 2) S.limit = 0; if (S.v < 3) { S.v = 3; S.builds = { 0: S.build || {} }; delete S.build; S.drg.xp = S.missions * 5; S.el = 16 + Math.min(40, S.missions * 4); } } } catch (e) { /* nincs tárhely: csak erre a játékra emlékszik */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ugyanaz */ } };
const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const B = () => S.builds[S.island] || (S.builds[S.island] = {});
const today = () => { const q = dayKey(); return S.days[q] || (S.days[q] = { sec: 0, extra: 0, done: {} }); };

// ---------- segédek ----------
const rnd = n => Math.floor(Math.random() * n), pickOne = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const img = (n, w, h, st = '', cls = '') => `<img src="img/${n}.webp" alt="" width="${w}" height="${h}" class="${cls}" style="${st}">`;
const cube = (c, s, st = '') => img('c_' + c, s, s, st);
const ninja = (w, st = '', cls = '') => img('n_' + BELTS[S.belt][1] + (S.skin ? '_' + S.skin : ''), w, Math.round(w * 352 / 300), st, cls);
const NAME = () => S.name || 'Nindzsa';
let timers = [];
const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };

// ---------- hang ----------
let ac;
function tone(list, type = 'triangle') {
  if (!S.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    list.forEach(([f, t, d]) => { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.16, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d + 0.03); });
  } catch (e) { /* hang nélkül is megy */ }
}
const snd = { ok: () => tone([[660, 0, .16], [880, .1, .25]]), no: () => tone([[240, 0, .2], [200, .12, .22]], 'sine'), tap: () => tone([[520, 0, .07]]), win: () => tone([[523, 0, .16], [659, .12, .16], [784, .24, .16], [1047, .36, .4]]) };
let lastSay = '';
function speak(t, force) {
  lastSay = t; if (!S.voice && !force) return;
  try {
    if (window.Android && window.Android.speak) return void window.Android.speak(t);
    const sy = window.speechSynthesis; if (!sy) return; sy.cancel();
    const u = new SpeechSynthesisUtterance(t); u.lang = 'hu-HU'; u.rate = .9; const v = sy.getVoices().find(x => /^hu/i.test(x.lang)); if (v) u.voice = v; sy.speak(u);
  } catch (e) { /* felolvasás nélkül is játszható */ }
}

// ---------- váz ----------
let back = null, playing = false, inMission = false;
const IC = {
  back: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3l-8 8 8 8"/></svg>',
  spk: '<svg aria-hidden="true" width="24" height="22" viewBox="0 0 26 24"><path d="M2 8h5l7-6v20l-7-6H2z" fill="currentColor"/><path d="M18 7a7 7 0 0 1 0 10M21 3a12 12 0 0 1 0 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  lock: '<svg aria-hidden="true" width="21" height="23" viewBox="0 0 22 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><rect x="2" y="10" width="18" height="12" rx="3"/><path d="M6 10V7a5 5 0 0 1 10 0v3"/></svg>',
  check: '<svg aria-hidden="true" width="26" height="22" viewBox="0 0 30 26" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14l8 8L26 4"/></svg>',
  play: '<svg aria-hidden="true" width="18" height="20" viewBox="0 0 20 22"><path d="M2 2l16 9-16 9z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>'
};
function screen(html, o = {}) {
  timers.forEach(clearTimeout); timers = [];
  app.innerHTML = html; app.style.background = o.bg || '#1fb0cc'; back = o.back || null; playing = o.child !== false; inMission = !!o.mission;
  app.querySelectorAll('.bg').forEach(e => { const m = e.cloneNode(), h = +e.getAttribute('height'); m.style.top = h - 1 + 'px'; m.style.transform = 'scaleY(-1)'; e.after(m); });
  const b = $('#bk'); if (b) b.onclick = () => { snd.tap(); goBack(); };
  const s = $('#spk'); if (s) s.onclick = () => speak(lastSay, true);
}
function goBack() { if (!back) return false; const f = back; f(); return true; }
window.onBack = () => goBack();
const top = (t, o = {}) => `<header class="top" style="color:${o.ink || '#fff'}"><button class="chip" id="bk" aria-label="Vissza" style="color:#171a45">${IC.back}</button><div><h1>${t}</h1>${o.pips || ''}</div>${o.right || (o.mute ? '<span style="width:50px"></span>' : `<button class="chip" id="spk" aria-label="Felolvasás" style="color:#171a45">${IC.spk}</button>`)}</header>`;
const gold = id => `<button class="chip" id="${id}" aria-label="Aranykockák: ${S.inv.gold}" style="padding:0 14px 0 9px;color:#171a45">${cube('gold', 34)}${S.inv.gold}</button>`;
const on = (sel, f) => app.querySelectorAll(sel).forEach(e => { e.onclick = ev => { snd.tap(); f(e, ev); }; });
const bad = e => { snd.no(); e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); };

// ---------- idő ----------
const left = () => S.limit ? S.limit * 60 + today().extra * 60 - today().sec : Infinity;
setInterval(() => {
  if (!playing || document.hidden) return;
  today().sec++; if (today().sec % 5 === 0) save();
  if (left() <= 0 && !inMission) sleep();
}, 1000);
function sleep() {
  screen(`${img('home', 390, 620, '', 'bg')}<div class="abs" style="inset:0;background:linear-gradient(rgba(10,14,60,.72),rgba(10,14,60,.93) 70%)"></div>
  <svg class="abs" aria-hidden="true" style="left:255px;top:70px" width="80" height="80" viewBox="0 0 80 80"><path d="M52 8a34 34 0 1 0 20 50A30 30 0 0 1 52 8z" fill="#ffe08a"/></svg>
  <div class="abs" style="left:26px;right:26px;top:330px;text-align:center;color:#fff"><h1 style="font-size:40px;font-weight:800;line-height:1.1;margin:0">A sziget alszik</h1><p style="font-size:21px;font-weight:600;margin-top:10px;line-height:1.3">Ma nagyon ügyes voltál, ${esc(NAME())}! Holnap folytatjuk.</p></div>
  <div class="abs" style="left:20px;right:20px;bottom:28px"><button class="btn i" id="p">${IC.lock} Szülőknek</button></div>`, { child: false, bg: '#0d1140' });
  speak('A sziget alszik. Holnap folytatjuk!'); on('#p', () => gate(sleep));
}

// ---------- kezdés ----------
function hello() {
  screen(`${img('table', 390, 560, '', 'bg')}<form class="panel" id="f"><h2 style="font-size:29px">Szia, kis nindzsa!</h2><label for="nm" style="font-size:18px;font-weight:600">Hogy hívnak?</label><input id="nm" maxlength="14" autocomplete="off" placeholder="Írd ide a neved"><button class="btn">Kezdjük! ${IC.play}</button></form>`, { child: false, bg: '#c9742f' });
  $('#f').onsubmit = e => { e.preventDefault(); const n = $('#nm').value.trim(); if (!n) return bad($('#nm')); S.name = n; save(); snd.win(); home(); };
}

// ---------- sziget ----------
const nextMission = () => { const a = AREAS.find(x => !today().done[x[0]]); mission((a || pickOne(AREAS))[0]); };
function home() {
  if (left() <= 0) return sleep();
  if (AREAS.every(a => today().done[a[0]])) { today().done = {}; today().round = (today().round || 1) + 1; }
  const d = today().done, n = AREAS.filter(a => d[a[0]]).length, next = AREAS.find(a => !d[a[0]]);
  const over = { iras: '<span style="color:#171a45;font-size:42px;font-weight:700">a</span>', matek: '<span style="color:#fff;font-size:30px;font-weight:800">1 + 2</span>', logika: '' };
  const pic = { iras: ['scroll', '50% 30%'], matek: ['cave0', '50% 40%'], logika: ['board', '80% 45%'] };
  const th = AREAS.map(a => `<button data-a="${a[0]}" style="display:flex;flex-direction:column;align-items:center;gap:5px"><span style="position:relative;display:block;width:100%;height:64px;border-radius:20px;overflow:hidden;box-shadow:${next === a ? '0 0 0 4px #ffc22e,' : ''}0 10px 18px -10px rgba(12,18,64,.5)">${img(pic[a[0]][0], 110, 64, `width:100%;height:64px;object-fit:cover;object-position:${pic[a[0]][1]}`)}<span class="abs" style="inset:0;display:grid;place-items:center;line-height:1">${over[a[0]]}</span>${d[a[0]] ? `<span class="abs" style="right:6px;top:6px;width:28px;height:28px;border-radius:14px;background:#1b7f3d;color:#fff;display:grid;place-items:center">${IC.check.replace('width="26" height="22"', 'width="16" height="14"')}</span>` : ''}</span><span style="font-size:17px;font-weight:700;line-height:1.2">${a[1]}${d[a[0]] ? ' kész' : ''}</span></button>`).join('');
  screen(`${img(SEA(), 390, 844, 'height:844px', 'bg')}${img('home' + ISL[S.island][1], 390, 620, `top:${Math.max(-46, Math.min(0, (H - 850) * .6))}px`, 'hm abs')}
  <header class="top"><button class="chip" id="be" aria-label="${esc(NAME())} övei" style="padding:0 17px 0 7px"><span style="width:38px;height:38px;border-radius:13px;background:#cfe9ff;overflow:hidden;display:block">${ninja(48, 'margin:1px 0 0 -6px;max-width:none')}</span><h1 style="font-size:21px">${esc(NAME())}</h1></button><div style="display:flex;gap:9px">${gold('gd')}<button class="chip dark" id="p" aria-label="Szülői oldal">${IC.lock}</button></div></header>
  <button class="lab ${next && next[0] === 'matek' ? 'now' : ''}" data-a="matek" style="left:195px;top:92px">Kockabánya</button><button class="lab ${next && next[0] === 'iras' ? 'now' : ''}" data-a="iras" style="left:86px;top:176px">Titkos tekercs</button><button class="lab ${next && next[0] === 'logika' ? 'now' : ''}" data-a="logika" style="left:304px;top:206px">Nindzsa-ösvény</button>
  <section class="panel" style="gap:11px;padding-top:14px;padding-bottom:24px"><nav class="dock">${[['world', 'dk_world', 'Szigetek'], ['dragon', 'dr' + stage(), S.drg.name], ['figures', 'f_dino', 'Figurák'], ['builder', 'c_orange', 'Építő'], ['shop', 'd_fa', 'Díszbolt']].map(x => `<button data-go="${x[0]}"><i><img src="img/${x[1]}.webp" alt=""></i>${esc(x[2])}</button>`).join('')}</nav><div class="row"><h2 style="font-size:21px">Küldetések</h2><span style="font-size:17px;font-weight:700">${(today().round || 1) > 1 ? today().round + '. kör, ' : ''}${n} / 3 kész</span></div><div class="g3">${th}</div><button class="btn" id="go" style="height:58px">Indulás ${IC.play}</button></section>`);
  on('[data-a]', e => mission(e.dataset.a)); on('#go', nextMission); on('[data-go]', e => ({ world, dragon, figures, builder, shop })[e.dataset.go]()); on('#be', belts); on('#gd', builder); on('#p', () => gate(home));
  speak('A következő küldetés: ' + next[2] + '. Indulás!');
}

// ---------- feladatválasztás ----------
const st = key => S.stats[key] || (S.stats[key] = { n: 0, ok: 0, bad: 0, s: 0, t: 0 });
function weight(key) {
  const q = S.stats[key]; if (!q || !q.n) return 1;
  let w = q.s === 0 ? 5 : q.s === 1 ? 1.2 : q.s === 2 ? .4 : .12;
  if (q.s && Date.now() - q.t < 2e7) w *= .15;
  return w;
}
function choose(pool, n) {
  const a = pool.map(x => [Math.pow(Math.random(), 1 / (weight(x.key) * (x.w || 1))), x]);
  return a.sort((p, q) => q[0] - p[0]).slice(0, n).map(x => x[1]);
}
const record = (key, ok) => { const q = st(key); q.n++; q.t = Date.now(); if (ok) { q.ok++; q.s++; } else { q.bad++; q.s = 0; } S.drg.xp++; save(); };
function mathPool() {
  const p = [], m = S.max;
  for (let a = 0; a <= m; a++) for (let b = 0; a + b <= m; b++) {
    const w = a && b ? 1 : .15, c = a + b;
    p.push({ kind: 'math', key: `+${a},${b}`, t: 'add', a, b, ans: c, w }, { kind: 'math', key: `-${c},${b}`, t: 'sub', a: c, b, ans: a, w }, { kind: 'math', key: `?${a},${c}`, t: 'gap', a, b: c, ans: b, w });
  }
  const m3 = Math.min(m, 20); for (let a = 1; a < m3; a++) for (let b = 1; a + b < m3; b++) for (let c = 1; a + b + c <= m3; c++) p.push({ kind: 'math', key: `=${a},${b},${c}`, t: 'tri', a, b, c, ans: a + b + c, w: .5 });
  return p;
}
const near = (ans, max) => { const s = new Set([ans]); for (let i = 1; s.size < 3; i++) shuffle([ans - i, ans + i]).forEach(x => { if (s.size < 3 && x >= 0 && x <= max) s.add(x); }); return [...s].sort((a, b) => a - b); };
function seqPool() {
  const p = [], c = COL.slice(0, 5);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (i !== j) [[0, 1, 0, 1, 0], [0, 0, 1, 0, 0], [0, 1, 1, 0, 1]].forEach((q, x) => { const y = [c[i], c[j]]; p.push({ kind: 'seq', key: `s${x}${i}${j}`, w: .4, items: q.slice(0, 5).map(z => 'c:' + y[z]), ans: 'c:' + y[[1, 1, 1][x]], opts: shuffle([...new Set([c[i], c[j], c[(j + 1) % 5], c[(i + 2) % 5]])]).slice(0, 4) }); });
  p.forEach(x => { const o = x.opts.map(z => 'c:' + z); if (!o.slice(0, 3).includes(x.ans)) o[0] = x.ans; x.opts = [...new Set(o.slice(0, 3))]; });
  [1, 2, 3, 5, 10, -1, -2].forEach(d => { for (let a = 0; a <= S.max; a++) { const e = a + 4 * d; if (e < 0 || e > S.max || (Math.abs(d) >= 5 && a % 5)) continue; p.push({ kind: 'seq', key: `n${d},${a}`, w: 1.5, items: [0, 1, 2, 3].map(i => 'n:' + (a + i * d)), ans: 'n:' + e, opts: near(e, S.max).map(z => 'n:' + z) }); } });
  return p;
}
function oddPool() {
  const p = [], c = COL.slice(0, 5), L = S.set.filter(x => x.length === 1);
  c.forEach((a, i) => c.forEach((b, j) => { if (i !== j) p.push({ kind: 'odd', key: `oc${i}${j}`, same: 'c:' + a, odd: 'c:' + b }); }));
  c.forEach((a, i) => p.push({ kind: 'odd', key: 'ob' + i, same: 'c:' + a, odd: 'k:' + a }, { kind: 'odd', key: 'os' + i, same: 'k:' + a, odd: 'c:' + a }));
  if (L.length > 3) for (let i = 0; i < 12; i++) p.push({ kind: 'odd', key: 'ol' + i, letters: shuffle(L).slice(0, 3), odd: 'n:' + rnd(Math.min(S.max, 10) + 1) }, { kind: 'odd', key: 'on' + i, letters: shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), odd: 'l:' + pickOne(L.filter(x => x !== 'o' && x !== 'l')) });
  return p;
}
function tasks(area) {
  if (area === 'matek') {
    const p = mathPool(), t = q => p.filter(x => x.t === q), more = shuffle([() => choose(cmpPool(), 1), () => choose(nbPool(), 1), () => choose(t('gap'), 1), ...(S.max >= 10 ? [() => choose(t('tri'), 1)] : [])]);
    return shuffle([...choose(t('add'), 1), ...choose(t('sub'), 1), ...choose(shuffle(p.filter(x => x.t !== 'tri')), 1), ...more[0](), ...more[1]()]);
  }
  if (area === 'logika') return shuffle([{ kind: 'path' }, ...choose(seqPool(), 1), ...pickOne([() => choose(oddPool(), 1), () => [{ kind: 'path' }]])(), { kind: 'sudoku', key: '#sudoku' }, pickOne([{ kind: 'memo', key: '#memo' }, { kind: 'memo', key: '#memo', words: 1 }, { kind: 'memo', key: '#memo', letters: 1 }])]);
  const lp = []; S.set.forEach(l => { lp.push({ kind: 'trace', key: 'l' + l, l, up: false, w: 1.6 }); lp.push({ kind: 'trace', key: 'u' + l, l, up: true, w: st('l' + l).n ? 1 : .2 }); });
  const mx = 5 + S.island, wp = wordsFor(S.set).filter(w => splitWord(w).length <= mx), tr = choose(lp, 5), rp = readPool(), out = [tr[0]];
  if (rp.length) out.push(...choose(rp, 1)); if (wp.length) out.push(...choose(wp.map(w => rnd(2) ? { kind: 'build', key: 'w' + w, word: w } : { kind: 'miss', key: 'm' + w, word: w }), 1));
  const dp = dictPool(); if (dp.length) out.push(...choose(dp, 1)); if (rp.length > 3 && rnd(2)) out.push(choose(rp.filter(x => !out.some(y => y.word === x.word)), 1)[0]);
  for (let i = 1; out.length < 5; i++) out.push(tr[i % tr.length]); return out.filter(Boolean).slice(0, 5);
}

// ---------- küldetés ----------
let M = null;
function mission(area) {
  if (left() <= 0) return sleep();
  const list = tasks(area);
  if (!list.length) return note('Előbb a „Mit tanultunk?” oldalon kapcsoljatok be betűket!');
  M = { area, title: AREAS.find(a => a[0] === area)[2], list, i: 0 }; run();
}
function run() {
  const t = M.list[M.i]; if (!t) return finish();
  ({ trace, build: buildWord, miss, math, path: pathGame, seq, odd, read, pick, dict, cmp, nb, sudoku, memo })[t.kind](t, ok => {
    if (t.key) record(t.key, ok); else record('path', ok);
    M.i++; run();
  });
}
const pips = () => M.exam ? '' : '<div class="pips">' + M.list.map((_, i) => `<i class="${i < M.i ? 'ok' : i === M.i ? 'now' : ''}"></i>`).join('') + '</div>';
const quit = () => { M = null; home(); };
const mopt = bg => ({ bg, back: quit, mission: true });
const PRAISE = ['Ügyes!', 'Szuper!', 'Ez az!', 'Nagyszerű!', 'Bravó!'];
function praise(cb, ms = 1100) { snd.ok(); speak(pickOne(PRAISE)); later(cb, ms); }
function note(t) { screen(`${img('table', 390, 560, '', 'bg')}<section class="panel"><h2>${esc(t)}</h2><button class="btn" id="o">Rendben</button></section>`, { back: home, bg: '#c9742f' }); on('#o', home); speak(t); }

// ----- betűrajzolás -----
const scrollBg = () => img('scroll', 390, 844, 'height:844px', 'bg');
function trace(t, done) {
  const L = t.up ? t.l[0].toUpperCase() + t.l.slice(1) : t.l, ws = wordsFor(S.set), w = ws.find(x => x === 'alma' && t.l === 'a') || pickOne(ws.filter(x => splitWord(x)[0] === t.l)) || pickOne(ws.filter(x => splitWord(x).includes(t.l)));
  const strokes = letterStrokes(t.l, t.up);
  screen(scrollBg() + top(M.title, { pips: pips() }) + `<div class="abs" style="left:52px;top:180px;font-size:27px;font-weight:800;line-height:1.1">${t.up ? 'nagy ' : ''}${L}${w ? `<div style="font-size:21px;font-weight:600">${w}</div>` : ''}</div>${w === 'alma' ? img('apple', 72, 72, 'position:absolute;left:268px;top:172px') : ''}
  <svg id="sv" role="img" aria-label="${L} betű rajzolása" width="314" height="312" style="position:absolute;left:38px;top:240px;touch-action:none"></svg>
  ${ninja(104, 'position:absolute;left:8px;top:612px')}<div class="say" id="sy" style="left:122px;right:20px;top:636px">Húzd végig a dobócsillagot!</div>
  <div class="abs" style="left:20px;right:20px;bottom:24px"><button class="btn w" id="re">Újra</button></div>`, mopt('#5c2413'));
  speak(`Rajzold le: ${t.up ? 'nagy ' : ''}${t.l}${w ? '. Mint: ' + w : ''}.`);
  const sv = $('#sv'), NS = 'http://www.w3.org/2000/svg';
  sv.innerHTML = `<g id="m">${strokes.map(s => `<path d="${s.d}" transform="translate(${s.dx} 0)"/>`).join('')}</g>`;
  const bb = $('#m').getBBox(), x0 = bb.x - 26, x1 = bb.x + bb.width + 26, y0 = Math.min(bb.y, 78) - 24, y1 = Math.max(bb.y + bb.height, 200) + 24;
  const sc = Math.min(314 / (x1 - x0), 312 / (y1 - y0), 1.45), vw = 314 / sc, vh = 312 / sc, vx = (x0 + x1) / 2 - vw / 2, vy = (y0 + y1) / 2 - vh / 2;
  sv.setAttribute('viewBox', `${vx} ${vy} ${vw} ${vh}`);
  const line = (y, d) => `<path d="M${vx + 4} ${y}H${vx + vw - 4}" stroke="#2b9fc0" stroke-width="${2.6 / sc}" ${d ? `stroke-dasharray="${8 / sc} ${8 / sc}"` : ''}/>`;
  const wd = 27;
  sv.innerHTML = (t.up || bb.y < 60 ? line(0, 1) : '') + line(100) + line(200) + `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${strokes.map((s, i) => `<g transform="translate(${s.dx} 0)"><path class="p0" d="${s.d}" stroke="#e3cd9d" stroke-width="${wd}"/><path d="${s.d}" stroke="#fffaf0" stroke-width="2.6" stroke-dasharray="1 10"/><path id="a${i}" stroke="#c93c05" stroke-width="${wd}"/><path id="b${i}" stroke="#ff7a22" stroke-width="${wd - 5}"/><path id="c${i}" stroke="#ffd34d" stroke-width="5.5"/></g>`).join('')}</g><g id="tip"><path d="M0-24l6 18 18 6-18 6-6 18-6-18-18-6 18-6z" fill="#dfe6f2" stroke="#171a45" stroke-width="2.6" stroke-linejoin="round"/><path d="M0-24l6 18L0 0zM24 0L6 6 0 0zM0 24l-6-18 6-6zM-24 0l18-6 6 6z" fill="#fff"/><circle r="3.4" fill="#171a45"/></g>`;
  const pts = [...sv.querySelectorAll('.p0')].map((p, i) => { const n = p.getTotalLength(), a = []; for (let q = 0; q <= n; q += 4) { const z = p.getPointAtLength(q); a.push([z.x + strokes[i].dx, z.y]); } const z = p.getPointAtLength(n); a.push([z.x + strokes[i].dx, z.y]); return a; });
  let s = 0, i = 0, offs = 0, offNow = false, over = false, lastP = null, tol = Math.max(25, 27 / sc);
  const draw = () => {
    if (s < pts.length) {
      const a = pts[s], dx = strokes[s].dx, d = 'M' + a.slice(0, i + 1).map(p => (p[0] - dx).toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
      if (i > 0) ['a', 'b', 'c'].forEach(c => $('#' + c + s).setAttribute('d', d));
      $('#tip').setAttribute('transform', `translate(${a[i]})`);
    }
  };
  const next = () => {
    s++; i = 0; lastP = null;
    if (s < pts.length) { snd.tap(); $('#sy').textContent = 'Jöhet a következő vonal!'; return draw(); }
    over = true; $('#tip').remove(); $('#sy').textContent = 'Gyönyörű lett!'; sv.classList.add('pop'); praise(() => done(offs < 3), 1300);
  };
  const step = (x, y) => {
    if (over) return; const a = pts[s]; let b = -1;
    for (let q = i; q <= Math.min(a.length - 1, i + 11); q++) if (Math.hypot(a[q][0] - x, a[q][1] - y) < tol) b = q;
    if (b > i) { i = b; offNow = false; draw(); } else if (Math.hypot(a[i][0] - x, a[i][1] - y) > tol * 2.4) { if (!offNow && i > 0) { offs++; offNow = true; $('#sy').textContent = 'Menj vissza a dobócsillaghoz!'; } }
    if (i >= a.length - 2 || (a.length < 5 && b >= 0)) { i = a.length - 1; draw(); next(); }
  };
  const mv = e => {
    if (over || (e.type === 'pointermove' && !lastP)) return; e.preventDefault();
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(sv.getScreenCTM().inverse()), f = lastP || [p.x, p.y], n = Math.max(1, Math.ceil(Math.hypot(p.x - f[0], p.y - f[1]) / 8)), s0 = s;
    lastP = [p.x, p.y]; for (let q = 1; q <= n && s === s0 && !over; q++) step(f[0] + (p.x - f[0]) * q / n, f[1] + (p.y - f[1]) * q / n);
  };
  sv.onpointerdown = e => { try { sv.setPointerCapture(e.pointerId); } catch (x) { /* nem baj */ } offNow = false; lastP = null; mv(e); };
  sv.onpointermove = mv; sv.onpointerup = sv.onpointercancel = () => { lastP = null; offNow = false; };
  on('#re', () => { if (!over) trace(t, done); }); draw();
}

// ----- szókirakás -----
function buildWord(t, done) {
  const L = splitWord(t.word), copy = st(t.key).s < 1, extra = shuffle(S.set.filter(x => !L.includes(x))).slice(0, L.length > 5 ? 1 : 2), tiles = shuffle([...L, ...extra]);
  screen(scrollBg() + top(M.title, { pips: pips() }) + `<div class="abs" style="left:46px;right:46px;top:186px;text-align:center"><h2 style="font-size:25px">Rakd ki a szót!</h2><div id="cp" style="font-size:46px;font-weight:800;line-height:1.2;margin-top:26px;visibility:${copy ? 'visible' : 'hidden'}">${t.word}</div><div id="sl" style="display:flex;justify-content:center;gap:6px;margin-top:34px">${L.map(() => '<span class="tile q" style="flex:0 1 54px;height:62px"></span>').join('')}</div>${copy ? '' : '<button class="btn w s" id="sh" style="margin:34px auto 0">Mutasd egy kicsit</button>'}</div>
  <div class="abs" id="tl" style="left:20px;right:20px;top:640px;display:flex;flex-wrap:wrap;justify-content:center;gap:10px">${tiles.map((x, i) => `<button class="tile" data-i="${i}" style="min-width:${tiles.length > 8 ? 58 : 64}px;padding:0 8px;height:${tiles.length > 8 ? 58 : 66}px">${x}</button>`).join('')}</div>`, mopt('#5c2413'));
  speak('Rakd ki a szót: ' + t.word); let n = 0, err = 0;
  if ($('#sh')) on('#sh', () => { err++; $('#cp').style.visibility = 'visible'; later(() => { if ($('#cp')) $('#cp').style.visibility = 'hidden'; }, 1800); });
  on('#tl button', e => {
    if (n >= L.length) return; if (tiles[+e.dataset.i] !== L[n]) { err++; return bad(e); }
    const q = $('#sl').children[n]; q.className = 'tile pop'; q.textContent = L[n]; e.style.visibility = 'hidden'; n++;
    if (n === L.length) { speak(t.word); praise(() => done(!err), 1500); }
  });
}

// ----- hiányzó betű -----
function missData(word) {
  const L = splitWord(word), i = rnd(L.length), all = new Set(WORDS), alt = shuffle(S.set.filter(x => x !== L[i] && !all.has(L.map((y, j) => j === i ? x : y).join('')))).slice(0, 2);
  return { L, i, opts: shuffle([L[i], ...alt]) };
}
function miss(t, done) {
  const q = missData(t.word), sz = q.L.length > 6 ? 40 : 52;
  screen(scrollBg() + top(M.title, { pips: pips() }) + `<div class="abs" style="left:42px;right:42px;top:190px;text-align:center"><h2 style="font-size:25px">Melyik betű hiányzik?</h2><button class="btn y s" id="hr" style="margin:28px auto 0">${IC.spk} Hallgasd meg</button><div style="display:flex;justify-content:center;gap:3px;margin-top:52px;font-size:${sz}px;font-weight:800;line-height:1;align-items:center">${q.L.map((x, i) => i === q.i ? `<span class="tile q" id="ms" style="width:58px;height:66px;font-size:${sz}px">?</span>` : `<span>${x}</span>`).join('')}</div></div>
  <div class="abs g3" style="left:20px;right:20px;top:660px">${q.opts.map(x => `<button class="tile" data-x="${x}" style="height:78px;font-size:42px">${x}</button>`).join('')}</div>`, mopt('#5c2413'));
  speak('Melyik betű hiányzik? ' + t.word); let err = 0, over = false; on('#hr', () => speak(t.word, true));
  on('[data-x]', e => { if (over) return; if (e.dataset.x !== q.L[q.i]) { err++; bad(e); return e.classList.add('gone'); } over = true; $('#ms').className = 'tile pop'; $('#ms').textContent = e.dataset.x; speak(t.word); praise(() => done(!err), 1500); });
}

// ----- matek -----
const eq = t => t.t === 'tri' ? [t.a, '+', t.b, '+', t.c, '=', '?'] : t.t === 'add' ? [t.a, '+', t.b, '=', '?'] : t.t === 'sub' ? [t.a, '−', t.b, '=', '?'] : [t.a, '+', '?', '=', t.b];
const eqSay = t => t.t === 'tri' ? `Mennyi ${t.a} meg ${t.b} meg ${t.c}?` : t.t === 'add' ? `Mennyi ${t.a} meg ${t.b}?` : t.t === 'sub' ? `Mennyi ${t.a}, ha elveszünk belőle ${t.b} kockát?` : `${t.a} kocka már van. Mennyi kell még, hogy ${t.b} legyen?`;
function math(t, done) {
  const e = eq(t), tot = t.t === 'tri' ? t.ans : t.t === 'add' ? t.a + t.b : t.t === 'sub' ? t.a : t.b, cells = tot <= 10 ? 10 : 20, show = tot <= 20, big = S.max > 20 || t.t === 'tri' ? 56 : 74;
  const cell = i => {
    const sz = cells === 10 ? 46 : 25, box = `height:${cells === 10 ? 54 : 34}px;display:grid;place-items:center;border-radius:${cells === 10 ? 14 : 9}px;`;
    if (i >= tot) return `<div style="${box}border:2px dashed rgba(255,255,255,.22)"></div>`;
    if (t.t === 'gap' && i >= t.a) return `<div class="mk" style="${box}border:3px dashed #ffd34d"></div>`;
    const off = t.t === 'sub' && i >= t.a - t.b;
    return `<div style="${box}background:rgba(120,140,230,.22);position:relative">${cube(t.t === 'tri' && i >= t.a + t.b ? 'orange' : (t.t === 'add' || t.t === 'tri') && i >= t.a ? 'yellow' : 'teal', sz, off ? 'opacity:.35' : '')}${off ? `<svg aria-hidden="true" class="abs" style="inset:0;width:100%;height:100%" viewBox="0 0 40 40"><path d="M9 9l22 22M31 9L9 31" stroke="#ff6b5a" stroke-width="4.5" stroke-linecap="round"/></svg>` : ''}</div>`;
  };
  const hint = t.t === 'add' || t.t === 'tri' ? 'Számold meg a kockákat! Hány van összesen?' : t.t === 'sub' ? 'Az áthúzottakat elvisszük. Hány kocka marad?' : 'Hány kocka kell még az üres helyekre?';
  screen(img('cave0', 390, 844, 'height:844px', 'bg') + top(M.title, { pips: pips() }) + `<div class="abs" id="eq" style="left:0;right:0;top:112px;text-align:center;font-size:${big}px;font-weight:800;line-height:1.1;color:#fff;text-shadow:0 5px 0 rgba(8,10,40,.6)">${e.map((x, i) => x === '?' ? '<span id="an" style="display:inline-block">?</span>' : `<span style="${i === 0 ? 'color:#55e2f7' : i === 2 ? 'color:#ffd34d' : i === 4 && t.t === 'tri' ? 'color:#ffa05c' : ''}">${x}</span>`).join(' ')}</div>
  ${show ? `<div class="abs" style="left:36px;right:36px;top:216px;display:grid;grid-template-columns:repeat(${cells === 10 ? 5 : 10},minmax(0,1fr));gap:${cells === 10 ? 8 : 4}px;background:rgba(11,14,48,.82);padding:14px;border-radius:26px;box-shadow:inset 0 2px 0 rgba(255,255,255,.12),0 20px 34px -12px rgba(0,0,0,.6)">${Array.from({ length: cells }, (_, i) => cell(i)).join('')}</div>` : ''}
  ${ninja(150, `position:absolute;left:10px;top:${show ? 404 : 300}px`)}<div class="say" id="sy" style="left:162px;right:18px;top:${show ? 428 : 330}px">${show ? hint : 'Számolj ügyesen, nem kell sietni!'}</div>
  <h2 class="abs" style="left:0;right:0;top:612px;text-align:center;color:#fff;text-shadow:0 2px 6px rgba(8,10,40,.8)">Melyik követ bányászod ki?</h2>${near(t.ans, S.max).map((x, i) => `<button class="rock" data-x="${x}" style="left:${8 + i * 125}px">${img('rock', 124, 124)}<span>${x}</span></button>`).join('')}`, mopt('#20264f'));
  speak(eqSay(t)); let err = 0, over = false;
  on('.rock', b => { if (over) return; if (+b.dataset.x !== t.ans) { err++; bad(b); b.classList.add('gone'); $('#sy').textContent = 'Majdnem! Számold meg még egyszer.'; return speak('Majdnem! Próbáld újra.'); } over = true; $('#an').textContent = t.ans; $('#an').className = 'pop'; $('#sy').textContent = 'Igen, ez az!'; app.querySelectorAll('.mk').forEach(m => { m.innerHTML = cube('yellow', cells === 10 ? 46 : 25); }); praise(() => done(!err), 1400); });
}

// ----- ösvény -----
const DIRS = { u: [-1, 0], d: [1, 0], l: [0, -1], r: [0, 1] }, DN = { u: 'Fel', d: 'Le', l: 'Balra', r: 'Jobbra' };
function rng(seed) { let s = seed * 7919 + 13; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
function level(n) {
  const r = rng(n + 1), lo = n < 5 ? 2 : n < 15 ? 3 : n < 30 ? 4 : n < 45 ? 5 : 6, hi = n < 5 ? 3 : n < 15 ? 5 : n < 30 ? 6 : n < 45 ? 8 : 10;
  for (;;) {
    const st0 = [Math.floor(r() * 5), Math.floor(r() * 5)], g = [Math.floor(r() * 5), Math.floor(r() * 5)], tr = new Set(), nt = Math.min(11, 3 + Math.floor(n / 6) + Math.floor(r() * 3));
    if (Math.abs(st0[0] - g[0]) + Math.abs(st0[1] - g[1]) < 2) continue;
    for (let i = 0; i < nt; i++) { const a = Math.floor(r() * 5), b = Math.floor(r() * 5); if ((a !== st0[0] || b !== st0[1]) && (a !== g[0] || b !== g[1])) tr.add(a + ',' + b); }
    const len = solve(st0, g, tr); if (len >= lo && len <= hi) return { start: st0, goal: g, traps: tr, len };
  }
}
function solve(a, g, tr) {
  const q = [[a[0], a[1], 0]], seen = new Set([a + '']);
  while (q.length) { const [x, y, d] = q.shift(); if (x === g[0] && y === g[1]) return d; for (const z in DIRS) { const p = [x + DIRS[z][0], y + DIRS[z][1]]; if (p[0] < 0 || p[1] < 0 || p[0] > 4 || p[1] > 4 || tr.has(p + '') || seen.has(p + '')) continue; seen.add(p + ''); q.push([p[0], p[1], d + 1]); } }
  return -1;
}
const arr = (d, s, c = '#fff') => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 30 30" style="transform:rotate(${{ u: 0, r: 90, d: 180, l: 270 }[d]}deg)"><path d="M15 26V5M5 14L15 4l10 10" fill="none" stroke="${c}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function pathGame(t, done) {
  const lv = S.level, G = level(lv), SL = 10, help = lv < 8; let prog = [], err = 0, busy = false;
  const at = (r, c) => { const p = BOARD.cells[r][c], a = BOARD.cells[r]; return { x: p[0], y: p[1], u: (a[4][0] - a[0][0]) / 4 / 1.07 }; };
  const spr = (n, r, c, id = '', ex = '') => { const p = at(r, c), s = p.u * 1.5; return `<img id="${id}" src="img/${n}.webp" alt="" style="position:absolute;width:${s}px;height:${s}px;left:0;top:0;transform:translate(${p.x - s / 2}px,${p.y - s / 2}px);z-index:${r + 1};${ex}">`; };
  screen(img('board0', 390, 560, '', 'bg') + `<div class="abs" style="left:0;right:0;top:0;height:190px;background:linear-gradient(rgba(8,58,28,.92) 55%,rgba(8,58,28,0))"></div>` + top(M.title, { pips: pips() }) + `<div class="abs" style="left:0;top:0;width:390px;height:560px" id="bd">${[...G.traps].map(x => spr('s_trap', +x[0], +x[2])).join('')}${spr('s_chest', ...G.goal)}<div id="dots"></div>${spr('s_ninja_d' + (S.skin ? '_' + S.skin : ''), ...G.start, 'nj', 'transition:transform .34s ease-in-out;')}</div>
  <section class="panel" style="gap:12px;padding-top:18px"><div class="row"><h2 id="ti">${lv < 3 ? 'Vidd a nindzsát a kincshez!' : (lv + 1) + '. ösvény'}</h2><button class="btn w s" id="de" style="height:44px">Törlés</button></div><div id="sl" style="display:grid;grid-template-columns:repeat(${SL},minmax(0,1fr));gap:4px"></div><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${['l', 'u', 'd', 'r'].map(d => `<button class="btn i dr" data-d="${d}" aria-label="${DN[d]}" style="padding:0;height:58px">${arr(d, 30)}</button>`).join('')}</div><button class="btn" id="go" style="margin-top:4px">Mehet! ${IC.play}</button></section>`, mopt('#2f8a40'));
  speak(lv < 3 ? 'Vidd a nindzsát a kincshez! Rakd sorba a nyilakat, aztán nyomd meg: Mehet!' : 'Tervezd meg az utat a kincsig!');
  const show = bi => {
    $('#sl').innerHTML = Array.from({ length: SL }, (_, i) => `<div style="height:33px;border-radius:10px;display:grid;place-items:center;${prog[i] ? `background:${bi === i ? '#ffb3a6' : 'linear-gradient(#ff9a4d,#ff7a22)'}` : 'border:2px dashed #b9a87f'}">${prog[i] ? arr(prog[i], 20, '#171a45') : ''}</div>`).join('');
    let p = G.start, h = ''; if (help) for (const d of prog) { p = [p[0] + DIRS[d][0], p[1] + DIRS[d][1]]; if (p[0] < 0 || p[1] < 0 || p[0] > 4 || p[1] > 4) break; const a = at(...p); h += `<i style="position:absolute;left:${a.x - 8}px;top:${a.y - 14}px;width:16px;height:12px;border-radius:50%;background:#ff6a1f;border:2px solid #fff;z-index:9"></i>`; }
    $('#dots').innerHTML = h; $('#go').disabled = !prog.length;
  };
  const put = (p, d) => { const a = at(...p), s = a.u * 1.5, n = $('#nj'); n.style.width = n.style.height = s + 'px'; n.style.transform = `translate(${a.x - s / 2}px,${a.y - s / 2}px)`; n.style.zIndex = p[0] + 1; if (d) n.src = `img/s_ninja_${d}${S.skin ? '_' + S.skin : ''}.webp`; };
  on('.dr', e => { if (busy) return; if (prog.length >= SL) return bad($('#sl')); prog.push(e.dataset.d); show(); }); on('#de', () => { if (!busy) { prog.pop(); show(); } });
  on('#go', () => {
    if (busy || !prog.length) return; busy = true; let p = G.start, i = 0; $('#dots').innerHTML = '';
    const fail = m => { err++; bad($('#bd')); $('#ti').textContent = m; speak(m); show(i); later(() => { put(G.start, 'd'); busy = false; }, 800); };
    const go = () => {
      if (i >= prog.length) { i = -1; return fail('Még nem ért oda. Folytasd!'); }
      const d = prog[i], q = [p[0] + DIRS[d][0], p[1] + DIRS[d][1]]; if (q[0] < 0 || q[1] < 0 || q[0] > 4 || q[1] > 4) return fail('Hoppá, ott vége a táblának!');
      p = q; put(p, d); snd.tap();
      if (G.traps.has(p + '')) return void later(() => fail('Hoppá, csapda! Javítsd ki!'), 380);
      if (p[0] === G.goal[0] && p[1] === G.goal[1]) { return void later(() => { $('#ti').textContent = 'Megvan a kincs!'; $('#nj').classList.add('hop'); S.level++; praise(() => done(!err), 1500); }, 380); }
      i++; later(go, 430);
    }; go();
  }); show();
}

// ----- sorozat, kakukktojás -----
const item = (x, s = 50) => { const [a, b] = x.split(':'); return a === 'c' ? cube(b, s) : a === 'k' ? cube(b, Math.round(s * .55)) : `<span>${esc(b)}</span>`; };
const itemName = x => { const [a, b] = x.split(':'); return a === 'n' || a === 'l' ? b : (a === 'k' ? 'kicsi ' : '') + COLN[b] + ' kocka'; };
function qScreen(title, body, sayT) {
  const ex = M.exam, n = M.list.length;
  screen(img(ex ? 'dragon' : 'table', 390, 560, '', 'bg') + top(M.title, { ink: '#171a45', pips: pips() }) + `<section class="panel">${ex ? `<div style="display:grid;grid-template-columns:repeat(${n},1fr);gap:6px">${M.list.map((_, i) => `<span style="height:10px;border-radius:5px;background:${i < M.i ? '#1b7f3d' : i === M.i ? '#ff7a22' : '#eadcb8'}"></span>`).join('')}</div>` : ''}<h2>${title}</h2>${body}</section>`, Object.assign(mopt(ex ? '#5d3478' : '#c9742f'), ex ? { back: belts } : {}));
  speak(sayT);
}
function answers(sel, right, done, fill) {
  let err = 0, over = false;
  on(sel, e => { if (over) return; if (!right(e)) { err++; bad(e); e.classList.add('gone'); return speak('Majdnem! Próbáld újra.'); } over = true; if (fill) fill(e); else e.classList.add('on', 'pop'); praise(() => done(!err), 1300); });
}
function seq(t, done) {
  qScreen('Mi jön most?', `<div style="display:grid;grid-template-columns:repeat(${t.items.length + 1},minmax(0,1fr));gap:7px">${t.items.map(x => `<div class="tile" style="font-size:29px">${item(x, 46)}</div>`).join('')}<div class="tile q" id="qq">?</div></div><div class="g3" style="margin-top:8px">${t.opts.map(x => `<button class="tile dark op" data-x="${x}" aria-label="${itemName(x)}">${item(x)}</button>`).join('')}</div>`, 'Mi jön most?');
  answers('.op', e => e.dataset.x === t.ans, done, e => { const q = $('#qq'); q.className = 'tile pop'; q.style.fontSize = '29px'; q.innerHTML = item(e.dataset.x, 46); });
}
function odd(t, done) {
  const same = t.letters ? t.letters.map(x => (typeof x === 'number' ? 'n:' : 'l:') + x) : [t.same, t.same, t.same], all = shuffle([...same, t.odd]);
  qScreen('Melyik nem illik a többihez?', `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">${all.map(x => `<button class="tile op" data-x="${x}" aria-label="${itemName(x)}" style="height:84px;font-size:42px">${item(x, 66)}</button>`).join('')}</div>`, 'Melyik nem illik a többihez?');
  answers('.op', e => e.dataset.x === t.odd, done);
}
function mathQ(t, done) {
  qScreen(t.t === 'gap' ? 'Mennyi hiányzik?' : 'Mennyi az eredmény?', `<div style="text-align:center;font-size:54px;font-weight:800;line-height:1.1">${eq(t).map(x => x === '?' ? '<span id="qq" style="color:#cc3a04;display:inline-block">?</span>' : x).join(' ')}</div><div class="g3" style="margin-top:4px">${near(t.ans, S.max).map(x => `<button class="tile dark op" data-x="${x}">${x}</button>`).join('')}</div>`, eqSay(t));
  answers('.op', e => +e.dataset.x === t.ans, done, () => { $('#qq').textContent = t.ans; $('#qq').className = 'pop'; });
}
function missQ(t, done) {
  const q = missData(t.word);
  qScreen('Melyik betű hiányzik?', `<div style="text-align:center;font-size:50px;font-weight:800;line-height:1.1">${q.L.map((x, i) => i === q.i ? '<span id="qq" style="color:#cc3a04;display:inline-block;margin:0 3px">?</span>' : x).join('')}</div><div class="g3" style="margin-top:4px">${q.opts.map(x => `<button class="tile dark op" data-x="${x}">${x}</button>`).join('')}</div>`, 'Melyik betű hiányzik? ' + t.word);
  answers('.op', e => e.dataset.x === q.L[q.i], done, e => { $('#qq').textContent = e.dataset.x; $('#qq').className = 'pop'; });
}

// ---------- jutalom ----------
function finish() {
  const a = M.area, was = today().done, first = !was[a]; M = null; S.missions++; was[a] = true;
  const got = shuffle(COL).slice(0, 3); got.forEach(c => { S.inv[c]++; });
  S.el += 8; S.apples++; const all = first && AREAS.every(x => was[x[0]]), sg = stage(), grew = sg > (S.drg.seen || 0); if (all) S.inv.gold++; S.drg.seen = sg; save();
  const next = AREAS.find(x => !was[x[0]]);
  screen(img('reward', 390, 600, '', 'bg') + `<h1 class="abs pop" style="left:0;right:0;top:34px;text-align:center;font-size:54px;font-weight:800;line-height:1">Ügyes vagy!</h1><section class="panel"><h2 style="text-align:center">${all ? 'Ezeket kaptad, arannyal együtt!' : 'Ezeket kaptad:'}</h2><div style="display:grid;grid-template-columns:repeat(${all ? 4 : 3},minmax(0,1fr));gap:12px">${[...got, ...(all ? ['gold'] : [])].map(c => `<div class="tile pop" style="height:80px">${cube(c, 64)}</div>`).join('')}</div><div class="row" style="justify-content:center;gap:22px;font-size:20px;font-weight:800"><span style="display:flex;align-items:center;gap:5px"><img src="img/${ELP}.webp" alt="" style="width:46px;height:40px;object-fit:contain">+8 elem</span><span style="display:flex;align-items:center;gap:5px"><img src="img/w0.webp" alt="" style="width:40px;height:38px;object-fit:contain">+1 alma</span></div><button class="btn ${grew ? 'g' : ''}" id="b">${grew ? esc(S.drg.name) + (sg === 1 ? ' most kelt ki!' : ' nagyot nőtt!') : 'Figurát építek'}</button><button class="btn i" id="n">${canExam() ? 'Jöhet az övvizsga!' : next ? 'Következő küldetés' : 'Vissza a szigetre'}</button></section>`, { bg: '#e0951f', back: home });
  snd.win(); speak(`Ügyes vagy, ${NAME()}! ${all ? 'Minden mai küldetés kész, egy aranykockát is kaptál!' : 'Kaptál kockákat, építőelemeket és egy almát.'}`);
  on('#b', () => grew ? dragon(sg === 1 ? 'Kikeltem! Szia, én vagyok ' + S.drg.name + '!' : 'Nézd, mekkorát nőttem!') : figures()); on('#n', () => canExam() ? belts() : next ? mission(next[0]) : home());
}

// ---------- új küldetések (2. verzió) ----------
const WEAK = ['sál'], EXTRA = { robot: 'f_robot', hajó: 'f_hajo', kacsa: 'f_kacsa', rakéta: 'f_raketa', autó: 'f_auto', vár: 'f_var', cápa: 'f_capa', sárkány: 'dr1' };
const PICT = Object.assign({}, EXTRA); PICS.forEach((n, i) => { if (!WEAK.includes(n)) PICT[n] = 'w' + i; });
const picWords = () => Object.keys(PICT).filter(w => splitWord(w).every(x => S.set.includes(x)));
const pimg = (w, s) => `<img src="img/${PICT[w]}.webp" alt="" style="width:${s}px;height:${s}px;object-fit:contain">`;
function readPool() {
  const p = picWords(); if (p.length < 4) return [];
  return [...p.map(w => ({ kind: 'read', key: 'r' + w, word: w })), ...p.map(w => ({ kind: 'pick', key: 'q' + w, word: w }))];
}
function read(t, done) {
  const opts = shuffle([t.word, ...shuffle(picWords().filter(w => w !== t.word)).slice(0, 3)]);
  screen(scrollBg() + top('Olvasó nindzsa', { pips: pips() }) + `<div class="abs" style="left:40px;right:40px;top:178px;text-align:center"><h2 style="font-size:21px">Melyik képhez illik?</h2><div style="font-size:${t.word.length > 7 ? 46 : 58}px;font-weight:800;line-height:1.2">${t.word}</div></div><div class="abs" style="left:46px;right:46px;top:290px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${opts.map(w => `<button class="tile op" data-x="${w}" aria-label="kép" style="height:134px">${pimg(w, 118)}</button>`).join('')}</div>${ninja(104, 'position:absolute;left:8px;top:612px')}<div class="say" id="sy" style="left:122px;right:20px;top:636px">Olvasd el, aztán koppints a képre!</div>`, mopt('#5c2413'));
  lastSay = 'Olvasd el a szót, aztán koppints a hozzá illő képre!'; if (st(t.key).n < 1) speak(lastSay);
  answers('.op', e => e.dataset.x === t.word, ok => { done(ok); }, e => { e.classList.add('on', 'pop'); speak(t.word); });
}
function pick(t, done) {
  const L = splitWord(t.word).length, all = [...new Set([...wordsFor(S.set), ...picWords()])].filter(w => w !== t.word).sort((a, b) => Math.abs(splitWord(a).length - L) - Math.abs(splitWord(b).length - L) || Math.random() - .5), opts = shuffle([t.word, ...shuffle(all.slice(0, 8)).slice(0, 2)]);
  screen(scrollBg() + top('Olvasó nindzsa', { pips: pips() }) + `<div class="abs" style="left:46px;right:46px;top:184px;text-align:center"><h2 style="font-size:21px">Melyik szó illik a képhez?</h2><div style="display:grid;place-items:center;margin-top:14px">${pimg(t.word, 220)}</div></div><div class="abs" style="left:24px;right:24px;top:628px;display:flex;flex-direction:column;gap:9px">${opts.map(w => `<button class="tile op" data-x="${w}" style="height:52px;font-size:27px">${w}</button>`).join('')}</div>`, mopt('#5c2413'));
  lastSay = 'Melyik szó illik a képhez?'; speak(lastSay); answers('.op', e => e.dataset.x === t.word, done, e => { e.classList.add('on', 'pop'); speak(t.word); });
}

// ----- tollbamondás -----
const TPL = {};
function template(l) {
  if (TPL[l]) return TPL[l]; const a = [];
  letterStrokes(l, false).forEach(s => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', s.d); const n = p.getTotalLength(); for (let q = 0; q <= n; q += 7) { const z = p.getPointAtLength(q); a.push([z.x + s.dx, z.y]); } });
  return (TPL[l] = a);
}
const box = a => { const x = a.map(p => p[0]), y = a.map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
/** Mennyire hasonlít a leírt betű a mintára: 0 = tökéletes, 20 felett már más. */
function likeness(user, l) {
  const t = template(l), a = box(user), b = box(t), uw = Math.max(a[2] - a[0], 1), uh = Math.max(a[3] - a[1], 1), tw = b[2] - b[0], th = b[3] - b[1];
  let sx = tw / uw, sy = th / uh; if (sx > sy * 1.8) sx = sy * 1.8; if (sy > sx * 1.8) sy = sx * 1.8;
  const cx = (a[0] + a[2]) / 2, cy = (a[1] + a[3]) / 2, dx = (b[0] + b[2]) / 2, dy = (b[1] + b[3]) / 2, u = user.map(p => [(p[0] - cx) * sx + dx, (p[1] - cy) * sy + dy]);
  const nearest = (A, B) => A.map(p => { let m = 1e9; for (const q of B) { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d < m) m = d; } return Math.sqrt(m); }).sort((x, y) => x - y);
  const s = d => d.reduce((x, y) => x + y, 0) / d.length * .7 + d[Math.floor(d.length * .92)] * .3;
  return (s(nearest(t, u)) + s(nearest(u, t))) / 2 * 150 / Math.max(tw, th);
}
function judge(user, l) {
  const all = ABC.filter(x => x.length === 1).map(x => [likeness(user, x), x]).sort((a, b) => a[0] - b[0]), me = all.find(x => x[1] === l)[0];
  return me < 19 && me <= all[0][0] + 3;
}
const dictPool = () => wordsFor(S.set).filter(w => w.length <= 3 + Math.min(2, S.island)).map(w => ({ kind: 'dict', key: 'd' + w, word: w }));
function dict(t, done) {
  const L = [...t.word]; let n = 0, err = 0, miss1 = 0, strokes = [], cur = null, over = false, helped = false;
  screen(scrollBg() + top('Tollbamondás', { pips: pips() }) + `<div class="abs" style="left:50px;right:50px;top:182px"><button class="btn y" id="hr" style="height:54px;font-size:20px">${IC.spk} Hallgasd meg</button></div>
  <div class="abs" id="bx" style="left:46px;right:46px;top:248px;display:flex;justify-content:center;gap:7px">${L.map(() => '<span class="tile q" style="width:46px;height:50px;font-size:29px"></span>').join('')}</div>
  <svg id="sv" role="img" aria-label="Ide írd a betűt" width="314" height="262" viewBox="-20 -42 344 287" style="position:absolute;left:38px;top:308px;touch-action:none"><g stroke="#2b9fc0" stroke-width="2.6"><path d="M-14 100H318M-14 200H318"/><path d="M-14 0H318" stroke-dasharray="8 8"/></g><g id="gd" fill="none" stroke="#e3cd9d" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"></g><g id="ink" fill="none" stroke="#2b3080" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"></g></svg>
  ${ninja(92, 'position:absolute;left:8px;top:616px')}<div class="say" id="sy" style="left:112px;right:20px;top:630px">Írd le az első betűt!</div><div class="abs" style="left:20px;right:20px;bottom:24px;display:grid;grid-template-columns:1fr 1.5fr;gap:12px"><button class="btn w" id="rd">Radír</button><button class="btn g" id="ok">Kész a betű</button></div>`, mopt('#5c2413'));
  speak('Írd le, amit hallasz: ' + t.word); const sv = $('#sv');
  const paint = () => { $('#ink').innerHTML = strokes.map(s => `<path d="M${s.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}${s.length < 2 ? 'l1 1' : ''}"/>`).join(''); };
  const mv = e => { if (!cur) return; e.preventDefault(); const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(sv.getScreenCTM().inverse()), l = cur[cur.length - 1]; if (!l || Math.hypot(l[0] - p.x, l[1] - p.y) > 3) { cur.push([p.x, p.y]); paint(); } };
  sv.onpointerdown = e => { if (over) return; try { sv.setPointerCapture(e.pointerId); } catch (x) { /* nem baj */ } cur = []; strokes.push(cur); mv(e); }; sv.onpointermove = mv; sv.onpointerup = sv.onpointercancel = () => { cur = null; };
  const clear = () => { strokes = []; paint(); };
  on('#hr', () => speak(t.word, true)); on('#rd', clear);
  on('#ok', b => {
    if (over) return; const u = []; strokes.forEach(s => { for (let i = 0; i < s.length; i++) { const p = s[i], q = s[i + 1]; u.push(p); if (q) { const k1 = Math.floor(Math.hypot(q[0] - p[0], q[1] - p[1]) / 7); for (let j = 1; j < k1; j++) u.push([p[0] + (q[0] - p[0]) * j / k1, p[1] + (q[1] - p[1]) * j / k1]); } } });
    if (u.length < 4) return bad(b);
    if (judge(u, L[n])) {
      const c = $('#bx').children[n]; c.className = 'tile pop'; c.textContent = L[n]; n++; miss1 = 0; $('#gd').innerHTML = ''; clear();
      if (n === L.length) { over = true; $('#sy').textContent = 'Gyönyörűen leírtad!'; speak(t.word); return praise(() => done(!err && !helped), 1500); }
      snd.ok(); $('#sy').textContent = 'Szuper! Jöhet a következő betű!'; return;
    }
    err++; miss1++; bad(sv); clear();
    if (miss1 >= 2) { helped = true; $('#gd').innerHTML = letterStrokes(L[n], false).map(s => `<path d="${s.d}" transform="translate(${s.dx + 60} 0)"/>`).join(''); $('#sy').textContent = 'Segítek: írd át a halvány betűt!'; } else $('#sy').textContent = 'Majdnem! Hallgasd meg újra, és próbáld meg még egyszer!';
  });
}

// ----- matek: relációk, számszomszédok -----
function cmpPool() {
  const p = [], m = Math.min(S.max, 30);
  for (let a = 0; a <= m; a++) for (let b = 0; b <= m; b++) p.push({ kind: 'cmp', key: `<${a},${b}`, a, b, w: a === b ? 1.5 : Math.abs(a - b) < 4 ? 1 : .35 });
  return p;
}
const nbPool = () => { const p = []; for (let a = 1; a < S.max; a++) p.push({ kind: 'nb', key: 'b' + a, a }, { kind: 'nb', key: 'be' + a, a, end: 1 }); return p; };
const dots = n => n > 10 ? '' : `<span style="display:flex;flex-wrap:wrap;justify-content:center;gap:2px;width:112px;min-height:44px">${Array.from({ length: n }, () => cube('teal', 20)).join('')}</span>`;
function cmp(t, done) {
  const ans = t.a < t.b ? '<' : t.a > t.b ? '>' : '=', card = (n, c) => `<div class="tile" style="height:128px;flex-direction:column;gap:4px;font-size:46px">${n}${dots(n)}</div>`;
  qScreen('Melyik jel illik közéjük?', `<div style="display:grid;grid-template-columns:1fr 66px 1fr;gap:10px;align-items:center">${card(t.a)}<div class="tile q" id="qq">?</div>${card(t.b)}</div><div class="g3">${['<', '=', '>'].map(x => `<button class="tile dark op" data-x="${esc(x)}" aria-label="${{ '<': 'kisebb', '=': 'egyenlő', '>': 'nagyobb' }[x]}" style="font-size:40px">${esc(x)}</button>`).join('')}</div>`, `Melyik jel illik közéjük? ${t.a} és ${t.b}.`);
  answers('.op', e => e.dataset.x === ans, done, e => { $('#qq').className = 'tile pop'; $('#qq').textContent = e.dataset.x; speak(`${t.a} ${{ '<': 'kisebb, mint', '=': 'egyenlő', '>': 'nagyobb, mint' }[ans]} ${t.b}.`); });
}
function nb(t, done) {
  const it = t.end ? [t.a - 1, '?', t.a + 1] : t.a >= 2 ? [t.a - 2, t.a - 1, '?'] : ['?', t.a + 1, t.a + 2 > S.max ? null : t.a + 2].filter(x => x !== null);
  qScreen('Melyik szám hiányzik?', `<div style="display:flex;gap:10px">${it.map(x => `<div class="tile ${x === '?' ? 'q' : ''}" ${x === '?' ? 'id="qq"' : ''} style="flex:1;height:84px;font-size:42px">${x}</div>`).join('')}</div><div class="g3">${near(t.a, S.max).map(x => `<button class="tile dark op" data-x="${x}">${x}</button>`).join('')}</div>`, 'Melyik szám hiányzik a sorból?');
  answers('.op', e => +e.dataset.x === t.a, done, e => { $('#qq').className = 'tile pop'; $('#qq').textContent = t.a; });
}

// ----- mini sudoku -----
function sudokuGen(holes) {
  const p = shuffle([0, 1, 2, 3]), g = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]].map(r => r.map(x => p[x]));
  if (rnd(2)) [g[0], g[1]] = [g[1], g[0]]; if (rnd(2)) [g[2], g[3]] = [g[3], g[2]]; if (rnd(2)) g.forEach(r => { [r[0], r[1]] = [r[1], r[0]]; });
  const q = g.map(r => r.slice()), can = (r, c, v) => { for (let i = 0; i < 4; i++) if ((i !== c && q[r][i] === v) || (i !== r && q[i][c] === v)) return false; const R0 = r & 2, C0 = c & 2; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if ((R0 + i !== r || C0 + j !== c) && q[R0 + i][C0 + j] === v) return false; return true; };
  const count = () => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (q[r][c] < 0) { let n = 0; for (let v = 0; v < 4; v++) if (can(r, c, v)) { q[r][c] = v; n += count(); q[r][c] = -1; if (n > 1) return n; } return n; } return 1; };
  let left0 = holes; for (const x of shuffle([...Array(16).keys()])) { if (!left0) break; const r = x >> 2, c = x & 3, v = q[r][c]; q[r][c] = -1; if (count() === 1) left0--; else q[r][c] = v; }
  return { g, q };
}
function sudoku(t, done) {
  const { g, q } = sudokuGen(Math.min(9, 4 + Math.floor((st(t.key).ok || 0) / 2) + S.island)), C = shuffle(COL.slice(0, 5)).slice(0, 4); let sl = null, err = 0, over = false;
  screen(img(SEA(), 390, 844, 'height:844px', 'bg') + top('Kocka-sudoku', { ink: '#171a45', pips: pips() }) + `<p class="abs" style="left:24px;right:24px;top:102px;text-align:center;font-size:19px;font-weight:700;line-height:1.25">Minden sorban és oszlopban mind a négy szín egyszer szerepel.</p><div class="abs card" id="gr" style="left:27px;width:336px;top:160px;padding:12px;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;background:#171a45">${q.map((r, i) => r.map((v, j) => `<button class="tile ${v < 0 ? 'q' : ''}" data-r="${i}" data-c="${j}" aria-label="${v < 0 ? 'üres mező' : COLN[C[v]]}" style="height:72px;border-radius:14px;${j === 1 ? 'margin-right:5px;' : ''}${i === 1 ? 'margin-bottom:5px;' : ''}">${v < 0 ? '' : cube(C[v], 54)}</button>`).join('')).join('')}</div>
  <section class="panel"><h2 id="ti">Koppints egy üres mezőre!</h2><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${C.map((c, i) => `<button class="tile cp" data-v="${i}" aria-label="${COLN[c]}" style="height:78px">${cube(c, 58)}</button>`).join('')}</div></section>`, mopt('#1fb0cc'));
  speak('Minden sorban és oszlopban mind a négy szín egyszer szerepeljen!'); const cells = [...app.querySelectorAll('#gr button')];
  const select = b => { cells.forEach(x => x.classList.remove('on')); sl = b; if (b) b.classList.add('on'); $('#ti').textContent = b ? 'Melyik szín kerül ide?' : 'Koppints egy üres mezőre!'; };
  on('#gr button', b => { if (!over && q[b.dataset.r][b.dataset.c] < 0) select(b); });
  on('.cp', b => { if (over) return; if (!sl) { const f = cells.find(x => q[x.dataset.r][x.dataset.c] < 0); return bad(f); } const r = +sl.dataset.r, c = +sl.dataset.c, v = +b.dataset.v; if (g[r][c] !== v) { err++; $('#ti').textContent = 'Nézd meg a sort és az oszlopot!'; return bad(b); } q[r][c] = v; sl.className = 'tile pop'; sl.innerHTML = cube(C[v], 54); snd.ok(); if (q.every(x => x.every(y => y >= 0))) { over = true; select(null); $('#ti').textContent = 'Kész, tökéletes!'; praise(() => done(err < 2), 1400); } else select(null); });
}

// ----- memória -----
function memo(t, done) {
  const pw = picWords(), L = S.set.filter(x => !BASE[x] || x === 'á'), useL = t.letters || pw.length < 6;
  const pairs = useL && L.length >= 6 ? shuffle(L).slice(0, 6).map(l => [`<b style="font-size:38px">${l}</b>`, `<b style="font-size:38px">${l[0].toUpperCase() + l.slice(1)}</b>`]) : (pw.length >= 6 ? shuffle(pw) : Object.keys(PICT).slice(0, 6)).slice(0, 6).map(w => [pimg(w, 74), t.words ? `<b style="font-size:${w.length > 6 ? 18 : 22}px">${w}</b>` : pimg(w, 74)]);
  const cards = shuffle(pairs.flatMap((p, i) => [[i, p[0]], [i, p[1]]])); let open = [], got = 0, err = 0, busy = false;
  screen(img(SEA(), 390, 844, 'height:844px', 'bg') + top('Memória', { ink: '#171a45', pips: pips() }) + `<p class="abs" style="left:24px;right:24px;top:100px;text-align:center;font-size:20px;font-weight:700">${useL ? 'Keresd a kis- és nagybetűk párját!' : t.words ? 'Keresd a kép és a szó párját!' : 'Keresd az egyforma képeket!'}</p><div class="abs" style="left:22px;right:22px;top:142px;display:grid;grid-template-columns:repeat(3,1fr);gap:11px">${cards.map((c, i) => `<button class="tile mc dark" data-i="${i}" aria-label="kártya" style="height:122px">${cube('gold', 44, 'opacity:.9')}</button>`).join('')}</div>`, mopt('#1fb0cc'));
  speak('Keresd meg a párokat!');
  on('.mc', b => {
    if (busy || open.includes(b) || b.dataset.k) return; b.classList.remove('dark'); b.innerHTML = cards[b.dataset.i][1]; open.push(b); if (open.length < 2) return; busy = true; const [x, y] = open;
    if (cards[x.dataset.i][0] === cards[y.dataset.i][0]) { x.dataset.k = y.dataset.k = 1; x.classList.add('on', 'pop'); y.classList.add('on', 'pop'); snd.ok(); open = []; busy = false; if (++got === 6) { praise(() => done(err < 9), 1200); } }
    else { err++; later(() => { [x, y].forEach(z => { z.classList.add('dark'); z.innerHTML = cube('gold', 44, 'opacity:.9'); }); open = []; busy = false; }, 900); }
  });
}

// ---------- szigetvilág ----------
const ISL = [['Kezdősziget', '', 'Itt laksz'], ['Vulkán-sziget', '_lava', 'Sárga öv'], ['Dzsungel', '_dzs', 'Narancs öv'], ['Jégvilág', '_jeg', 'Zöld öv'], ['Víz alatti város', '_viz', 'Kék öv']], GRD = ['', 'lava', 'dzs', 'jeg', 'viz'];
const SEA = () => 'sea' + ISL[S.island][1], openIsl = i => S.belt >= i;
function world() {
  const P = [[285, 748], [298, 440], [84, 324], [300, 204], [98, 112]];
  screen(img('world', 390, 844, 'height:844px', 'bg') + `<svg aria-hidden="true" width="390" height="844" viewBox="0 0 390 844" class="abs" style="left:0;top:0"><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13"><path d="M196 700Q250 690 268 640"/><path d="M242 545Q200 520 176 486"/><path d="M172 404Q205 390 214 362"/><path d="M214 280Q205 262 192 250"/></g></svg>` + top('Szigetvilág', { ink: '#171a45', right: gold('gd') }) + ISL.map((s, i) => `<button class="pin ${i === S.island ? 'dark' : openIsl(i) ? 'now' : ''}" data-i="${i}" style="left:${P[i][0]}px;top:${P[i][1]}px">${openIsl(i) ? '' : IC.lock}<span><strong>${s[0]}</strong>${i === S.island ? 'Itt vagy most' : openIsl(i) ? 'Koppints, és indulj!' : s[2] + ' kell'}</span></button>`).join('') + [[130, 740], [323, 566], [110, 422], [274, 301], [140, 197]].map((p, i) => `<button class="abs isl" data-i="${i}" aria-label="${ISL[i][0]}" style="left:${p[0] - 62}px;top:${p[1] - 52}px;width:124px;height:104px;border-radius:50%"></button>`).join(''), { back: home, bg: '#12b0cc' });
  speak('Melyik szigetre menjünk?');
  on('.pin,.isl', e => { const i = +e.dataset.i; if (!openIsl(i)) { bad(app.querySelector(`.pin[data-i="${i}"]`)); return speak(`Ehhez a szigethez a következő kell: ${ISL[i][2]}.`); } S.island = i; save(); snd.win(); home(); });
}

// ---------- Dragon ----------
const STG = [['Tojás', 0], ['Kicsi', 10], ['Nagyobb', 80], ['Nagy', 250]], stage = () => STG.reduce((r, s, i) => S.drg.xp >= s[1] ? i : r, 0);
const DSZ = [[150, 158, 232], [214, 204, 190], [262, 251, 150], [320, 284, 122]], esz = () => esc(S.drg.name);
function dragon(msg) {
  const g = stage(), n = STG[g + 1], z = DSZ[g], a = STG[g][1], pr = n ? (S.drg.xp - a) / (n[1] - a) * 100 : 100;
  screen(img('nest0', 390, 540, '', 'bg') + top(esz(), { ink: '#171a45' }) + `<button id="dr" aria-label="${esz()}" class="abs" style="left:${(390 - z[0]) / 2}px;top:${z[2]}px;width:${z[0]}px;height:${z[1]}px"><img src="img/dr${g}.webp" alt="" style="width:100%;height:100%;object-fit:contain"></button><div class="say" id="sy" style="left:26px;right:26px;top:98px;text-align:center;border-radius:22px;padding:9px 14px">${msg || (g ? 'Szia, ' + esc(NAME()) + '! De jó, hogy itt vagy!' : 'Kopp-kopp… Mintha mozogna valami!')}</div>
  <section class="panel" style="gap:12px"><div><div class="row"><h2>${n ? (g ? 'Növekszik!' : 'Mindjárt kikel!') : 'Már óriási!'}</h2><span style="font-size:17px;font-weight:700">${n ? `még ${n[1] - S.drg.xp} feladat` : 'legnagyobb'}</span></div><div style="height:18px;border-radius:9px;background:#eadcb8;margin-top:8px;overflow:hidden"><div style="width:${Math.max(4, pr)}%;height:100%;border-radius:9px;background:linear-gradient(#4fd16f,#1b8a43)"></div></div></div>
  <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px">${STG.map((s, i) => `<div class="tile ${i === g ? 'on' : ''}" style="height:88px;flex-direction:column;font-size:15px;font-weight:700;gap:2px"><img src="img/dr${i}.webp" alt="" style="width:62px;height:58px;object-fit:contain;${i > g ? 'filter:brightness(0) opacity(.2)' : ''}">${s[0]}</div>`).join('')}</div><button class="btn g" id="fe" ${S.apples ? '' : 'disabled'}><img src="img/w0.webp" alt="" style="width:40px;height:38px;object-fit:contain"> ${g ? 'Megetetem' : 'Melengetem egy almával'} (${S.apples})</button></section>`, { back: home, bg: '#4aae3f' });
  const T = ['Vrrr! Ez csikiz!', 'Építünk valamit együtt?', 'Nézd, milyen nagyot ugrok!', 'Te vagy a legjobb nindzsa!', 'Szeretem az almát!', 'Mutass egy új betűt!'], say1 = x => { $('#sy').textContent = x; speak(x); };
  lastSay = $('#sy').textContent; if (g) speak(lastSay);
  on('#dr', e => { e.classList.remove('jmp'); void e.offsetWidth; e.classList.add('jmp'); snd.ok(); say1(g ? pickOne(T) : 'Hoppá, megmozdult a tojás!'); });
  on('#fe', () => { if (!S.apples) return; S.apples--; S.drg.xp += 3; save(); snd.win(); const h = stage(); dragon(h > g ? (h === 1 ? 'Kikeltem! Szia, én vagyok ' + S.drg.name + '!' : 'Nézd, mekkorát nőttem!') : 'Nyam-nyam, köszönöm!'); $('#dr').classList.add('jmp'); });
}

// ---------- figurák ----------
const FN = Object.keys(FIGS), STAR = n => `<span role="img" aria-label="Nehézség: ${n} csillag" style="display:flex">${[0, 1, 2].map(i => `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.4 4.8 1.7 7.1L12 17.6 5.700 21.500l1.700-7.100L2 9.600 9 9z" fill="${i < n ? '#f5a800' : '#e4dcc6'}"/></svg>`).join('')}</span>`;
const elChip = () => `<div class="chip" role="img" aria-label="${S.el} építőelem" style="padding:0 13px 0 7px;color:#171a45"><img src="img/p_b2300.webp" alt="" style="width:36px;height:31px;object-fit:contain">${S.el}</div>`.replace('p_b2300', ELP);
const ELP = 'p_' + FIGS.auto.st[3].k;
function figures() {
  screen(`<div class="hero" style="height:230px;background:linear-gradient(#2a86d8,#1b62b4)"></div>${top('Figurák', { right: elChip() })}<main class="scroll" style="top:98px;gap:14px"><p style="text-align:center;color:#fff;font-size:20px;font-weight:700">Mit építsünk ma?</p><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px">${FN.map(n => { const f = FIGS[n], k1 = S.figs[n] || 0, d = S.figDone[n]; return `<button class="tile fg" data-n="${n}" style="position:relative;height:auto;display:block;padding:8px 10px 10px;font-size:19px"><img src="img/f_${n}.webp" alt="" style="width:100%;height:124px;object-fit:contain;${d || k1 ? '' : 'opacity:.92'}"><span class="row" style="margin-top:4px">${f.t}${STAR(f.s)}</span>${d ? `<span class="abs" style="right:8px;top:8px;width:32px;height:32px;border-radius:16px;background:#1b7f3d;color:#fff;display:grid;place-items:center">${IC.check.replace('width="26" height="22"', 'width="18" height="15"')}</span>` : k1 ? '<span class="abs" style="right:8px;top:8px;background:#ffc22e;border-radius:12px;padding:3px 10px;font-size:14px;font-weight:700">épül</span>' : ''}</button>`; }).join('')}</div></main>`, { back: home, bg: '#fffaf0' });
  speak('Mit építsünk ma?'); on('.fg', e => { const n = e.dataset.n; if ((S.figs[n] || 0) >= FIGS[n].st.length) S.figs[n] = 0; figure(n); });
}
function figure(n) {
  const f = FIGS[n], K = f.st.length, k0 = S.figs[n] || 0, s = f.st[k0];
  if (!s) return figReady(n);
  const keys = [...new Set(f.st.map(x => x.k))].filter(x => x !== s.k), opt4 = shuffle([s.k, ...shuffle(keys).slice(0, 3)]), nm = x => f.st.find(y => y.k === x).n, cx = s.b[0] + s.b[2] / 2, cy = s.b[1] + s.b[3] / 2;
  screen(`<div class="abs" style="inset:0;background:radial-gradient(circle at 50% 30%,#46c0ea,#1a7fc4 75%)"></div>${top(f.t, { right: elChip(), pips: `<div style="font-size:15px;font-weight:700;margin-top:4px;text-align:center">${k0 + 1}. elem a ${K}-ből</div>`.replace(/a (\d+)-ből/, (_, x) => `/ ${x}`).replace('. elem /', ' /') })}
  <div class="abs" id="ar" style="left:20px;top:112px;width:350px;height:320px"><img src="img/fg/${n}_${k0}.webp" alt="" class="abs" style="left:0;top:0;width:350px;height:320px"><img src="img/fg/${n}_${k0 + 1}.webp" alt="" class="abs gh" id="gh" style="left:0;top:0;width:350px;height:320px"><svg aria-hidden="true" class="abs" id="ol" style="left:0;top:0;overflow:visible" width="350" height="320" viewBox="0 0 350 320"><path d="${s.d}" fill="rgba(255,226,92,.28)" stroke="#7a4b00" stroke-width="6" stroke-linejoin="round"/><path d="${s.d}" fill="none" stroke="#ffe14d" stroke-width="3.4" stroke-linejoin="round"/><g class="pt" transform="translate(${cx} ${Math.max(30, s.b[1] - 6)})"><path d="M-9-34H9V-16H18L0 2-18-16H-9z" fill="#ff5a1f" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g></svg></div>
  <div class="abs" style="right:18px;top:${H - 370}px;width:74px;height:70px;z-index:1;background:#fff;border-radius:20px;box-shadow:0 12px 26px -10px rgba(12,18,64,.45);display:grid;place-items:center"><img src="img/f_${n}.webp" alt="Ilyen lesz" style="width:62px;height:58px;object-fit:contain"></div>
  <section class="panel" style="min-height:286px"><div style="display:grid;grid-template-columns:repeat(${K},1fr);gap:4px">${f.st.map((_, i) => `<span style="height:9px;border-radius:5px;background:${i < k0 ? '#1b7f3d' : i === k0 ? '#ff7a22' : '#eadcb8'}"></span>`).join('')}</div><h2 id="ti">Húzd a helyére: ${s.n}!</h2><div id="tr" style="display:grid;grid-template-columns:repeat(${opt4.length},minmax(0,1fr));gap:10px;touch-action:none">${opt4.map(x => `<button class="tile pc" data-k="${x}" aria-label="${nm(x)}" style="height:92px;touch-action:none"><img src="img/p_${x}.webp" alt="" style="width:76px;height:66px;object-fit:contain"></button>`).join('')}</div><p style="font-size:16px;font-weight:600;text-align:center;line-height:1.25">A sárga keret mutatja, hová kerül.</p></section>`, { back: figures, bg: '#1a7fc4' });
  speak(`Most ez jön: ${s.n}. A sárga keret mutatja a helyét.`); if (k0 + 2 <= K) new Image().src = `img/fg/${n}_${k0 + 2}.webp`;
  let busy = false;
  const put = () => { busy = true; S.el--; S.figs[n] = k0 + 1; save(); $('#ol').style.display = 'none'; const g = $('#gh'); g.classList.remove('gh'); g.style.opacity = 1; snd.ok(); later(() => figure(n), 420); };
  const none = () => { screen(`${img('table', 390, 560, '', 'bg')}${top('Figurák', { ink: '#171a45' })}<section class="panel"><h2>Elfogytak az elemek!</h2><p style="font-size:19px;font-weight:600;line-height:1.3">Minden küldetésért 8 új elemet kapsz. A figurád megvár!</p><button class="btn" id="g">Küldetésre megyek ${IC.play}</button></section>`, { back: figures, bg: '#c9742f' }); speak('Elfogytak az elemek. Minden küldetésért nyolc új elemet kapsz.'); on('#g', nextMission); };
  app.querySelectorAll('.pc').forEach(b => {
    b.onpointerdown = e => {
      if (busy) return; e.preventDefault(); if (S.el < 1) return none(); const x0 = e.clientX, y0 = e.clientY, im = b.firstChild, r = im.getBoundingClientRect(), a = $('#ar').getBoundingClientRect(); let mvd = 0, gone = false;
      const c = im.cloneNode(); c.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;object-fit:contain;z-index:99;pointer-events:none;filter:drop-shadow(0 10px 8px rgba(0,0,0,.35))`; document.body.append(c); im.style.opacity = .25;
      const mv = q => { if (q.pointerId !== e.pointerId) return; mvd = Math.max(mvd, Math.hypot(q.clientX - x0, q.clientY - y0)); c.style.transform = `translate(${q.clientX - x0}px,${q.clientY - y0 - Math.min(30, mvd)}px) scale(1.25)`; };
      const end = q => {
        if (q.pointerId !== e.pointerId || gone) return; gone = true; removeEventListener('pointermove', mv); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
        const px = (q.clientX - a.left) / k, py = (q.clientY - a.top) / k - 24, tap = mvd < 12 && q.type === 'pointerup', M0 = 40, hit = tap || (px > s.b[0] - M0 && px < s.b[0] + s.b[2] + M0 && py > s.b[1] - M0 && py < s.b[1] + s.b[3] + M0), right = b.dataset.k === s.k, off = () => { c.remove(); im.style.opacity = 1; };
        if (q.type === 'pointercancel' || !document.contains(b)) return off();
        if (hit && right) { busy = true; const tx = a.left + cx * k - r.left - r.width / 2, ty = a.top + cy * k - r.top - r.height / 2; c.style.transition = 'transform .22s ease-in'; c.style.transform = `translate(${tx}px,${ty}px) scale(.9)`; return void setTimeout(() => { c.remove(); if (document.contains(b)) put(); }, 230); }
        off(); if (hit) { bad(b); $('#ti').textContent = 'Nem ez az! Nézd a színét és a méretét!'; speak('Nem ez az! Nézd a színét és a méretét!'); } else if (right) { snd.no(); $('#ti').textContent = 'Jó elem! Vidd a sárga keretbe!'; speak('Ez a jó elem! Vidd a sárga keretbe!'); }
      };
      addEventListener('pointermove', mv); addEventListener('pointerup', end); addEventListener('pointercancel', end);
    };
    b.onkeydown = e => { if (e.key !== 'Enter' && e.key !== ' ' || busy) return; if (S.el < 1) return none(); if (b.dataset.k === s.k) put(); else bad(b); };
  });
}
function figReady(n) {
  const first = !S.figDone[n]; if (first) { S.figDone[n] = 1; S.inv.gold++; save(); }
  screen(`<div class="abs" style="inset:0;background:radial-gradient(circle at 50% 38%,#fff3b8,#ffb52e 62%,#f0851a)"></div><h1 class="abs pop" style="left:16px;right:16px;top:58px;text-align:center;font-size:44px;font-weight:800;line-height:1.05">Kész a figura!</h1><img src="img/f_${n}.webp" alt="${FIGS[n].t}" class="abs hop" style="left:25px;top:150px;width:340px;height:310px;object-fit:contain"><section class="panel" style="min-height:0"><h2 style="text-align:center">${FIGS[n].t}${first ? ': kaptál egy aranykockát!' : ''}</h2>${first ? `<div style="display:grid;place-items:center">${cube('gold', 66)}</div>` : ''}<button class="btn" id="o">Jöhet a következő!</button></section>`, { back: figures, bg: '#f0851a' });
  snd.win(); speak(`Kész! Megépítetted: ${FIGS[n].t}. ${first ? 'Kaptál egy aranykockát!' : ''}`); on('#o', figures);
}

// ---------- díszbolt ----------
const DEC = [['fa', 'Virágzó fa', 3], ['fenyo', 'Fenyő', 3], ['lampas', 'Lámpás', 2], ['zaszlo', 'Zászló', 2], ['virag', 'Virágok', 1], ['hid', 'Híd', 3], ['kut', 'Kút', 4], ['hoember', 'Hóember', 4], ['kristaly', 'Kristály', 5], ['dojo', 'Nindzsaház', 6]], SKN = [['', 'Kék', 0], ['tuz', 'Tűz', 6], ['dzs', 'Dzsungel', 6], ['ej', 'Éjszaka', 8]];
function shop() {
  const y = $('.scroll') ? $('.scroll').scrollTop : 0, price = p => `<span style="height:36px;padding:0 13px 0 7px;border-radius:14px;background:${S.inv.gold >= p ? 'linear-gradient(#ffd24d,#f7b81c)' : '#e9e3d2'};display:flex;align-items:center;gap:3px;font-size:19px;font-weight:800">${cube('gold', 27)}${p}</span>`;
  screen(`<div class="hero" style="height:230px;background:linear-gradient(#7a4fd6,#5733ab)"></div>${top('Díszbolt', { right: gold('gd') })}<main class="scroll" style="top:98px"><h2 style="color:#fff">A szigetre</h2><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">${DEC.map(d => `<button class="tile dc" data-d="${d[0]}" aria-label="${d[1]}, ${d[2]} aranykocka" style="position:relative;height:auto;flex-direction:column;padding:4px 6px 11px;font-size:17px;font-weight:700;gap:4px"><img src="img/d_${d[0]}.webp" alt="" style="width:110px;height:94px;object-fit:contain;margin-top:6px">${d[1]}${price(d[2])}${S.decor[d[0]] ? `<span class="abs" style="right:8px;top:8px;background:#1b7f3d;color:#fff;border-radius:12px;padding:4px 9px;font-size:15px">${S.decor[d[0]]} db</span>` : ''}</button>`).join('')}</div><h2 style="margin-top:8px">Nindzsaruhák</h2><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">${SKN.map(s => { const has = !s[0] || S.skins.includes(s[0]); return `<button class="tile sk ${S.skin === s[0] ? 'on' : ''}" data-s="${s[0]}" aria-label="${s[1]} ruha" style="height:auto;flex-direction:column;padding:8px 6px 11px;font-size:17px;font-weight:700;gap:4px"><img src="img/n_${BELTS[S.belt][1]}${s[0] ? '_' + s[0] : ''}.webp" alt="" style="width:92px;height:108px;object-fit:contain">${s[1]}${has ? `<span style="height:36px;display:flex;align-items:center;color:#1b7f3d">${S.skin === s[0] ? 'Ez van rajta' : 'Felveszem'}</span>` : price(s[2])}</button>`; }).join('')}</div></main>`, { back: home, bg: '#fffaf0' });
  $('.scroll').scrollTop = y; lastSay = 'Mit vegyünk az aranykockákból?'; if (!y) speak(lastSay);
  const pay = (p, e) => { if (S.inv.gold < p) { bad(e); speak('Ehhez még gyűjtened kell aranykockát!'); return false; } S.inv.gold -= p; snd.win(); return true; };
  on('.dc', e => { const d = DEC.find(x => x[0] === e.dataset.d); if (pay(d[2], e)) { S.decor[d[0]] = (S.decor[d[0]] || 0) + 1; save(); shop(); speak(`Megvetted: ${d[1]}. A szigetépítőben leteheted!`); } });
  on('.sk', e => { const s = SKN.find(x => x[0] === e.dataset.s); if (!s[0] || S.skins.includes(s[0])) S.skin = s[0]; else if (pay(s[2], e)) { S.skins.push(s[0]); S.skin = s[0]; } else return; save(); shop(); });
}

// ---------- szigetépítő ----------
const N = 8, U = 30; let rot = 0, sel = 'orange', undo = [], erase = false; const IMG = {};
function builder() {
  if (left() <= 0) return sleep();
  undo = []; erase = false;
  screen(img(SEA(), 390, 844, 'height:844px', 'bg') + top('Szigetépítő', { ink: '#171a45', right: gold('gd') }) + `<canvas id="cv" class="abs" role="img" aria-label="A saját szigeted" style="left:0;top:86px;width:390px;height:420px;touch-action:none"></canvas>
  <div class="abs row" style="left:18px;right:18px;bottom:298px;z-index:1"><button class="btn w s" id="un">Visszavonás</button><button class="btn w s" id="er">Bontás</button><button class="btn w s" id="ro">Forgatás</button></div><section class="panel" style="gap:12px"><div class="row" style="gap:7px"><button class="btn y s" id="t0">Kockák</button><button class="btn w s" id="t1">Díszek</button><button class="btn i s" id="rl" style="font-size:16px;padding:0 12px">Igazi küldetés</button></div><div id="pl" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px"></div></section>`, { back: home });
  const cv = $('#cv'), dpr = Math.min(3, (window.devicePixelRatio || 1) * k), g = cv.getContext('2d'); cv.width = 390 * dpr; cv.height = 420 * dpr;
  const O = [195, 236], P = (x, y, z) => [O[0] + (x - z) * .7071 * U, O[1] + (x + z) * .3674 * U - y * .8544 * U];
  const R = (x, z) => { for (let i = 0; i < rot; i++) [x, z] = [z, N - 1 - x]; return [x, z]; }, cell = (x, z) => B()[R(x, z).join()] || [];
  const paint = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, 390, 420); const s = 1.84 * U, c0 = (N - 1) / 2;
    for (let q = 0; q <= 2 * (N - 1); q++) for (let x = Math.max(0, q - N + 1); x <= Math.min(N - 1, q); x++) {
      const z = q - x, col = cell(x, z), put = (n, y) => { const p = P(x - c0, y, z - c0); if (IMG[n]) g.drawImage(IMG[n], p[0] - s / 2, p[1] - s / 2, s, s); };
      const G0 = GRD[S.island]; if (x === N - 1 || z === N - 1) put(G0 ? G0 + '_d' : 'dirt', -1); put(G0 ? G0 + ((x + z) % 2 ? '_g' : '_g2') : (x + z) % 2 ? 'grass' : 'grass2', 0);
      col.forEach((c, y) => { if (c[0] !== '@') return put(c, y + 1); const p = P(x - c0, y + 2, z - c0), m = IMG[c]; if (m) g.drawImage(m, p[0] - s, p[1] - s, s * 2, s * 2); });
    }
  };
  let tab = 0; const stock = c => c[0] === '@' ? S.decor[c.slice(1)] || 0 : S.inv[c], addTo = (c, d) => { if (c[0] === '@') S.decor[c.slice(1)] = stock(c) + d; else S.inv[c] += d; };
  const pal = () => {
    const D = DEC.filter(d => S.decor[d[0]]).map(d => '@' + d[0]); $('#t0').classList.toggle('y', !tab); $('#t0').classList.toggle('w', !!tab); $('#t1').classList.toggle('y', !!tab); $('#t1').classList.toggle('w', !tab);
    $('#pl').innerHTML = tab ? (D.length ? D.map(c => `<button class="tile ${c === sel && !erase ? 'on' : ''}" data-c="${c}" aria-label="${DEC.find(d => '@' + d[0] === c)[1]}: ${stock(c)} db" style="font-size:19px;gap:0;flex:none;width:80px;overflow:hidden"><img src="img/d_${c.slice(1)}.webp" alt="" style="width:48px;height:54px;object-fit:contain">${stock(c)}</button>`).join('') : '<p style="font-size:18px;font-weight:600;line-height:1.3;padding:8px 0">Itt lesznek a díszeid. A díszboltban aranykockáért vehetsz fát, lámpást és hidat!</p>') : [...COL, 'gold'].map(c => `<button class="tile ${c === sel && !erase ? 'on' : ''}" data-c="${c}" aria-label="${COLN[c]}: ${S.inv[c]} kocka" style="font-size:21px;gap:3px;${S.inv[c] ? '' : 'opacity:.45'}">${cube(c, 44)}${S.inv[c]}</button>`).join('');
    $('#pl').style.cssText = tab ? 'display:flex;gap:9px;overflow-x:auto;min-height:141px;align-items:flex-start;padding:4px;touch-action:pan-x' : 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;min-height:141px';
    $('#gd').lastChild.textContent = S.inv.gold; $('#un').disabled = !undo.length; $('#er').classList.toggle('y', erase); $('#er').classList.toggle('w', !erase);
    on('#pl button', e => { sel = e.dataset.c; erase = false; pal(); });
  };
  const hit = (px, py) => {
    const c0 = (N - 1) / 2;
    for (let q = 2 * (N - 1); q >= 0; q--) for (let x = Math.min(N - 1, q); x >= Math.max(0, q - N + 1); x--) {
      const z = q - x, h = cell(x, z).length, t = P(x - c0, h + .5, z - c0), b = P(x - c0, -.5, z - c0), hw = .7071 * U, hh = .3674 * U, u = Math.abs(px - t[0]) / hw; if (u > 1) continue;
      if (py >= t[1] - hh * (1 - u) && py <= (h ? P(x - c0, .5, z - c0)[1] : t[1]) + hh * (1 - u)) return R(x, z).join(); void b;
    }
    return null;
  };
  cv.onclick = e => {
    const r = cv.getBoundingClientRect(), c = hit((e.clientX - r.left) / r.width * 390, (e.clientY - r.top) / r.height * 420); if (!c) return; const a = B()[c] || (B()[c] = []);
    if (erase) { if (!a.length) return snd.no(); const q = a.pop(); addTo(q, 1); undo.push([c, q, -1]); } else { if (a.length && a[a.length - 1][0] === '@') { snd.no(); return speak('Díszre nem lehet építeni.'); } if (!stock(sel)) { snd.no(); return speak(sel[0] === '@' ? 'Ebből a díszből elfogyott.' : 'Ebből a színből elfogyott. Teljesíts egy küldetést!'); } if (a.length >= 8) return snd.no(); a.push(sel); addTo(sel, -1); undo.push([c, sel, 1]); }
    if (!a.length) delete B()[c]; snd.tap(); save(); paint(); pal();
  };
  on('#un', () => { const u = undo.pop(); if (!u) return; const a = B()[u[0]] || (B()[u[0]] = []); if (u[2] > 0) { a.pop(); addTo(u[1], 1); } else { a.push(u[1]); addTo(u[1], -1); } if (!a.length) delete B()[u[0]]; save(); paint(); pal(); });
  on('#er', () => { erase = !erase; pal(); }); on('#ro', () => { rot = (rot + 1) % 4; paint(); }); on('#rl', real); on('#t0', () => { tab = 0; if (sel[0] === '@') sel = 'orange'; pal(); }); on('#t1', () => { tab = 1; const d = DEC.find(x => S.decor[x[0]]); if (d) { sel = '@' + d[0]; erase = false; } pal(); }); on('#gd', () => {});
  pal(); paint(); if (sel[0] === '@') sel = 'orange'; pal(); const G1 = GRD[S.island], names = [...COL, 'gold', ...(G1 ? [G1 + '_g', G1 + '_g2', G1 + '_d'] : ['grass', 'grass2', 'dirt']), ...DEC.map(d => '@' + d[0])]; let n = 0;
  names.forEach(c => { if (IMG[c]) return; const m = new Image(); m.onload = () => { IMG[c] = m; if (++n && $('#cv') === cv) paint(); }; m.src = c[0] === '@' ? `img/o_${c.slice(1)}.webp` : `img/i_${c}.webp`; });
  speak('Válassz egy kockát, és koppints a szigetre!');
}

// ---------- igazi küldetés ----------
function real() {
  const w = S.real % 3 === 2, L = S.set[Math.floor(S.real / 3) % Math.max(1, S.set.length)] || 'a', t = w ? `Írj egy sor „${L}” betűt papírra!` : REAL[(S.real - Math.floor(S.real / 3)) % REAL.length], wait = S.pending.length >= 3;
  screen(img(S.real ? 'table' : 'tower', 390, 560, '', 'bg') + top('Igazi küldetés', { ink: '#171a45' }) + `<section class="panel"><h2 style="font-size:26px">${wait ? 'Már három küldetés vár jóváhagyásra' : t}</h2><div class="row" style="justify-content:flex-start;background:#fff0c2;border-radius:22px;padding:6px 16px 6px 10px;font-size:19px;font-weight:700;line-height:1.2">${cube('gold', 56)}<span>${wait ? 'Szólj apának vagy anyának!' : 'Aranykocka jár érte'}</span></div>${wait ? '<button class="btn i" id="ok">Rendben</button>' : '<button class="btn g" id="ok">Kész vagyok!</button><button class="btn w s" id="sk" style="width:100%">Kérek másikat</button>'}<p style="text-align:center;font-size:17px;font-weight:600;line-height:1.2">Apa vagy anya megnézi és elfogadja.</p></section>`, { bg: '#c9742f', back: builder });
  speak(wait ? 'Szólj apának vagy anyának, hogy nézze meg!' : t.replace(/[„”]/g, '')); on('#ok', () => { if (!wait) { S.pending.push({ t, d: dayKey() }); S.real++; save(); snd.win(); speak('Szuper! Mutasd meg apának vagy anyának!'); } builder0(); }); on('#sk', () => { S.real++; save(); real(); });
}
const builder0 = () => { const v = S.voice; S.voice = false; builder(); S.voice = v; };

// ---------- övek ----------
const canExam = () => S.belt < 6 && S.missions >= BELTS[S.belt + 1][2];
function belts() {
  const ex = canExam();
  screen(img('belts', 390, 844, 'height:844px', 'bg') + top(esc(NAME()) + ' övei') + BELTS.map((b, i) => {
    const y = 140 + (6 - i) * 88, c = i < 3 ? '#171a45' : '#fff', got = i <= S.belt, m = b[2] - S.missions;
    return `<div class="abs row" style="left:22px;width:256px;top:${y - 13}px;height:26px;color:${c};line-height:1"><span style="font-size:22px;font-weight:800">${b[0]}</span><span style="font-size:17px;font-weight:700">${got ? 'megvan' : i === S.belt + 1 && ex ? 'vizsga jön' : m > 0 ? `még ${m} küldetés` : 'hamarosan'}</span></div><span class="abs" style="left:304px;width:28px;top:${y - 12}px;color:${c};display:grid;place-items:center">${got ? IC.check : IC.lock}</span>`;
  }).join('') + `<div class="abs" style="left:20px;right:20px;bottom:22px"><button class="btn" id="e" style="height:56px;font-size:21px" ${ex ? '' : 'disabled'}>${S.belt === 6 ? 'Fekete öves mester vagy!' : ex ? 'Vizsgázom!' : 'Előbb küldetések kellenek'}</button></div>`, { bg: '#141a4a', back: home });
  speak(ex ? `Jöhet a vizsga! Ha sikerül, tiéd a következő öv: ${BELTS[S.belt + 1][0]}.` : `${BELTS[S.belt][0]} öved van.`); on('#e', exam);
}
function exam() {
  const p = mathPool(), w = wordsFor(S.set).filter(x => splitWord(x).length <= 7), l = [...choose(cmpPool(), 1).map(x => ({ f: cmp, t: x })), ...choose(p, 2).map(x => ({ f: mathQ, t: x })), ...choose(seqPool(), 1).map(x => ({ f: seq, t: x })), ...choose(oddPool(), 1).map(x => ({ f: odd, t: x })), ...choose(w.map(x => ({ key: 'm' + x, word: x })), 1).map(x => ({ f: missQ, t: x }))];
  M = { exam: true, title: 'Mestervizsga', list: shuffle(l), i: 0 };
  const go = () => { const q = M.list[M.i]; if (!q) return passed(); q.f(q.t, ok => { record(q.t.key, ok); M.i++; go(); }); }; go();
}
function passed() {
  M = null; S.belt++; S.inv.gold += 2; save(); const b = BELTS[S.belt];
  screen(`<div class="abs" style="inset:0;background:radial-gradient(circle at 50% 38%,#ffe08a,#ff9a2b 62%,#e8641a)"></div><h1 class="abs pop" style="left:20px;right:20px;top:64px;text-align:center;font-size:48px;font-weight:800;line-height:1.05">Tiéd ${/^[aáeéiíoóöőuúüű]/i.test(b[0]) ? 'az' : 'a'}<br>${b[0].toLowerCase()} öv!</h1>${ninja(270, 'position:absolute;left:62px;top:205px', 'hop')}<section class="panel"><div class="row" style="justify-content:center">${cube('gold', 56)}${cube('gold', 56)}<h2>2 aranykocka</h2></div>${ISL[S.belt] ? `<p style="text-align:center;font-size:20px;font-weight:700">Új sziget nyílt: ${ISL[S.belt][0]}!</p>` : ''}<button class="btn" id="o">${ISL[S.belt] ? 'Megnézem!' : 'Hurrá!'}</button></section>`, { bg: '#e8641a', back: home });
  snd.win(); speak(`Gratulálok, ${NAME()}! Megvan a következő öved: ${b[0]}. ${ISL[S.belt] ? 'És kinyílt egy új sziget!' : ''}`); on('#o', () => ISL[S.belt] ? world() : belts());
}

// ---------- szülői oldal ----------
function gate(from) {
  const a = 6 + rnd(4), b = 6 + rnd(4);
  screen(`<div class="hero"></div>${top('Szülőknek', { mute: 1 })}<form class="scroll" id="f"><section class="card" style="display:flex;flex-direction:column;gap:14px;margin-top:20px"><h2>Mennyi ${a} × ${b}?</h2><p style="font-size:17px;line-height:1.35">Ez a kérdés azért van itt, hogy csak felnőtt léphessen be.</p><input id="v" inputmode="numeric" autocomplete="off" aria-label="Eredmény"><button class="btn i">Belépés</button></section></form>`, { child: false, bg: '#eef0f8', back: from });
  $('#f').onsubmit = e => { e.preventDefault(); if (+$('#v').value === a * b) return parent(); bad($('#v')); $('#v').value = ''; };
}
const acc = pre => { let n = 0, ok = 0; for (const q in S.stats) if (pre(q)) { n += S.stats[q].n; ok += S.stats[q].ok; } return n ? ok / n : null; };
function skills() {
  const sp = l => { const g = l.filter(x => x[1] !== null && x[1] >= .75).map(x => x[0]), b = l.filter(x => x[1] !== null && x[1] < .75).map(x => x[0]); return [g, b]; };
  const let_ = [...new Set(Object.keys(S.stats).filter(q => /^[lu]/.test(q) && S.stats[q].n).map(q => q.slice(1)))].map(l => [l, acc(q => q === 'l' + l || q === 'u' + l)]);
  const wd = [['szókirakás', acc(q => q[0] === 'w')], ['hiányzó betű', acc(q => q[0] === 'm')], ['olvasás', acc(q => q[0] === 'r' || q[0] === 'q')], ['tollbamondás', acc(q => q[0] === 'd')]];
  return [['Írás', sp([...let_, ...wd])], ['Matek', sp([['összeadás', acc(q => q[0] === '+')], ['kivonás', acc(q => q[0] === '-')], ['pótlás', acc(q => q[0] === '?')], ['három szám', acc(q => q[0] === '=')], ['kisebb-nagyobb', acc(q => q[0] === '<')], ['számszomszédok', acc(q => q[0] === 'b')]])], ['Logika', sp([['ösvények', acc(q => q === 'path')], ['sorozatok', acc(q => q[0] === 's' || q[0] === 'n')], ['kakukktojás', acc(q => q[0] === 'o')], ['sudoku', acc(q => q === '#sudoku')], ['memória', acc(q => q === '#memo')]])]];
}
const opt = { child: false, bg: '#eef0f8' };
function parent() {
  const mon = new Date(); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7);
  const wk = ['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V'].map((n, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); const q = S.days[dayKey(d)]; return [n, q ? Math.round(q.sec / 60) : 0]; }), tot = wk.reduce((s, x) => s + x[1], 0), mx = Math.max(10, ...wk.map(x => x[1]));
  const sw = (id, t, v) => `<div class="row"><span style="font-size:17px;font-weight:700">${t}</span><button class="sw" id="${id}" role="switch" aria-checked="${v}" aria-label="${t}"></button></div>`;
  screen(`<div class="hero"></div>${top(esc(NAME()) + ' hete', { mute: 1 })}<main class="scroll">
  <section class="card"><div class="row"><h2 style="font-size:20px">${tot} perc a héten</h2><span style="font-size:15px;font-weight:700;color:#565c85">${S.missions} küldetés összesen</span></div><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px">${wk.map(([n, m]) => `<div style="display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:98px;font-size:14px;font-weight:600;line-height:1.3"><span>${m}</span><span style="width:100%;height:${3 + m / mx * 56}px;border-radius:7px;background:linear-gradient(#2cc3dc,#1391ad)"></span><span>${n}</span></div>`).join('')}</div></section>
  <button class="card row" id="ta" style="background:linear-gradient(#ffd95e,#fbbd1f);text-align:left"><span style="line-height:1.25"><strong style="display:block;font-size:20px;font-weight:800">Mit tanultunk?</strong><span style="font-size:16px;font-weight:600">${S.set.length} betű, számok 0–${S.max}-ig</span></span><span style="width:44px;height:44px;border-radius:16px;background:#171a45;display:grid;place-items:center"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" stroke="#fff" stroke-width="3.6" stroke-linecap="round"><path d="M10 2v16M2 10h16"/></svg></span></button>
  ${S.pending.length ? `<section class="card" style="display:flex;flex-direction:column;gap:10px"><h2 style="font-size:19px">Elfogadásra vár</h2>${S.pending.map((p, i) => `<div class="row" style="font-size:16px;font-weight:600;line-height:1.25"><span>${esc(p.t)}</span><span style="display:flex;gap:6px;flex:none"><button class="pm" data-no="${i}" aria-label="Elutasítom">✕</button><button class="btn g s" data-ok="${i}" style="height:44px">Elfogadom</button></span></div>`).join('')}</section>` : ''}
  <section class="card">${skills().map(([n, [g, b]], i) => `<div style="display:grid;grid-template-columns:58px minmax(0,1fr);gap:8px;font-size:15px;line-height:1.35;${i ? 'border-top:1px solid #e3e5f0;margin-top:9px;padding-top:9px' : ''}"><strong style="font-weight:800;font-size:16px">${n}</strong><div>${g.length ? `<div><b>Jól megy:</b> ${g.join(', ')}</div>` : ''}${b.length ? `<div style="color:#a83206"><b>Gyakorolni:</b> ${b.join(', ')}</div>` : ''}${g.length || b.length ? '' : '<div style="color:#565c85">Még nem játszott vele.</div>'}</div></div>`).join('')}</section>
  <section class="card" style="display:flex;flex-direction:column;gap:12px"><div class="row"><h2 style="font-size:18px">Napi játékidő</h2><div class="row" style="font-size:18px;font-weight:800"><button class="pm" id="lm" aria-label="Kevesebb">−</button><span style="min-width:68px;text-align:center">${S.limit ? S.limit + ' perc' : 'nincs'}</span><button class="pm" id="lp" aria-label="Több">+</button></div></div>${S.limit ? `<div class="row"><span style="font-size:16px;font-weight:600">Ma még ${Math.max(0, Math.ceil(left() / 60))} perc van hátra</span><button class="btn w s" id="ex" style="height:44px">+10 perc ma</button></div>` : ''}${sw('vo', 'Felolvasás', S.voice)}${sw('so', 'Hangok', S.sound)}<label for="nm" style="font-size:17px;font-weight:700">Név</label><input id="nm" maxlength="14" value="${esc(S.name)}"><label for="dn" style="font-size:17px;font-weight:700">A sárkány neve</label><input id="dn" maxlength="14" value="${esc(S.drg.name)}">${window.Android && window.Android.version ? `<div class="row"><span style="font-size:16px;font-weight:600">Verzió: ${esc(window.Android.version())}</span><button class="btn w s" id="up" style="height:44px">Frissítés keresése</button></div>` : ''}</section></main>`, Object.assign({ back: home }, opt));
  const re = () => { const y = $('.scroll').scrollTop; save(); parent(); $('.scroll').scrollTop = y; }, lim = d => { const i = LIMITS.indexOf(S.limit) + d; if (LIMITS[i] === undefined) return; S.limit = LIMITS[i]; re(); };
  on('#ta', learned); on('#lm', () => lim(-1)); on('#lp', () => lim(1)); on('#ex', () => { today().extra += 10 + Math.max(0, Math.ceil(-left() / 60)); re(); }); on('#vo', () => { S.voice = !S.voice; re(); }); on('#so', () => { S.sound = !S.sound; re(); });
  on('[data-ok]', e => { S.pending.splice(+e.dataset.ok, 1); S.inv.gold++; snd.win(); re(); }); on('[data-no]', e => { S.pending.splice(+e.dataset.no, 1); re(); });
  $('#nm').onchange = e => { const v = e.target.value.trim(); if (v) { S.name = v; re(); } }; $('#dn').onchange = e => { const v = e.target.value.trim(); if (v) { S.drg.name = v; re(); } }; on('#up', () => window.Android.checkUpdate());
}
let lastL = '';
function learned() {
  const ws = wordsFor(S.set).sort((a, b) => splitWord(b).includes(lastL) - splitWord(a).includes(lastL)), m = S.max;
  screen(`<div class="hero"></div>${top('Mit tanultunk?', { mute: 1 })}<main class="scroll"><section class="card" style="padding:14px 12px"><div class="row" style="padding:0 4px 8px"><h2 style="font-size:20px">Betűk</h2><span style="font-size:16px;font-weight:700">${S.set.length} megvan</span></div><div class="abc">${ABC.map(l => `<button data-l="${l}" aria-pressed="${S.set.includes(l)}">${l}</button>`).join('')}</div></section>
  <section class="card row" style="padding:10px 16px"><h2 style="font-size:20px">Számok</h2><div class="row" style="font-size:19px;font-weight:800"><button class="pm" id="nm" aria-label="Kevesebb szám">−</button><span style="min-width:62px;text-align:center">0–${m}</span><button class="pm" id="np" aria-label="Több szám">+</button></div></section>
  <section class="card"><h2 style="font-size:18px;margin-bottom:8px">Ilyen feladatok jönnek</h2><div style="display:flex;flex-wrap:wrap;gap:7px">${ws.slice(0, 6).map(w => `<span class="w">${w}</span>`).join('')}<span class="w" style="background:#cdeff6">${Math.round(m * .6)} + ${Math.floor(m * .3)} = ?</span><span class="w" style="background:#cdeff6">${m - 3} + ? = ${m}</span></div><p style="font-size:15px;font-weight:600;color:#565c85;margin-top:10px">${picWords().length} olvasós kép, ${ws.length} szó és ${mathPool().length + cmpPool().length + nbPool().length} számfeladat</p></section><button class="btn g" id="ok">Kész</button></main>`, Object.assign({ back: parent }, opt));
  const re = () => { const y = $('.scroll').scrollTop; save(); learned(); $('.scroll').scrollTop = y; };
  on('[data-l]', e => { const l = e.dataset.l; if (S.set.includes(l)) { S.set = S.set.filter(x => x !== l); lastL = ''; } else { S.set.push(l); lastL = l; } re(); });
  const num = d => { const i = MAXES.indexOf(S.max) + d; if (MAXES[i]) { S.max = MAXES[i]; re(); } }; on('#nm', () => num(-1)); on('#np', () => num(1)); on('#ok', parent);
}

// ---------- méretezés ----------
function fit() { const w = innerWidth, h = innerHeight; k = Math.min(w / W, h / 775); H = h / k; app.style.height = H + 'px'; app.style.transform = `scale(${k})`; app.style.left = (w - W * k) / 2 + 'px'; }
addEventListener('resize', fit); addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
fit(); if (S.name) home(); else hello();
window.__t = { S: () => S, world, dragon, figures, figure, figReady, shop, readPool, cmpPool, nbPool, dictPool, judge, likeness, template, sudokuGen, picWords, PICT, letterStrokes, exam, mission, builder, belts, exam, real, parent, learned, home, level, tasks, mathPool, seqPool, oddPool, run1: (kind, t) => { M = { area: 'matek', title: { trace: 'Titkos tekercs', build: 'Titkos tekercs', miss: 'Titkos tekercs', math: 'Kockabánya' }[kind] || 'Nindzsa-ösvény', list: [Object.assign({ kind }, t), 1, 1, 1, 1], i: 0 }; run(); }, reward: () => { M = { area: 'matek' }; finish(); }, passed, sleep };
}
