// Sınav defteri: kâğıdı kurar, yazılan satırları okur, puanı toplar, sonucu kaydeder. Ekranla ilgisi yoktur; testleri test/defter.test.mjs içinde.
import {kagitKur, olcu, OKUMA, DKP} from './veri/ib.js';
import {soruUret} from './veri/sorular.js';
import {SEHIR} from './veri/sehirler.js';
import {denetle} from './mat/denetim.js';
import {onar, ustenCikar} from './mat/tus.js';
import {depo, tohumAl, kanitEkle, hataYaz, say, hemenKaydet} from './depo.js';
import {notu, SINIR} from './radar.js';

export const HARF = 'abcdefgh';
/** Kâğıt üstünde kaçan puanın sebebi: ilk dördü VAR odasına da gider */
export const NEDEN = [['isaret', 'İşaret'], ['islem', 'İşlem'], ['formul', 'Formül'], ['yuvarlama', 'Yuvarlama'], ['okuma', 'Soruyu yanlış okudum'], ['fikir', 'Nereden başlayacağımı bilemedim'], ['sure', 'Süre yetmedi']];
/** Kullanıcının PDF'inden gelen soru: metni resimdir, puanının M/A/R dağılımı bilinmez */
const KS = new WeakMap(); function kendiSoru(k, puan) { let q = KS.get(k); if (!q || q.puanTop !== puan || q.konu !== k.konu) KS.set(k, q = {id: 'kendi', kendi: k, konu: k.konu, puanTop: puan, ib: {ad: SEHIR[k.konu].konu}, parca: [{konu: k.konu, en: '', tr: '', cozum: [], puan: Array.from({length: puan}, () => ({tur: 'X1', ad: ''}))}]}); return q; }
const SB = new Map();
/** Aynı kâğıdın soruları her çizimde yeniden üretilmesin */
export function soruAl({id, tohum, kendi, puan}) { if (kendi) return kendiSoru(kendi, puan); const k = id + '#' + tohum; if (!SB.has(k)) { if (SB.size > 120) SB.clear(); SB.set(k, soruUret(id, tohum)); } return SB.get(k); }
export const sinavYaz = o => depo.yaz(d => ({sinav: {...d.sinav, ...(typeof o === 'function' ? o(d.sinav) : o)}}));

export function yeniKagit({kagit = 1, tur = 'tam', mod = 'kagit'}) {
  const g = depo.al().sinav.kayit.filter(x => x.kagit === kagit && !x.kendi).map(x => x.sorular.map(s => s.id)), k = kagitKur({kagit, tur, tohum: tohumAl(), gecmis: g});
  return acKagit({...k, mod});
}
const acKagit = k => { const acik = {...k, kimlik: 'k' + Date.now().toString(36), t: Date.now(), asama: 'okuma', gecen: {okuma: 0, yazma: 0}, okuma: OKUMA, aktif: 0, bayrak: [], sure: {}, cevap: {}, puan: {}, neden: {}, bakilan: {}, ara: 0}; sinavYaz({acik}); return acik; };
/** Kendi kâğıdında seçili sorular: sayı, puan ve süre. Kâğıt eksiksizse kapaktaki süre, değilse puan başına 1,125 dakika */
export function kendiOzet(b) { const L = b.sorular.filter(q => q.sec !== false), top = L.reduce((t, q) => t + q.puan, 0); return {L, n: L.length, top, dk: L.length === b.sorular.length && b.dk ? b.dk : top === 80 ? 90 : Math.max(5, Math.round(top * DKP))}; }
/** Kendi PDF'inden sınav. b: {id, ad, kagit, dk, x, sorular: [{no, puan, bolum, konu, kutu, sec}], anahtar} */
export function kendiSinav(b) {
  const {L, top, dk} = kendiOzet(b), an = no => b.anahtar?.find(a => a.no === no)?.kutu || null;
  return acKagit({kagit: b.kagit, tur: top === 80 ? 'tam' : 'kendi', tohum: 0, top, dk, mod: 'kagit', kendi: b.id, ad: b.ad, sorular: L.map(q => ({id: 'kendi', tohum: 0, bolum: q.bolum, puan: q.puan, kendi: {id: b.id, no: q.no, konu: q.konu, kutu: q.kutu, x: b.x, an: an(q.no), anId: b.anId || b.id}}))});
}
/** Kendi kâğıtlarının listesi */
export const kendiYaz = b => sinavYaz(s => ({kendi: [b, ...(s.kendi || []).filter(x => x.id !== b.id || x.sira !== b.sira)].slice(0, 60)}));
export const kendiSil = b => sinavYaz(s => ({kendi: (s.kendi || []).filter(x => !(x.id === b.id && x.sira === b.sira))}));
/** Bir satırı oku: tuş hataları onarılır, üstten çıkmamış imleç düzeltilir, sonra denetlenir */
export function satirOku(ham, p, onceki = []) {
  const t = onar(ham || ''); if (!t.trim()) return null; let r = denetle(t, p, onceki);
  if (r.durum === 'yanlis' || r.durum === 'okunmadi') for (const [y, not] of ustenCikar(t)) { const q = denetle(y, p, onceki); if (q.durum === 'ok' || q.durum === 'son') { r = {...q, mesaj: q.mesaj || not}; break; } }
  return r;
}
/** Bir şıkkın bütün satırları. L: [{t, c}] (c: üstü çizili, okunmaz) → satır satır sonuç ve kazanılan puanların dizini */
export function parcaOku(p, L = []) {
  const ast = [], puan = new Set(), satir = [];
  for (const x of L) { if (x.c) { satir.push({t: x.t, c: true, puan: []}); continue; } const r = satirOku(x.t, p, ast); if (!r) continue; const y = {t: x.t, tex: r.tex || x.t, durum: r.durum, puan: [], mesaj: r.mesaj, tur: r.hata?.tur, htex: r.hata?.tex};
    if (r.durum === 'ok' || r.durum === 'son') { ast.push(r.ast); y.puan = (r.puan || []).filter(i => !puan.has(i)); y.puan.forEach(i => puan.add(i)); } satir.push(y); }
  return {satir, puan: [...puan].sort((a, b) => a - b)};
}
/** Ekranda yazılan kâğıdı baştan sona puanla */
export function otoPuan(k) { const puan = {}, oku = {}; k.sorular.forEach((s, i) => soruAl(s).parca.forEach((p, j) => { const L = k.cevap[i + '.' + j]; if (!L?.length) return; const r = parcaOku(p, L); oku[i + '.' + j] = r.satir; puan[i + '.' + j] = r.puan; })); return {puan, oku}; }

