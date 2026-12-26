// Çözünürlük uyarlaması: sahte zamanla
import {readFileSync} from 'node:fs'; import {test} from 'node:test'; import assert from 'node:assert/strict';
const s = readFileSync('src/sahne/motor.js', 'utf8'), g = s.slice(s.indexOf('  uyarla(ham, z) {')), f = g.slice(0, g.indexOf('\n  }\n') + 4); const uyarla = new Function('return {' + f.trim() + '}')().uyarla;
const kur = () => ({olcek: 1, tavan: 1, boy() {}, uy: {L: [], sure: 6, son: 0, yuk: -1e9, kilit: 0, dene: null}, uyarla}); const kos = (m, sn, fn, z0 = 0) => { let z = z0; while (z < z0 + sn * 1000) { const h = fn(z, m); z += h; m.uyarla(h, z); } return z; };
test('hızlı Mac tam çözünürlükte kalır', () => { const m = kur(); kos(m, 60, () => 16.7); assert.equal(m.olcek, 1); });
test('açılıştaki takılmalar çözünürlüğü düşürmez', () => { const m = kur(); kos(m, 20, z => z < 4000 && Math.random() < .2 ? 180 : 16.7); assert.equal(m.olcek, 1); });
test('zorlanan kart düşer ve oturur', () => { const m = kur(); kos(m, 60, (z, q) => Math.max(16.7, 40 * q.olcek * q.olcek)); assert.ok(m.olcek < .8 && m.olcek >= .5, m.olcek); });
test('geçici yavaşlıktan sonra 60 Hz ekranda geri çıkar', () => { const m = kur(); const z = kos(m, 8, (_, q) => 34 * q.olcek); assert.ok(m.olcek < 1); kos(m, 60, () => 16.7, z); assert.equal(m.olcek, 1); });
test('30 Hz ekranda çözünürlük boşuna düşmez', () => { const m = kur(); kos(m, 80, () => 33.3); assert.equal(m.olcek, 1); });
