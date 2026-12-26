import {test} from 'node:test'; import assert from 'node:assert/strict';
import {bosPar} from '../src/mat/yazim.js'; import {LG, SKILLS, nextDrill, drillRng} from '../src/formup/lib/drills.js';
test('gereksiz parantez', () => { for (const [a, b] of [['(8) × (−9)', '8 × (−9)'], ['(−8) × (9)', '(−8) × 9'], ['(12) + (5) − 4', '12 + 5 − 4'], ['3(8)', '3(8)'], ['f(8) = 2', 'f(8) = 2'], ['(8)(9)', '(8)(9)'], ['2^(3)', '2^(3)'], ['(3) ÷ (−2) × (−4)', '3 ÷ (−2) × (−4)'], ['x = (5)', 'x = 5'], ['(3x) + 1', '(3x) + 1']]) assert.equal(bosPar(a), b); assert.equal(bosPar('(8) + 1', false), '(8) + 1'); });
test('hız sorularında değer değişmez', () => {
  const hes = s => { const t = s.replace(/−/g, '-').replace(/×|·/g, '*').replace(/÷/g, '/').replace(/,/g, '.'); return /^[\d\s+\-*/().]+$/.test(t) ? Function('return ' + t.replace(/- *-/g, '- -'))() : null; }; let n = 0;
  for (const k of SKILLS) for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < 40; i++) { const q = nextDrill({drill: {sk: {[k.id]: {n: 9, ok: 7, st: 0, lv, ms: 4000, last: 0}}, bloom: '', n: 9}}, drillRng(i * 7919 + lv), [], x => x.id === k.id); if (!q || q.src !== 'logos') continue; const m = LG.parcaMetin(q.L.parcalar), y = bosPar(m); if (m === y) continue; const a = hes(m), b = hes(y); if (a == null) continue; n++; assert.equal(b, a, m + ' → ' + y); }
  assert.ok(n > 10, 'örnek sayısı ' + n);
});
