import {test} from 'node:test'; import assert from 'node:assert/strict'; import katex from 'katex';
import {SPEED} from '../src/formup/data/drills/speed.js'; import {nextDrill, drillRng, SKILLS} from '../src/formup/lib/drills.js'; import {hesap} from '../src/mat/ifade.js'; import {YOL} from '../src/veri/hizyol.js';
const val = t => { try { const v = hesap(t.replace(/\\%|\^\\circ|\\;|\\ |\\quad/g, '').replace(/\{,\}/g, '.').replace(/\\div/g, '/').replace(/\\,/g, '')); return Number.isFinite(v) ? v : null; } catch { return null; } };
const yakin = (a, b) => Math.abs(a - b) < 1e-3 * Math.max(1, Math.abs(a)) || Math.abs(a - b) < .0051;
const uret = (id, lv, i) => nextDrill({drill: {sk: {[id]: {n: 9, ok: 7, st: 0, lv, ms: 4000, last: 0}}, bloom: '', n: 9}}, drillRng(i * 7919 + lv), [], x => x.id === id);
const L = SPEED.map(s => 's:' + s.id), par = +(process.env.PAR ?? -1), sec = par < 0 ? L : L.filter((_, i) => i % 3 === par);
test('her hız becerisinin yolu var', () => { assert.deepEqual(SPEED.map(s => s.id).filter(k => !YOL[k]), []); });
for (const id of sec) test('yol ' + id, () => {
  let n = 0; for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < 45; i++) { const q = uret(id, lv, i); if (!q) continue; n++; const d = q.opts.find(o => o.ok), yer = `${q.q} → ${d.t} | ${JSON.stringify(q.yol)}`;
    assert.equal(q.opts.filter(o => o.ok).length, 1, yer); assert.ok(q.opts.length >= (id === 's:prime' ? 2 : 3), 'şık az: ' + JSON.stringify(q.opts) + yer); const S = q.opts.map(o => o.t); assert.equal(new Set(S.map(t => t.replace(/\s/g, ''))).size, S.length, yer);
    for (const o of q.opts) { assert.ok(!/undefined|NaN|--|\{0\}\}?$|\{,\}\d{6}/.test(o.t) || id === 's:sci' || (id === 's:conv' && !/undefined|NaN/.test(o.t)), 'şık: ' + o.t + ' ' + yer); katex.renderToString(o.t, {throwOnError: true}); const v = val(o.t); if (!o.ok && v != null && id !== 's:conv' && id !== 's:sci') assert.ok(!(Math.abs(v - (val(d.t) ?? 1e99)) < 1e-9), 'eş değer şık ' + o.t + ' ' + yer); }
    if (id === 's:conv' && lv < 3) { const f = q.q.match(/(\d+)\}\{(\d+)/); assert.ok(yakin(val(d.t), f[1] / f[2] * (lv === 2 ? 100 : 1)), yer); } if (id === 's:sci' && lv < 3) assert.ok(Math.abs(val(d.t) / val(q.q.replace(/\$| = \?/g, '')) - 1) < 1e-6, yer);
    assert.ok(q.yol.length >= 1, 'yol yok: ' + yer); let var1 = false; const c = val(d.t);
    for (const [t, a] of q.yol) { assert.ok(!/undefined|NaN/.test(t + a), yer); katex.renderToString(t, {throwOnError: true}); for (const b of t.split(/\\quad|,\\ /)) { const v = b.replace(/,$/, '').split(/=|\\approx/).map(val).filter(x => x != null); if (/\\approx|\\circ.*\\pi|\\pi.*\\circ|\\(sin|cos|tan) \d+\^/.test(b)) continue; for (let j = 1; j < v.length; j++) assert.ok(yakin(v[0], v[j]), `eşit değil: ${b}  [${v}]  ${yer}`); if (c != null && v.some(x => yakin(x, c))) var1 = true; } }
    if (c != null && !['s:divis', 's:conv', 's:explaw', 's:log', 's:logeq', 's:root', 's:div', 's:prime', 's:trig', 's:cube'].includes(id)) assert.ok(var1, 'cevap yolda yok: ' + yer);
  } assert.ok(n > 60, id + ' yalnız ' + n + ' soru');
});
test('kesir sorularında tanımsız şık yok', () => { for (const k of SKILLS.filter(x => x.src === 'logos')) for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < 12; i++) { const q = uret(k.id, lv, i); if (!q?.L?.secenekler) continue; assert.equal(q.L.secenekler.filter(o => o.dogru).length, 1); for (const o of q.L.secenekler) assert.ok(o.dogru || !/\/0(?!\d)/.test(o.metin), k.id + ' ' + o.metin); } });
