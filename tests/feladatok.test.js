// A feladatok adatainak ellenőrzése: node tests/feladatok.test.js
const assert = require('assert'), www = '../app/src/main/assets/www/';
const { letterStrokes } = require(www + 'letters.js'), { ABC, WORDS, splitWord, wordsFor } = require(www + 'words.js');
assert.strictEqual(ABC.length, 44);
for (const l of ABC) for (const up of [false, true]) assert(letterStrokes(l, up).every(s => /^M/.test(s.d)), l);
for (const w of WORDS) assert(splitWord(w).every(x => ABC.includes(x)) && splitWord(w).join('') === w, w);
assert.deepStrictEqual(splitWord('asztal'), ['a', 'sz', 't', 'a', 'l']);
assert(wordsFor('a i í m l o ó e t z n s k á'.split(' ')).length >= 40);
console.log(`Rendben: ${ABC.length} betű, ${WORDS.length} szó.`);
const fs = require('fs'), path = require('path'), root = path.join(__dirname, www), load = (f, n) => new Function(fs.readFileSync(path.join(root, f), 'utf8') + ';return ' + n)();
const FIGS = load('figs.js', 'FIGS'), PICS = load('pics.js', 'PICS'), kep = f => assert(fs.existsSync(path.join(root, 'img', f + '.webp')), 'hiányzó kép: ' + f);
for (const n in FIGS) { kep('f_' + n); FIGS[n].st.forEach((s, i) => { kep('p_' + s.k); kep(`fg/${n}_${i}`); assert(/^M/.test(s.d) && s.b[2] > 0 && s.b[3] > 0, n + i); }); kep(`fg/${n}_${FIGS[n].st.length}`); }
PICS.forEach((w, i) => { kep('w' + i); assert(splitWord(w).every(x => ABC.includes(x)), w); });
console.log(`Rendben: ${Object.keys(FIGS).length} figura, ${PICS.length} kép.`);
