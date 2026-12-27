// IB kâğıtları: soru kütüphanesi ve kâğıt kurucu.
// Biçim gerçek sınavın biçimi (80 puan, 90 dakika, A bölümü kısa, B bölümü uzun); soruların hepsi özgün.
import {SORU, soruUret, zarKur} from './sorular.js';
import {SEHIR} from './sehirler.js';
import {IB1A} from './ib/a1.js';
import {IB1B} from './ib/b1.js';
import {IB1Bb} from './ib/b1b.js';
import {IB2A} from './ib/a2.js';
import {IB2B} from './ib/b2.js';
import {IB2Bb} from './ib/b2b.js';
import {IBEK} from './ib/ek.js';
export const IB = [...IB1A, ...IB1B, ...IB1Bb, ...IB2A, ...IB2B, ...IB2Bb, ...IBEK];
for (const s of IB) SORU[s.id] = s;

/** Puan başına süre: 90 dakika / 80 puan */
export const DKP = 1.125;
export const OKUMA = 5 * 60;
export const TUR = {tam: {ad: 'Tam kâğıt', en: 'Paper', puan: 80}, A: {ad: 'Yalnız A bölümü', en: 'Section A', puan: 40}, B: {ad: 'Yalnız B bölümü', en: 'Section B', puan: 0}};
/** Konuların bir kâğıttaki payı (80 puan üzerinden). Son yılların kâğıtlarını sayan incelemelerin ortalamasına yakın. */
const HEDEF = {1: [16, 12, 14, 14, 24], 2: [14, 8, 18, 22, 18]};

const OL = new Map();
/** Bir soru tipinin puanı ve puanın konulara dağılımı; tohumdan bağımsızdır */
export function olcu(id) {
  let o = OL.get(id); if (o) return o; const q = soruUret(id, 1); o = {id, top: q.puanTop, al: [0, 0, 0, 0, 0], ko: {}, parca: q.parca.length};
  for (const p of q.parca) { const k = p.konu || q.konu; o.al[SEHIR[k].alan] += p.puan.length; o.ko[k] = (o.ko[k] || 0) + p.puan.length; }
  o.ana = o.al.indexOf(Math.max(...o.al)); OL.set(id, o); return o;
}
/** İki soru aynı kazanımı ne kadar yokluyor? */
const ortusme = (a, b) => { let t = 0; for (const k in a.ko) if (b.ko[k]) t += Math.min(a.ko[k], b.ko[k]); return t; };
const havuz = (kagit, bolum) => IB.filter(s => s.ib.kagit === kagit && s.ib.bolum === bolum).map(s => s.id);

/**
 * Tohumlu kâğıt: aynı tohum aynı kâğıdı verir.
 * gecmis: son kâğıtlarda çıkan tiplerin listeleri, en yenisi başta; sonuncudakiler hiç gelmez, öncekiler geri plana atılır.
 * @returns {{kagit, tur, tohum, top, dk, sorular:[{id, tohum, bolum, puan}]}}
 */
export function kagitKur({kagit = 1, tur = 'tam', tohum = 1, gecmis = []}) {
  const z = zarKur((tohum * 7919 + kagit * 131 + tur.charCodeAt(0)) >>> 0), son = new Set(gecmis[0] || []), A = havuz(kagit, 'A').filter(x => !son.has(x)).map(olcu), B = havuz(kagit, 'B').filter(x => !son.has(x)).map(olcu), ceza = {};
  gecmis.slice(1, 9).forEach((l, i) => l.forEach(id => { ceza[id] = Math.max(ceza[id] || 0, [90, 44, 26, 18, 12, 8, 6, 4][i]); }));
  const al = (l, n) => { const k = [...l], o = []; while (o.length < n && k.length) o.push(k.splice(Math.floor(z() * k.length), 1)[0]); return o; };
  let en = null; const N = tur === 'B' ? 700 : 3600;
  for (let i = 0; i < N; i++) {
    const b = tur === 'A' ? [] : al(B, 3), bt = b.reduce((t, x) => t + x.top, 0);
    if (b.length) { if (new Set(b.map(x => x.ana)).size < 3 || !b.some(x => kagit === 1 ? x.al[4] > 5 : x.al[3] > 5) || (tur === 'B' && (bt < 40 || bt > 46))) continue; }
    let a = []; if (tur !== 'B') { const ist = (tur === 'A' ? 40 : 80) - bt, n = tur === 'A' && z() < .35 && kagit === 1 ? 7 : 6; a = al(A, n - 1); const kal = ist - a.reduce((t, x) => t + x.top, 0), u = A.filter(x => x.top === kal && !a.includes(x)); if (!u.length) continue; a.push(u[Math.floor(z() * u.length)]); }
    const H = [...a, ...b], T = H.reduce((t, x) => t + x.top, 0), say = [0, 0, 0, 0, 0]; let p = 0;
    for (const x of H) { x.al.forEach((v, k) => { say[k] += v; }); p += ceza[x.id] || 0; }
    say.forEach((v, k) => { const f = v - HEDEF[kagit][k] * T / 80; p += tur === 'B' ? 0 : f * f * .8; if (tur === 'tam' && v < 5) p += 60; });
    for (let j = 0; j < H.length; j++) for (let k = 0; k < j; k++) p += ortusme(H[j], H[k]) ** 2 * 1.4;
    p += z() * 12; if (!en || p < en.p) en = {p, a, b};
  }
  const zor = x => SORU[x.id].zorluk, s1 = en.a.map(x => [x, zor(x) + z() * .8]).sort((p, q) => p[1] - q[1]).map(x => x[0]), s2 = en.b.map(x => [x, zor(x) + (x.ana === 4 ? 1.6 : 0) + z() * .8]).sort((p, q) => p[1] - q[1]).map(x => x[0]);
  const sorular = [...s1.map(x => [x, 'A']), ...s2.map(x => [x, 'B'])].map(([x, bolum]) => ({id: x.id, tohum: Math.floor(z() * 1e6) + 1, bolum, puan: x.top})), top = sorular.reduce((t, x) => t + x.puan, 0);
  return {kagit, tur, tohum, top, dk: Math.round(top * DKP), sorular};
}
/** Kâğıdın konu dağılımı, puan olarak */
export const dagilim = l => l.reduce((t, s) => { olcu(s.id).al.forEach((v, i) => { t[i] += v; }); return t; }, [0, 0, 0, 0, 0]);
