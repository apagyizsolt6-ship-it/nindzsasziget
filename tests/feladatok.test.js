// A feladatok adatainak ellenőrzése: node tests/feladatok.test.js
const assert = require('assert'), www = '../app/src/main/assets/www/';
const { letterStrokes } = require(www + 'letters.js'), { ABC, WORDS, splitWord, wordsFor } = require(www + 'words.js');
assert.strictEqual(ABC.length, 44);
for (const l of ABC) for (const up of [false, true]) assert(letterStrokes(l, up).every(s => /^M/.test(s.d)), l);
for (const w of WORDS) assert(splitWord(w).every(x => ABC.includes(x)) && splitWord(w).join('') === w, w);
assert.deepStrictEqual(splitWord('asztal'), ['a', 'sz', 't', 'a', 'l']);
assert(wordsFor('a i í m l o ó e t z n s k á'.split(' ')).length >= 40);
console.log(`Rendben: ${ABC.length} betű, ${WORDS.length} szó.`);
