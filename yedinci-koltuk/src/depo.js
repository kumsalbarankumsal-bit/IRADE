// Kayıt: tek nesne, tek dosya. Electron'da koltuk.json, tarayıcıda localStorage.
import {useSyncExternalStore, useRef, useCallback} from 'react';
import {schedule, currentR, DAY, dayStart} from './formup/lib/fsrs.js';
import {applyDrill} from './formup/lib/drills.js';
import {dayKey} from './formup/lib/util.js';
import {BY_ID} from './formup/data/v2/index.js';

/** Küçük depo: al, yaz, dinle, kullan(seçici) */
export function depoKur(ilk) {
  let d = ilk; const D = new Set(); const es = (a, b) => Object.is(a, b) || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => Object.is(x, b[i])));
  const o = {al: () => d, yaz(f) { const y = typeof f === 'function' ? f(d) : f; if (!y) return; d = {...d, ...y}; D.forEach(g => g()); }, sifirla(y) { d = y; D.forEach(g => g()); }, dinle: g => (D.add(g), () => D.delete(g)),
    kullan(sec = x => x) { const son = useRef(); const al = useCallback(() => { const y = sec(d); return son.current !== undefined && es(son.current, y) ? son.current : (son.current = y); }, [sec]); return useSyncExternalStore(o.dinle, al); }};
  return o;
}
export const BOS = {surum: 1, kur: null, vaka: {}, kart: {}, drill: {}, disli: {}, hata: [], kanit: {}, gun: {}, telgraf: {cozulen: {}, son: null}, kasa: {}, kasalar: {}, sezon: 0, pozisyon: {}, kitap: {}, dosya: {}, kapsul: null, kapanis: null, tanitim: null, rutbe: null, ayar: {ses: true, muzik: true, perde: false, yalin: false, safak: true, boyut: 1.25, koyu: false, duzey: 1}, settings: {unlockAll: true}, canli: null, sinav: {acik: null, kayit: [], dolap: {}, kendi: []}, tohum: 1};
export const depo = depoKur(BOS);
const ANA = typeof window !== 'undefined' ? window.koltuk : null, AD = 'yedinci-koltuk';
let zaman = null, hazir = false;
const kaydet = () => { if (!hazir) return; clearTimeout(zaman); zaman = setTimeout(hemenKaydet, 350); };
export function hemenKaydet() { if (!hazir) return; clearTimeout(zaman); const s = JSON.stringify(depo.al()); if (ANA?.kaydet) ANA.kaydet(s); else try { localStorage.setItem(AD, s); } catch { /* dolu olabilir */ } }
export async function depoAc() { let s = null; try { s = ANA?.oku ? await ANA.oku() : localStorage.getItem(AD); } catch { /* ilk açılış */ } let v = null; if (s) try { v = JSON.parse(s); } catch { v = null; } depo.sifirla({...BOS, ...(v || {}), ayar: {...BOS.ayar, ...(v?.ayar || {})}, settings: BOS.settings}); hazir = true; depo.dinle(kaydet); if (typeof window !== 'undefined') addEventListener('beforeunload', hemenKaydet); return depo.al(); }

const simdi = () => Date.now();
export const bugun = () => dayKey(simdi());
/** Cumartesi: sınav provası günü. Bugün bir kâğıt bitirildiyse iş tamam */
export const provaGunu = d => new Date(simdi()).getDay() === 6 && !d.sinav.acik && !d.sinav.kayit.some(k => dayKey(k.bitis) === bugun());
/** Günlük sayaçlar */
export function say(o) { depo.yaz(d => { const k = bugun(), g = d.gun[k] || {sn: 0, soru: 0, dogru: 0, satir: 0}; const y = {...g}; for (const a in o) y[a] = (y[a] || 0) + o[a]; return {gun: {...d.gun, [k]: y}}; }); }
/** Konu kanıtı: a doğru puan, b kaçan puan. Ağırlık: sınav 1, rehberli .35, hız .12 */
export function kanitEkle(konu, a, b, ag = 1) { depo.yaz(d => { const x = d.kanit[konu] || {a: 0, b: 0, son: 0}, f = Math.pow(.5, (simdi() - (x.son || simdi())) / DAY / 90); return {kanit: {...d.kanit, [konu]: {a: x.a * f + a * ag, b: x.b * f + b * ag, son: simdi()}}}; }); }
/** Kart notu (1–4), FSRS */
export function kartNotu(id, g) { depo.yaz(d => ({kart: {...d.kart, [id]: schedule(d.kart[id] || null, g, simdi(), .9)}})); const bk = BY_ID[id]?.bk; if (bk && bk !== '0.0') kanitEkle(bk, g > 1 ? 1 : 0, g > 1 ? 0 : 1, .15); say({soru: 1, dogru: g > 1 ? 1 : 0}); }
export function kartAc(ids) { depo.yaz(d => { const k = {...d.kart}; ids.forEach((id, i) => { if (!k[id]) k[id] = schedule(null, 3, simdi() - DAY * .2, .9, {fuzz: false}); }); return {kart: k}; }); }
export const gelenKartlar = d => { const s = dayStart(simdi()) + DAY; return Object.entries(d.kart).filter(([id, p]) => BY_ID[id] && p.due < s).sort((a, b) => a[1].due - b[1].due).map(x => x[0]); };
export const guc = (d, id) => d.kart[id] ? currentR(d.kart[id], simdi()) : 0;
/** Hız sorusu sonucu */
export function drillNotu(q, ok, ms) { depo.yaz(d => ({drill: applyDrill(d, q, ok, ms)})); say({soru: 1, dogru: ok ? 1 : 0}); }
/** VAR Odası: hata kaydı. Aynı soru tohumu yedi gün sonra farklı sayılarla geri gelir. */
/** Aynı konuda aynı türden açık bir pozisyon varsa yenisi açılmaz, onun sayacı artar */
export function hataYaz(h) { depo.yaz(d => { const e = d.hata.find(x => x.durum !== 'kapandi' && x.konu === h.konu && x.tur === h.tur); if (e) return {hata: [{...e, ...h, ...(h.tex ? {} : {tex: e.tex, mesaj: e.mesaj, soruId: e.soruId}), t: simdi(), n: (e.n || 1) + 1, durum: 'acik', due: simdi()}, ...d.hata.filter(x => x !== e)]}; return {hata: [{id: 'h' + simdi().toString(36) + Math.random().toString(36).slice(2, 5), t: simdi(), n: 1, durum: 'acik', due: simdi(), ...h}, ...d.hata].slice(0, 400)}; }); }
export function hataGuncelle(id, o) { depo.yaz(d => ({hata: d.hata.map(h => h.id === id ? {...h, ...o} : h)})); }
export const bekleyenHata = d => d.hata.filter(h => h.durum !== 'kapandi' && h.due <= simdi());
/** Bir sonraki soru tohumu: aynı sayılar geri gelmesin */
let _toh = 0;
export function tohumAl() { _toh = Math.max(_toh, depo.al().tohum) + 1; const t = _toh; queueMicrotask(() => { if (depo.al().tohum < t) depo.yaz({tohum: t}); }); return (t * 2654435761 >>> 0) % 1000003 + 1; }
/** Kasa kaydı: birinci sezonunki eski yerinde durur, ötekiler kasalar altında */
export const kasaAl = (d, s = d.sezon || 0) => s ? d.kasalar?.[s] || {} : d.kasa;
export const kasaYaz = (s, f) => depo.yaz(d => { const y = {...kasaAl(d, s), ...f(kasaAl(d, s))}; return s ? {kasalar: {...d.kasalar, [s]: y}} : {kasa: y}; });