/** Kâğıdın dökümü: soru, konu, alan ve puan türü bakımından */
export function ozetle(k) {
  const alan = [0, 1, 2, 3, 4].map(() => [0, 0]), kacan = {M: 0, A: 0, R: 0, X: 0}, konu = {};
  const Q = k.sorular.map((s, i) => { const q = soruAl(s); let al = 0, top = 0; const P = q.parca.map((p, j) => { const v = k.puan[i + '.' + j] || [], ko = p.konu || q.konu, a = SEHIR[ko].alan; al += v.length; top += p.puan.length; alan[a][0] += v.length; alan[a][1] += p.puan.length; const y = konu[ko] ??= [0, 0]; y[0] += v.length; y[1] += p.puan.length; p.puan.forEach((x, z) => { if (!v.includes(z)) kacan[x.tur[0]]++; }); return {konu: ko, al: v.length, top: p.puan.length}; }); return {i, id: s.id, ad: q.ib?.ad || '', bolum: s.bolum, konu: q.konu, al, top, sn: k.sure[i] || 0, P}; });
  const al = Q.reduce((t, q) => t + q.al, 0), top = Q.reduce((t, q) => t + q.top, 0); return {Q, alan, konu, kacan, al, top, yuzde: top ? al / top * 100 : 0};
}
/** Not ve bir üst nota kalan puan */
export function notSonuc(al, top) { const y = top ? al / top * 100 : 0, n = notu(y), u = SINIR.find(x => x[0] === n + 1); return {not: n, yuzde: y, ust: u ? {not: n + 1, puan: Math.max(1, Math.ceil(u[1] / 100 * top - 1e-9) - al)} : null}; }

/** Kâğıdı kapat: kanıt radara, hatalar VAR odasına, sonuç arşive */
export function kagidiKapat(k) {
  const o = ozetle(k), ag = k.mod === 'ekran' ? 1 : .85;
  for (const [ko, [a, t]] of Object.entries(o.konu)) kanitEkle(ko, a, t - a, ag);
  k.sorular.forEach((s, i) => soruAl(s).parca.forEach((p, j) => { const y = i + '.' + j, or = {konu: p.konu || soruAl(s).konu, soruId: s.id, tohum: s.tohum, parca: j, sinav: true}, gor = new Set();
    if (k.mod === 'ekran') { for (const x of k.oku?.[y] || []) if (x.durum === 'yanlis' && !gor.has(x.tur)) { gor.add(x.tur); hataYaz({...or, tur: x.tur || 'islem', tex: x.htex || x.tex, mesaj: x.mesaj}); } }
    else { const n = k.neden[y]; if (n && n !== 'sure' && (k.puan[y] || []).length < p.puan.length) hataYaz({...or, tur: n, tex: '', mesaj: ''}); } }));
  say({sn: Math.round(k.gecen.okuma + k.gecen.yazma), soru: k.sorular.length, dogru: o.Q.filter(q => q.al === q.top).length});
  const {kimlik, kagit, tur, mod, t, dk, gecen, sorular, puan, sure, neden, cevap, ara, kendi, ad} = k, kayit = {kimlik, kagit, tur, mod, t, ...(kendi ? {kendi, ad} : {}), bitis: Date.now(), top: o.top, al: o.al, dk, gecen, sorular, puan, sure, neden, cevap, ara, alan: o.alan, kacan: o.kacan};
  sinavYaz(s => ({acik: null, kayit: [kayit, ...s.kayit.map((x, i) => i > 4 && x.cevap ? {...x, cevap: undefined} : x)].slice(0, 80)})); hemenKaydet(); return kayit;
}
/** Soru dolabında bir tipin son sonucu */
export const dolapYaz = (id, r) => sinavYaz(s => ({dolap: {...(s.dolap || {}), [id]: {al: r.al, top: r.top, en: Math.max(r.al, s.dolap?.[id]?.en || 0), n: (s.dolap?.[id]?.n || 0) + 1, t: Date.now()}}}));
export {olcu};
