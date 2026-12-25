import {test} from 'node:test'; import assert from 'node:assert/strict'; import katex from 'katex';
import {POZISYON, pozisyonlar} from '../src/veri/pozisyon.js';
import {METIN, telgrafAl, kaydir} from '../src/veri/telgraf.js';
const ciz = t => katex.renderToString(t, {throwOnError: true, strict: false, trust: true, displayMode: true});
test('VAR arşivi: her satır çizilir, tek hata işaretli', () => { assert.equal(POZISYON.length, 26); for (const p of POZISYON) { const y = ciz(p.y); assert.equal((y.match(/enclosing hata/g) || []).length, 1, p.ad); ciz(p.d); assert.ok(p.n.length > 20); assert.notEqual(p.y.replace(/\\htmlClass\{hata\}/, ''), p.d); } });
test('VAR arşivi: vaka bitmeden yalnız temel pozisyonlar açık', () => { assert.ok(pozisyonlar({vaka: {}}).every(p => p.konu === 'temel')); assert.ok(pozisyonlar({vaka: {'1.4': {bitti: 1}}}).some(p => p.konu === '1.4')); });
test('Telgraf: bir yıl boyunca her gün çözülür', () => { for (let i = 0; i < 366; i++) { const g = new Date(Date.UTC(2027, 0, 1) + i * 864e5).toISOString().slice(0, 10), t = telgrafAl(g); assert.ok(t.anahtar >= 2 && t.anahtar <= 27); assert.equal(kaydir(t.sifre, -t.anahtar), t.metin); ciz(t.soru); } assert.equal(METIN.length, 42); });
