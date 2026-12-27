import test from 'node:test'; import as from 'node:assert/strict';
import {SORULAR, soruUret} from '../src/veri/sorular.js'; import {texDene, parcaDene} from './parca.mjs'; export {texDene, parcaDene};
for (const S of SORULAR) test(`${S.id}: 60 farklı sayı takımı`, () => { for (let i = 1; i <= 60; i++) { const q = soruUret(S.id, i * 7919 + 13); as.ok(q.parca.length); if (q.giris) { texDene(q.giris.en, S.id); texDene(q.giris.tr, S.id); } q.parca.forEach((p, j) => parcaDene(p, `${S.id}[${i}] parça ${j + 1}`)); } });
