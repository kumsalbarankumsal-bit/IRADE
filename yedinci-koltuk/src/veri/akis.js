// Masa seansının sırası: 2, 12 ve 50 dakikalık oturumlarda ne sorulacak?
import {gelenKartlar, bekleyenHata, bugun} from '../depo.js';
import {yeniKartlar, kartKoltuk, KONU_KART, BY_ID} from './kartlar.js';
import {SORULAR} from './sorular.js';
import {IB, olcu} from './ib.js';
import {VAKALAR} from './vakalar.js';
import {sezonNo} from './sezon.js';
import {radar} from '../radar.js';
import {pozisyonlar} from './pozisyon.js';
const TEMEL_HIZ = ['s:signed', 'l:t0-1', 'l:t0-2', 'l:t0-3', 's:divis', 's:fracop', 'l:t1-1', 'l:t1-3', 's:pct', 's:mul', 'l:t0-4', 'l:t2-1', 'l:t2-2', 'l:t3-1', 's:gcd', 's:lcm', 's:root', 's:conv', 's:explaw', 'l:t3-3', 's:log', 's:arith', 's:geom', 's:trig'];
/** Hız becerileri: önce temeller, iyi gidenler yer açar */
export function hizBecerisi(d) { const s = d.drill?.sk || {}, iyi = k => { const x = s[k]; return x && x.n >= 6 && x.ok / x.n >= .8; }; const acik = TEMEL_HIZ.filter(k => !iyi(k)); return new Set([...acik.slice(0, 7), ...TEMEL_HIZ.filter(iyi)]); }
/** Zayıf konu: vakası bitmiş, soru üreteci olan en düşük konu */
export function zayifKonu(d, haric = []) { const R = radar(d), b = VAKALAR.filter(v => d.vaka[v.kod]?.bitti && !haric.includes(v.kod)).map(v => R.konu.find(k => k.kod === v.kod)).sort((a, c) => a.p - c.p); return b[0]?.kod || null; }
/** Sınav salonundan kısa soru: konularının vakası bitmiş, en az denenmiş, en zayıf konulu Section A tipi */
export function ibSec(d) {
  const b = new Set(VAKALAR.filter(v => d.vaka[v.kod]?.bitti).map(v => v.kod)); if (b.size < 3) return null; const P = Object.fromEntries(radar(d).konu.map(k => [k.kod, k.p])), D = d.sinav?.dolap || {};
  const L = IB.filter(s => s.ib.bolum === 'A').map(s => ({s, k: Object.keys(olcu(s.id).ko)})).filter(x => x.k.every(k => b.has(k))).map(x => ({id: x.s.id, konu: x.s.konu, n: D[x.s.id]?.n || 0, p: Math.min(...x.k.map(k => P[k] ?? 1))}));
  return L.sort((x, y) => x.n - y.n || x.p - y.p)[0] || null;
}
export function soruSec(kod, n) { const l = SORULAR.filter(s => s.konu === kod); return l[n % l.length]?.id; }
/** Tek konuya çalışma: önce kartları, sonra sınav soruları */
export function konuAkis(d, kod) { const l = (KONU_KART[kod] || []).filter(id => BY_ID[id]).sort((a, b) => (d.kart[a]?.due || 0) - (d.kart[b]?.due || 0)).slice(0, 4).map(id => ({tur: 'kart', id, k: kartKoltuk(id)})), s = SORULAR.filter(x => x.konu === kod).length ? [0, 1].map(i => ({tur: 'sinav', id: soruSec(kod, d.tohum + i), k: sezonNo(kod)})) : []; return [...l.slice(0, 2), {tur: 'hiz', k: 5}, ...s.slice(0, 1), ...l.slice(2), ...s.slice(1)]; }
export function akisKur(d, dk) {
  const g = gelenKartlar(d), y = yeniKartlar(d, 6), o = [], kart = id => ({tur: 'kart', id, k: kartKoltuk(id)}), hiz = () => ({tur: 'hiz', k: 5});
  if (dk <= 2) { const l = [...g.slice(0, 3)]; while (l.length < 3 && y.length) l.push(y.shift()); return [kart(l[0]), hiz(), kart(l[1]), hiz(), kart(l[2])].filter(x => x.tur !== 'kart' || x.id); }
  const l = g.slice(0, 7), yn = Math.max(2, 5 - l.length); const Y = y.slice(0, yn); if (d.telgraf.son !== bugun()) o.push({tur: 'telgraf', k: 6});
  const kr = l.map(kart), yk = Y.map(kart); o.push(...kr.slice(0, 3), hiz(), hiz(), ...yk.slice(0, 1), ...kr.slice(3, 5), hiz(), ...yk.slice(1), hiz(), hiz(), ...kr.slice(5)); const h = bekleyenHata(d)[0]; o.push(h ? {tur: 'var', h: h.id, k: 0} : {tur: 'var', arsiv: pozisyonlar(d)[0].i, k: 0});
  const z = zayifKonu(d); if (z) o.push({tur: 'sinav', id: soruSec(z, d.tohum), k: sezonNo(z)}); if (dk >= 50) { const w0 = ibSec(d); if (w0) o.push({tur: 'sinav', id: w0.id, ib: true, k: sezonNo(w0.konu)}); if (z) for (let i = 1; i < (w0 ? 2 : 3); i++) { const w = zayifKonu(d, i === 1 ? [z] : []) || z; o.push({tur: 'sinav', id: soruSec(w, d.tohum + i), k: sezonNo(w)}); } o.push({tur: 'vaka'}); }
  return o.filter(x => x.tur !== 'sinav' || x.id);
}
