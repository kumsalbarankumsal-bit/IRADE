// Satır denetçisi: bir satır doğru mu, işe yarıyor mu, yanlışsa hatası tam nerede?
import {oku, OkuHatasi, deger, semboller, bilir, gez, donustur, kopya, tex, kapali, basit, acikHesap, bilimsel, dugumSay, islemVar, sayi} from './ifade.js';
const esit = (a, b, t = 1e-9) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= t * Math.max(1e-300, Math.abs(a), Math.abs(b)) + (Math.max(Math.abs(a), Math.abs(b)) < 1e-6 ? 0 : 1e-12);
const sifira = (a, b) => Math.abs(a - b) < 1e-9 && (!a || !b || Math.abs(a) > 1e-6 || Math.abs(b) > 1e-6 || Math.abs(a) < 1e-13 || Math.abs(b) < 1e-13); // 1e-17 ile 0: açı ve integral hesaplarının tozu
/** Toplamın terimleri ne büyüklükte? Birbirini götüren terimlerin yuvarlama tozu buna göre ölçülür */
const olcek = (a, e) => a.t === 'par' ? olcek(a.a, e) : a.t === 'top' ? Math.max(...a.c.map(q => olcek(q.d, e))) : a.t === 'car' ? a.c.reduce((s, q) => q.o === '÷' ? s / Math.abs(deger(q.d, e)) : s * olcek(q.d, e), 1) : a.t === 'kes' ? olcek(a.a, e) / Math.abs(deger(a.b, e)) : Math.abs(deger(a, e));
const goturdu = (A, B, x, y, e) => { if (![A, B].some(q => icinde(q, w => w.t === 'top' && w.c.length > 1))) return false; const k = Math.max(olcek(A, e), olcek(B, e)); return Number.isFinite(k) && Math.abs(x - y) <= 1e-13 * k; };
/** satır, tek ortamda doğru mu? 2: tam doğru, 1: yuvarlamayla doğru, 0: yanlış, -1: hesaplanamadı */
function dogruMu(b, e) {
  if (b.t !== 'bag') return -1; if (b.c.some(x => x.t === 'dem')) return demetDogru(b, e); const v = b.c.map(x => x.t === 's' && x.ad === 'ℝ' ? 0 : deger(x, e)); let s = 2; if (v.some(x => Number.isNaN(x))) return -1;
  const toz = b._toz ??= icinde(b, x => ['fn', 'int', 'snr', 'tur', 'cag'].includes(x.t));
  for (let i = 0; i < b.o.length; i++) { const x = v[i], y = v[i + 1], o = b.o[i]; if (o === '∈') continue;
    if (o === '=' || o === '≈') { if (esit(x, y) || (toz && sifira(x, y)) || goturdu(b.c[i], b.c[i + 1], x, y, e)) continue; const ond = ondalikVar(b.c[i]) || ondalikVar(b.c[i + 1]); if ((ond || o === '≈') && yuvarlamaMi(b.c[i], b.c[i + 1], x, y, o === '≈')) { s = 1; continue; } return 0; }
    const ok = o === '<' ? x < y : o === '>' ? x > y : o === '≤' ? x <= y + 1e-12 : o === '≥' ? x >= y - 1e-12 : !esit(x, y); if (!ok) return 0; } return s;
}
const demetDogru = (b, e) => { let s = 2; const D = b.c.filter(x => x.t === 'dem').map(x => x.c), n = D[0].length, ad = b.c.find(x => x.t === 's'), H = ad && e[ad.ad]; if (Array.isArray(H)) D.push(H.map(sayi)); if (D.some(x => x.length !== n)) return 0; for (let i = 1; i < D.length; i++) for (let j = 0; j < n; j++) { const x = deger(D[0][j], e), y = deger(D[i][j], e); if (Number.isNaN(x) || Number.isNaN(y)) return -1; if (!esit(x, y)) { if (yuvarlamaMi(D[0][j], D[i][j], x, y, false)) s = 1; else return 0; } } return D.length > 1 ? s : 0; };
const ondalikVar = a => { let v = false; gez(a, x => { if (x.t === 'n' && (/\./.test(x.h) || x.v >= 100)) v = true; }); return v; };
/** Elle yazılmış bir ondalık, gerçek değerin yuvarlanmışı mı? (en az 3 anlamlı basamak) */
function yuvarlamaMi(A, B, x, y, yak) { let tamLit = false; const g = Math.abs(x - y) / Math.max(1e-300, Math.abs(x), Math.abs(y)); const lit = [A, B].map((q, i) => { while (q.t === 'par' || q.t === 'der') q = q.a; let s = q; if (q.t === 'top' && q.c.length === 1) s = q.c[0].d; while (s.t === 'par' || s.t === 'der') s = s.a; if (s.t === 'n') return {h: s.h, v: i ? y : x, d: i ? x : y, o: i ? A : B}; const bl = bilimsel(q); return bl ? {h: bl.h, kat: 10 ** bl.k, v: i ? y : x, d: i ? x : y} : null; }).filter(Boolean);
  // yazılan sayının kendi son basamağı kadar pay: 765 yerine 768 olmaz, 1647,01 yerine 1650 olur
  for (const l of lit) { const on = l.h.includes('.'), anl = l.h.replace('.', '').replace(/^0+/, '').length, bir = (l.kat || 1) * (on ? 10 ** -l.h.split('.')[1].length : 10 ** Math.max(0, Math.min(/0*$/.exec(l.h)[0].length, anl - 3))); if (Math.abs(l.v - l.d) <= bir * .5000001 && anl >= (yak ? 1 : 3)) return true; if (!on && !l.kat && !(noktaVar(l.o) && semboller(l.o).size)) tamLit = true; } // 32 = 2,17σ: tam sayı burada yuvarlanmış bir sonuç değil, denklemin öbür yanı
  return !tamLit && g < .0045 && (noktaVar(A) || noktaVar(B)); }
const noktaVar = a => { let v = false; gez(a, x => { if (x.t === 'n' && x.h.includes('.')) v = true; }); return v; };
const icinde = (a, f) => { let v = false; gez(a, x => { if (f(x)) v = true; }); return v; };
const hepsi = (b, E) => { let m = 2; for (const e of E) { const d = dogruMu(b, e); if (d <= 0) return d; m = Math.min(m, d); } return m; };
const tek = x => { while (x.t === 'par') x = x.a; return x; };

/* ---------- dünyalar: satırın sınandığı ortamlar ---------- */
const uclar = l => l.flatMap(([a, b]) => { const s = Number.isFinite(a) ? a : Number.isFinite(b) ? b - 9 : -7, t = Number.isFinite(b) ? b : s + 9, w = t - s; return [.137, .5, .83].map(k => s + w * k); });
/** Sorunun ortamları. kok: satır köklerin her birinde sınanır; ic: çözüm aralığının içinden örnekler */
export function dunya(soru) {
  if (soru._d) return soru._d; const H = soru.hedef || {}, B = soru.bil, f = typeof B === 'function' ? B : v => ({...(Array.isArray(B) ? B[0] : B), [H.s]: v}); let W;
  if (H.tur === 'kokler') W = [{tur: 'kok', s: H.s, E: [...H.v, ...(H.ele || [])].map(v => f(v))}];
  else if (H.tur === 'aralik') { const us = [...new Set(H.v.flatMap(x => [x[0], x[1]]).filter(Number.isFinite))]; W = [{tur: 'ic', s: H.s, E: uclar(H.v).map(v => f(v))}, ...(us.length ? [{tur: 'kok', s: H.s, E: us.map(v => f(v))}] : [])]; if (H.tek != null) W.push({E: [f(H.tek)]}); }
  else W = [{E: Array.isArray(B) ? B : [B]}];
  for (const b of soru.baska || []) W.push({E: Array.isArray(b) ? b : [b]});
  for (const w of W) if (soru.aci === 'd') w.E = w.E.map(e => ({...e, '°': 1}));
  Object.defineProperty(soru, '_d', {value: W, enumerable: false, configurable: true}); return W;
}
/** Belirsiz integralli satır: iki taraf arasındaki fark sabit mi? C yazılmış mı? */
function sabitFark(b, E) {
  const var1 = x => icinde(x, q => q.t === 'bint'), bilinmez = x => icinde(x, q => q.t === 'cag' || (q.t === 's' && /^(y|[FfgsvaAVP]|C|c)$/.test(q.ad))); for (let i = 0; i < b.o.length; i++) { if (b.o[i] !== '=' && b.o[i] !== '≈') return 0; const p = b.c[i], q = b.c[i + 1]; if (!var1(p) && !var1(q)) { const m = hepsi({t: 'bag', id: 0, c: [p, q], o: ['=']}, E); if (m < 1) return m; continue; } const f = E.map(e => deger(p, e) - deger(q, e)); if (f.some(Number.isNaN)) return -1; const ol = Math.max(1, ...E.map(e => Math.abs(deger(p, e)))); if (Math.max(...f) - Math.min(...f) > 1e-7 * ol) return 0; if ((var1(p) !== var1(q)) && !bilinmez(var1(p) ? q : p)) return -2; } return 2;
}
/** Tek parça, bir değişkende doğrusal ya da "sin x = …" gibi tek işlevli mi? Öyleyse tek bir kökü anlatabilir */
const tekil = (b, s, e) => { if (b.o.length !== 1) return false; const f = x => deger(b.c[0], {...e, [s]: x}) - deger(b.c[1], {...e, [s]: x}), k = [.31, 1.31, 2.31].map(f); if (k.every(Number.isFinite) && Math.abs(k[0] - 2 * k[1] + k[2]) < 1e-9 && Math.abs(k[0] - k[1]) > 1e-12) return true; const l = tek(b.c[0]); return !semboller(b.c[1]).has(s) && (['fn', 'us', 'cag', 'mut', 's', 'ln', 'log'].includes(l.t) || (l.t === 'car' && l.c.filter(q => semboller(q.d).has(s)).length === 1 && ['fn', 'us', 'cag'].includes(tek(l.c.find(q => semboller(q.d).has(s)).d).t))); };
const PM = x => icinde(x, q => q.t === 'top' && q.c.some(w => typeof w.i === 'string'));
/** Bir parçanın doğru olduğu köklerin dizini; -1 hesaplanamadı */
function kokleri(b, w) { const r = new Set(); let ok = 2, nan = 0; const P = PM(b) ? [1, -1] : [0]; for (const s of P) { let var1 = false; w.E.forEach((e, i) => { const d = dogruMu(b, s ? {...e, '±': s} : e); if (d < 0) nan++; if (d >= 1) { r.add(i); var1 = true; ok = Math.min(ok, d); } }); if (!var1) return {r: new Set(), ok: nan === w.E.length * P.length ? -1 : 0}; } return {r, ok}; }
/** Satırı bütün dünyalarda dene: {d, eksik?} */
function dene(b, W) {
  let en = {d: -1}; const L = b.t === 'lis' ? b.c : [b];
  for (const w of W) { let r;
    if (w.tur === 'kok') { const K = L.map(x => x.t === 'bag' ? kokleri(x, w) : {r: new Set(), ok: 0}), bir = new Set(K.flatMap(k => [...k.r])), tum = bir.size === w.E.length; if (K.some(k => k.ok < 1)) r = {d: Math.min(...K.map(k => k.ok))}; else { const iyi = L.every((x, i) => K[i].r.size === w.E.length || PM(x) || tekil(x, w.s, w.E[0])); r = iyi ? {d: Math.min(...K.map(k => k.ok)), eksik: !tum} : {d: 0}; } }
    else if (w.tur === 'ic') { if (L.length > 1) r = {d: w.E.every(e => L.some(x => x.t === 'bag' && dogruMu(x, e) >= 1)) ? 2 : 0}; else r = {d: hepsi(b, w.E)}; }
    else if (b.t === 'lis') { const m = Math.min(...L.map(x => x.t === 'bag' ? hepsi(x, w.E) : 0)); r = {d: m}; }
    else if (b.t === 'bag' && icinde(b, x => x.t === 'bint')) { const m = sabitFark(b, w.E); r = m === -2 ? {d: 0, sabit: true} : {d: m}; }
    else r = {d: PM(b) ? Math.max(...[1, -1].map(s => hepsi(b, w.E.map(e => ({...e, '±': s}))))) : hepsi(b, w.E)};
    if (r.d >= 1) return {...r, w}; if (r.d > en.d || r.sabit) en = {...r, w}; }
  return en;
}

/* ---------- teşhis: tek bir düzeltmeyle satır doğru oluyor mu? ---------- */
const TUR = {
  isaret: {ad: 'İşaret', p: 1}, parantez: {ad: 'Eksi ve parantez', p: 1.5}, ic: {ad: 'Parantezin içi ve dışı', p: 1.4}, us: {ad: 'Üs', p: 2.4}, birfark: {ad: 'n mi, n − 1 mi?', p: 2}, yuzde: {ad: 'Yüzdeyi çevirme', p: 2.2}, ters: {ad: 'Ters işlem', p: 3}, kesir: {ad: 'Pay ile payda', p: 2.8}, payda: {ad: 'Yanlış payda', p: 3}, log: {ad: 'Logaritma kuralı', p: 2.6}, dagitma: {ad: 'Dağıtma', p: 2.7}, on: {ad: '10’un kuvveti', p: 2.3}, trig: {ad: 'sin, cos, tan', p: 1.6}, aci: {ad: 'Derece ve radyan', p: .9}, sinir: {ad: 'Sınırların sırası', p: 1.2}, turev: {ad: 'Türev kuralı', p: 2.1}, sabit: {ad: '+C', p: .8}, yarim: {ad: '½ çarpanı', p: 3.4}, tuzak: {ad: 'Bilinen tuzak', p: 0}, islem: {ad: 'İşlem', p: 9}, formul: {ad: 'Formül', p: 5}, yuvarlama: {ad: 'Yuvarlama', p: 5},
};
export const HATA_TUR = TUR;
/** Hata türünün adı; sınav kâğıdında elle seçilen sebepler de burada */
export const hataAd = t => TUR[t]?.ad || {sira: 'İşlem sırası', okuma: 'Soruyu yanlış okumak', fikir: 'Nereden başlanacağı'}[t] || 'İşlem';
const DE = (t, o) => ({t, id: -1, ...o});
const TRIG = {sin: ['cos', 'tan'], cos: ['sin', 'tan'], tan: ['sin', 'cos'], arcsin: ['arccos', 'arctan'], arccos: ['arcsin', 'arctan'], arctan: ['arcsin', 'arccos']};
function* duzeltmeler(kok, e0) {
  // her düzeltme: ağacın kopyası üzerinde tek yer değişir; hata düğümü asıl ağaçtaki id ile bildirilir
  const L = []; gez(kok, (x, u) => L.push([x, u])); const turevli = !!(e0 && ("f'" in e0 || 'dy/dx' in e0 || "y'" in e0));
  const onUs = new Set(), us = new Set(); for (const [x] of L) if (x.t === 'us') { gez(x.b, q => us.add(q.id)); if (x.a.t === 'n' && x.a.v === 10) gez(x.b, q => onUs.add(q.id)); }
  const kur = (id, f) => { const k = kopya(kok); let ok = false; const y = x => { if (x.id === id && !ok) { ok = true; return f(x); } return donustur(x, y); }; return y(k); };
  const bir = DE('n', {v: 1, h: '1'}), topla = (d, ek) => DE('par', {a: DE('top', {c: [{i: 1, d}, ek]})});
  for (const [x, u] of L) {
    if (x.t === 'top') for (let i = 0; i < x.c.length; i++) if (typeof x.c[i].i === 'number') yield {tur: 'isaret', id: x.id, terim: i, p: u && u.t === 'us' && u.b === x ? .2 : 0, k: kur(x.id, q => { q.c[i].i *= -1; return q; }), n: x.c.length};
    if (x.t === 'us') { if (x.b.t !== 'top') yield {tur: 'isaret', id: x.b.id, us: true, k: kur(x.id, q => ({...q, b: DE('top', {c: [{i: -1, d: q.b}]})}))};
      const nb = x.a.t === 'par' && x.a.a.t === 'top' && x.a.a.c.length === 1 && x.a.a.c[0].i < 0; if (nb) yield {tur: 'parantez', id: x.id, k: kur(x.id, q => DE('top', {c: [{i: -1, d: DE('us', {a: q.a.a.c[0].d, b: q.b})}]}))};
      yield {tur: 'us', id: x.id, k: kur(x.id, q => DE('car', {c: [{o: '', d: DE('par', {a: q.a})}, {o: '·', d: DE('par', {a: q.b})}]}))}; }
    if (x.t === 'top') for (let i = 0; i < x.c.length; i++) { const d = x.c[i].d; if (x.c[i].i < 0 && d.t === 'us') yield {tur: 'parantez', id: d.id, k: kur(x.id, q => { q.c[i] = {i: 1, d: DE('us', {a: DE('par', {a: DE('top', {c: [{i: -1, d: q.c[i].d.a}]})}), b: q.c[i].d.b})}; return q; })}; }
    // f(x) + 2 ile f(x + 2) karışması
    if (x.t === 'top' && x.c.length > 1) { const j = x.c.findIndex(q => ['cag', 'fn', 'ln', 'log'].includes(q.d.t)); if (j >= 0) for (let i = 0; i < x.c.length; i++) if (i !== j && x.c[i].d.t === 'n') yield {tur: 'ic', id: x.id, terim: i, k: kur(x.id, q => { const f = q.c[j].d, ek = q.c[i]; const yf = {...f, a: topla(f.a, {i: ek.i, d: ek.d})}, c = q.c.filter((w, z) => z !== i).map(w => w.d === f ? {...w, d: yf} : w); return c.length === 1 && c[0].i === 1 ? yf : {...q, c}; })}; }
    if (['cag', 'fn', 'ln', 'log'].includes(x.t)) { const ic = x.a.t === 'par' ? x.a.a : x.a; if (ic.t === 'top' && ic.c.length === 2 && ic.c[1].d.t === 'n') yield {tur: 'ic', id: x.id, k: kur(x.id, q => { const z = q.a.t === 'par' ? q.a.a : q.a; return DE('top', {c: [{i: 1, d: {...q, a: z.c[0].i === 1 ? z.c[0].d : DE('top', {c: [z.c[0]]})}}, z.c[1]]}); })}; }
    if (x.t === 'fn') for (const y of TRIG[x.ad]) yield {tur: 'trig', id: x.id, p: y === 'tan' || y === 'arctan' ? .2 : 0, k: kur(x.id, q => ({...q, ad: y}))};
    if (x.t === 'snr' || x.t === 'int') yield {tur: 'sinir', id: x.id, k: kur(x.id, q => ({...q, a: q.b, b: q.a}))};
    if (x.t === 'n' && Number.isInteger(x.v) && x.v <= 400 && !(u && u.t === 'kok') && !onUs.has(x.id) && !(x.v === 10 && u && u.t === 'us')) for (const f of [-1, 1]) if (x.v + f >= 0) yield {tur: turevli && us.has(x.id) ? 'turev' : 'birfark', id: x.id, p: u && (u.t === 'us' || u.t === 'top' || u.t === 'car') ? 0 : .6, fark: f, k: kur(x.id, q => ({...q, v: q.v + f, h: String(q.v + f)}))};
    if (x.t === 's' && ['n', 'k', 't'].includes(x.ad[0]) && !x.ad.includes('_') && !x.ad.includes('(')) for (const f of [-1, 1]) yield {tur: 'birfark', id: x.id, p: .1, fark: f, k: kur(x.id, q => DE('par', {a: DE('top', {c: [{i: 1, d: q}, {i: f, d: bir}]})}))};
    if (x.t === 'n') { for (const f of [100, .01]) yield {tur: 'yuzde', id: x.id, k: kur(x.id, q => ({...q, v: q.v * f, h: String(q.v * f)}))}; if (x.v > 1 && x.v < 3 && /\./.test(x.h)) for (const f of [.1, 10]) yield {tur: 'yuzde', id: x.id, k: kur(x.id, q => { const v = 1 + (q.v - 1) * f; return {...q, v, h: String(v)}; })}; if (x.v > 1 && x.v < 2) yield {tur: 'isaret', p: .4, id: x.id, k: kur(x.id, q => ({...q, v: 2 - q.v, h: String(2 - q.v)}))}; if (x.v > 0 && x.v < 1) yield {tur: 'isaret', p: .5, id: x.id, k: kur(x.id, q => ({...q, v: 2 - q.v, h: String(2 - q.v)}))}; for (const f of [10, .1, 1000, .001]) yield {tur: 'on', p: Math.abs(Math.log10(f)) > 1 ? .4 : 0, id: x.id, k: kur(x.id, q => ({...q, v: q.v * f, h: String(q.v * f)}))}; }
    if (x.t === 'us' && x.a.t === 'n' && x.a.v === 10 && x.b.t !== 's') for (const f of [-2, -1, 1, 2]) yield {tur: 'on', p: Math.abs(f) > 1 ? .5 : .1, id: x.id, k: kur(x.id, q => ({...q, b: DE('top', {c: [{i: 1, d: DE('par', {a: q.b})}, {i: Math.sign(f), d: sayi(Math.abs(f))}]})}))};
    if (x.t === 'car') for (let i = 1; i < x.c.length; i++) yield {tur: 'ters', id: x.c[i].d.id, k: kur(x.id, q => { q.c[i].o = q.c[i].o === '÷' ? '·' : '÷'; return q; })};
    if (x.t === 'kes') { yield {tur: 'kesir', id: x.id, k: kur(x.id, q => ({...q, a: q.b, b: q.a}))}; }
    if (x.t === 'log' || x.t === 'ln') { const i = x.a.t === 'par' ? x.a.a : x.a; if (i.t === 'top' && i.c.length === 2) yield {tur: 'log', id: x.id, k: kur(x.id, q => { const z = q.a.t === 'par' ? q.a.a : q.a; return DE('top', {c: z.c.map((w, j) => ({i: w.i, d: DE(q.t, {a: w.d, b: q.b})}))}); })}; }
    if (x.t === 'kes' && [x.a.t, x.b.t].every(t => t === 'log' || t === 'ln')) yield {tur: 'log', id: x.id, k: kur(x.id, q => DE('top', {c: [{i: 1, d: q.a}, {i: -1, d: q.b}]}))};
    if (x.t === 'car' && x.c.length === 2 && x.c.every(q => (q.d.t === 'log' || q.d.t === 'ln'))) yield {tur: 'log', id: x.id, k: kur(x.id, q => DE('top', {c: q.c.map(w => ({i: 1, d: w.d}))}))};
  }
  const son = kok.t === 'bag' ? kok.c.at(-1) : null, ad = e0 && ('C' in e0 ? 'C' : 'c' in e0 ? 'c' : null); if (son && ad && !semboller(kok).has(ad)) yield {tur: 'sabit', id: son.id, k: kur(son.id, q => DE('top', {c: [{i: 1, d: q}, {i: 1, d: DE('s', {ad})}]}))};
  if (son && kok.c.length === 2 && kok.o[0] === '=' && !basit(kok.c[0])) for (const f of [.5, 2]) yield {tur: 'yarim', id: son.id, kat: f, k: kur(son.id, q => DE('car', {c: [{o: '', d: sayi(f)}, {o: '·', d: DE('par', {a: q})}]}))};
  // dağıtma: toplamın bir terimi, satırdaki başka bir çarpanla çarpılmamış
  const car = new Map(); for (const [x] of L) { if (x.t === 'n' && x.v > 1 && x.v < 1e4) car.set(x.h, x); if (x.t === 's' && typeof (e0 || {})[x.ad] !== 'function') car.set(x.ad, x); }
  for (const [x] of L) if (x.t === 'top' && x.c.length >= 2) for (let i = 0; i < x.c.length; i++) for (const c of car.values()) yield {tur: 'dagitma', id: x.id, terim: i, p: .3, k: kur(x.id, q => { q.c[i].d = DE('car', {c: [{o: '', d: kopya(c)}, {o: '·', d: DE('par', {a: q.c[i].d})}]}); return q; })};
}
function teshis(b, W, soru) {
  const izin = soru.izin; let en = null; const N = dugumSay(b); if (N > 90) return null; const E0 = W[0].E[0];
  // açı birimi: aynı satır öbür birimde doğruysa suç hesap makinesinin ayarında
  if (icinde(b, x => x.t === 'fn')) { const Z = W.map(w => ({...w, E: w.E.map(e => { const y = {...e}; if (y['°']) delete y['°']; else y['°'] = 1; return y; })})); if (dene(b, Z).d >= 1) return {tur: 'aci', id: b.c?.at(-1)?.id, derece: !!E0['°'], g: 0}; }
  const agir = icinde(b, x => ['int', 'bint', 'snr', 'tur'].includes(x.t)); let n = 0;
  // f''(π/4) = … satırında suç eşitliğin solunda aranmaz: orası sorudan kopya edilir
  const sol = new Set(); if (b.t === 'bag' && b.c.length > 1 && b.o[0] === '=' && b.c[0].t === 'cag') gez(b.c[0], x => { sol.add(x.id); });
  for (const d of duzeltmeler(b, E0)) { if ((izin && !izin.includes(d.tur)) || sol.has(d.id)) continue; const g = TUR[d.tur].p + (d.p || 0); if (en && en.g <= g) continue; if (agir && ++n > 260) break; if (dene(d.k, W).d >= 1) en = {...d, g}; }
  return en;
}
const isaretle = (b, h) => { const k = kopya(b), v = {}; gez(k, x => { if (x.id !== h.id) return; if (h.terim != null && x.t === 'top') x.c[h.terim].v = 'hata'; else v[x.id] = 'hata'; }); return tex(k, {vurgu: v}); };
function hataMetni(h) {
  const nerede = h.us ? 'Üssün işaretine bak.' : 'Turuncu yere bak.';
  return {isaret: h.us ? 'İşaret üste kaybolmuş. ' + nerede : 'Bir işaret ters. ' + nerede, parantez: '−a² ile (−a)² aynı şey değil. Eksi, parantezin içindeyse kare onu yutar.', ic: 'Sayı parantezin yanlış tarafında. İçerideki sayı önce x’e, dışarıdaki sonuca işler.', birfark: 'Bir adım kaymış. Bir şeyi bir fazla ya da bir eksik sayıyorsun.', yuzde: 'Yüzde yerine oturmamış. %5, hesapta 0,05 ya da 1,05 olur.', us: 'Üs çarpma gibi alınmış. 3² demek 3 · 3 demek, 3 · 2 değil.', ters: 'Burada çarpma ile bölme yer değiştirmiş.', kesir: 'Kesir ters dönmüş: pay ile payda yer değiştirmeli.', log: 'Logaritma toplamayı böyle bölmez. Çarpımın logaritması toplamdır, toplamın logaritması değil.', dagitma: 'Dağıtırken bir terim atlanmış. Dışarıdaki çarpan parantezdeki her terime uğrar.', on: '10’un kuvveti kaymış. Virgülün kaç basamak yürüdüğünü yeniden say.',
    trig: 'Yanlış oran seçilmiş. Açının karşısı mı, komşusu mu, bir daha bak: sin karşı/hipotenüs, cos komşu/hipotenüs, tan karşı/komşu.', aci: h.derece ? 'Hesap makinen radyanda kalmış. Bu soru derece istiyor.' : 'Hesap makinen derecede kalmış. Bu soru radyan istiyor.', sinir: 'Sınırlar ters: önce üst sınır, sonra eksi alt sınır.', turev: 'Üs tutmuyor. Türevde bir azalır, integralde bir artar.', sabit: '+C yok. Türevi aynı olan sonsuz fonksiyon var; C hangisi olduğunu söyler.', yarim: h.kat < 1 ? 'Tam iki katını bulmuşsun. Formüldeki ½ kaybolmuş.' : 'Tam yarısını bulmuşsun. Bir 2 çarpanı kaybolmuş.'}[h.tur];
}

/* ---------- hedef yardımcıları ---------- */
const kim = x => tex(x).replace(/\\left|\\right|\s|\\cdot|\\times|\\,/g, '');
const hedefDugum = (H, e) => { if (!H.s) return null; if (H._h) return H._h; const s = H.s in (e || {}) || !/[(\\]/.test(H.s) || /^[PEn]\(/.test(H.s) ? {t: 's', ad: H.s, id: 0} : oku(H.s, e); Object.defineProperty(H, '_h', {value: s, enumerable: false}); return s; };
const hedefMi = (x, H, e) => { const h = hedefDugum(H, e); return !!h && (h.t === 's' ? x.t === 's' && x.ad === h.ad : kim(x) === kim(h)); };
/** x < 3, 2 ≤ x < 5, x ∈ ℝ, x ≠ 3 → aralık listesi; değilse null */
function araliklar(b, s) { if (b.t === 'lis') { const l = b.c.map(x => araliklar(x, s)); return l.every(Boolean) ? l.flat().sort((p, q) => p[0] - q[0]) : null; } if (b.t !== 'bag') return null; const S = x => x.t === 's' && x.ad === s, I = Infinity;
  if (b.c.length === 2) { const [a, c] = b.c, o = b.o[0]; if (S(a) && o === '∈') return c.t === 's' && c.ad === 'ℝ' ? [[-I, I, 0, 0]] : null; if (S(a) && kapali(c) || S(c) && kapali(a)) { const v = deger(S(a) ? c : a), q = S(a) ? o : ({'<': '>', '>': '<', '≤': '≥', '≥': '≤'})[o] || o; return q === '<' ? [[-I, v, 0, 0]] : q === '≤' ? [[-I, v, 0, 1]] : q === '>' ? [[v, I, 0, 0]] : q === '≥' ? [[v, I, 1, 0]] : q === '≠' ? [[-I, v, 0, 0], [v, I, 0, 0]] : null; } return null; }
  if (b.c.length === 3 && S(b.c[1]) && kapali(b.c[0]) && kapali(b.c[2])) { const a = deger(b.c[0]), c = deger(b.c[2]); if ('<≤'.includes(b.o[0]) && '<≤'.includes(b.o[1])) return [[a, c, +(b.o[0] === '≤'), +(b.o[1] === '≤')]]; if ('>≥'.includes(b.o[0]) && '>≥'.includes(b.o[1])) return [[c, a, +(b.o[1] === '≥'), +(b.o[0] === '≥')]]; } return null; }
const yakinSay = (a, b, H) => a === b || (H.tur3 || H.ucab ? Math.abs(a - b) <= .5001 * 10 ** (Math.floor(Math.log10(Math.abs(b) || 1)) - 2) : esit(a, b) || sifira(a, b));
/** 1 ± √6 → 1 + √6 ve 1 − √6 */
const duzle = (q, s) => { const k = kopya(q); gez(k, x => { if (x.t === 'top') x.c.forEach(w => { if (typeof w.i === 'string') w.i = w.i === '∓' ? -s : s; }); }); return k; };
/** Satırdaki kapalı kökler: x = 3 → [0] (H.v içindeki sıra) */
function bulunan(b, H, W, e) { const L = b.t === 'lis' ? b.c : [b], r = new Set(); for (const x of L) if (x.t === 'bag') { const i = x.c.findIndex(q => hedefMi(q, H, e)); if (i < 0) continue; for (const q of x.c) if (!hedefMi(q, H, e)) for (const z of PM(q) ? [duzle(q, 1), duzle(q, -1)] : [q]) if (kapali(z)) { const v = deger(z, e); H.v.forEach((h, j) => { if (yakinSay(v, h, H)) r.add(j); }); (H.ele || []).forEach((h, j) => { if (yakinSay(v, h, H)) r.add('e' + j); }); } } return r; }
/** (2,5) → 2,5 mi, 2 ile 5 mi? Virgülleri ayraç sayan öbür okumalar */
function* okumalar(s, H, e) { yield oku(s, e); if (!['nokta', 'kokler', 'aralik'].includes(H.tur) && !H.demet) return; const t = s.replace(/\{,\}/g, ','), y = []; t.replace(/\d\s*,\s*(?=\d)/g, (m, i) => { y.push(i + m.length - 1 - (/,\s*$/.exec(m)[0].length - 1)); return m; }); const n = Math.min(y.length, 5); for (let k = 1; k < 1 << n; k++) { const c = [...t]; y.slice(0, n).forEach((i, j) => { if (k >> j & 1) { let q = i; while (c[q] !== ',') q--; c[q] = ';'; } }); try { yield oku(c.join(''), e); } catch { /* bu okuma tutmadı */ } } }

/** Bir satırı denetle.
 * soru: {bil: {...} | [{...}] | v => {...}, hedef: {s, v, tur:'tam'|'3ab'|'2ob'|'ifade'|'bilim'|'kokler'|'aralik'|'nokta'|'denklem', tex}, puan: [...], tuzak: [{v, s, tex, m, tur}], verilen: [tex], baska: [ortamlar], aci: 'd'}
 * onceki: önceki geçerli satırların ağaçları
 * dönüş: {durum:'ok'|'son'|'yanlis'|'okunmadi'|'bos', ast, tex, mesaj, hata:{tur,tex}, puan:[...yeni kazanılanlar]} */
export function denetle(metin, soru, onceki = []) {
  const W = dunya(soru), E = W[0].E, e0 = E[0], H = soru.hedef;
  if (/\\sim(?![a-z])|∼/.test(metin)) return dagilimSatiri(metin, soru); if (soru.dagilim && /^\s*[A-Z]\s*\\approx\s*[BN]\b/.test(metin)) return dagilimSatiri(metin.replace('\\approx', '\\sim '), soru);
  let a, ilk = null; try { for (const q of okumalar(metin, H, e0)) { const r = tekOku(q, soru, W, H, e0, onceki); if (r.durum === 'ok' || r.durum === 'son' || r.durum === 'bos') return r; if (!ilk || (H.tur === 'nokta' && (q.c || [q]).some(x => x.t === 'dem' && x.c.length === H.v.length))) ilk = r; } return ilk; } catch (h) { if (h instanceof OkuHatasi) return {durum: 'okunmadi', mesaj: h.message}; throw h; }
}
function dagilimSatiri(metin, soru) { const D = soru.dagilim; if (!D) return {durum: 'okunmadi', mesaj: 'Bu soruda dağılım yazman gerekmiyor.'}; const t = String(metin).replace(/\{,\}/g, ',').replace(/\^\{?2\}?/g, '^2').replace(/\\(?:left|right|mathrm|operatorname|text|,|;|:| )/g, '').replace(/[{}\s]/g, ''), m = /^([A-Z])(?:\\sim|∼)([BN])\((.*)\)$/.exec(t); const T = `${D.x || 'X'}\\sim \\mathrm{${D.ad}}\\left(${D.tex}\\right)`; if (!m) return {durum: 'okunmadi', mesaj: 'Dağılımı X ∼ B(n, p) ya da X ∼ N(μ, σ²) biçiminde yaz.'}; if (m[2] !== D.ad) return {durum: 'yanlis', tex: T, mesaj: D.ad === 'B' ? 'Sabit sayıda deneme, iki sonuç: bu binom.' : 'Sürekli bir ölçüm bu: normal dağılım.', hata: {tur: 'formul', tex: `${m[1]}\\sim \\mathrm{${m[2]}}(${m[3]})`}};
  const hs = q => { try { return deger(oku(q.replace(/,/g, '.'))); } catch { return NaN; } }, p = D.p, bol = [...m[3]].flatMap((c, i) => ',;'.includes(c) ? [[hs(m[3].slice(0, i)), hs(m[3].slice(i + 1))]] : []); const iyi = bol.some(ay => ay.every((x, i) => esit(x, p[i], 1e-6))); return iyi ? {durum: 'ok', ast: {t: 's', ad: '∼', id: 0}, tex: T, mesaj: '', puan: puanla({t: 'dagilim'}, soru, dunya(soru), false)} : {durum: 'yanlis', tex: T, mesaj: D.ad === 'B' ? 'Sıra: önce deneme sayısı n, sonra bir denemedeki olasılık p.' : 'Sıra: önce ortalama μ, sonra varyans σ².', hata: {tur: 'formul', tex: `${m[1]}\\sim \\mathrm{${m[2]}}\\left(${m[3].replace(/,/g, ',\\,')}\\right)`}}; }
function tekOku(a, soru, W, H, e0, onceki) {
  const E = W[0].E, sm = semboller(a), bilinmeyen = [...sm].filter(x => !bilir(e0, x));
  if (bilinmeyen.length) return {durum: 'okunmadi', ast: a, tex: tex(a), mesaj: `“${bilinmeyen[0].replace('_', '')}” bu soruda yok. ${soru.harfler ? 'Kullanabileceklerin: ' + soru.harfler : 'Soruda verilen harfleri kullan.'}`};
  let b = a, ekli = false; const S = hedefDugum(H, e0), esle = q => ({t: 'bag', id: 0, c: [S, q], o: ['=']});
  if (a.t === 'lis' && S && a.c.some(q => q.t !== 'bag')) b = {t: 'lis', id: a.id, c: a.c.map(q => q.t === 'bag' ? q : esle(q))};
  const sonIfade = [...onceki].reverse().filter(x => x.t !== 'lis' && x.ad !== '∼').map(x => x.t === 'bag' ? x.c.at(-1) : x)[0] || (soru.bas ? oku(soru.bas, e0) : null);
  if (b.t !== 'bag' && b.t !== 'lis') { // tek başına ifade: önceki satırın devamı ya da doğrudan cevap
    const cev = H.s ? S : null, den = [sonIfade, cev].filter(Boolean).map(q => ({t: 'bag', id: 0, c: [q, a], o: ['=']})); const iyi = den.find(q => dene(q, W).d >= 1); b = iyi || (H.s && !kapali(a) && sonIfade ? den[0] : den.at(-1)) || a; ekli = true; if (b.t !== 'bag') return {durum: 'okunmadi', ast: a, tex: tex(a), mesaj: 'Bunu bir eşitlik olarak yaz: neyin neye eşit olduğunu göster.'}; }
  const T = (ekli ? '=' : '') + tex(a), ar = H.tur === 'aralik' ? araliklar(b, H.s) : null, arT = ar && ar.every(x => H.v.some(y => yakinSay(x[0], y[0], H) && yakinSay(x[1], y[1], H))), R = arT ? {d: 2} : ar ? {d: 0} : dene(b, W), d = R.d, yanlis = (mesaj, tur, tx = T) => ({durum: 'yanlis', ast: a, tex: T, mesaj, hata: {tur, tex: tx}});
  if (d === -1) return yanlis(icinde(b, x => x.t === 'ln' || x.t === 'log') ? 'Bu satır hesaplanamıyor: sıfıra bölme ya da negatif sayının logaritması var.' : 'Bu satır hesaplanamıyor: sıfıra bölme ya da negatif sayının karekökü var.', 'islem');
  const TZ = () => { const P = b.t === 'lis' ? b.c : [b]; for (const t of soru.tuzak || []) for (const p of P) { const c = p.c || [p]; const i = c.findIndex(x => { if (S && hedefMi(x, H, e0)) return false; if (t.s && !c.some(q => q.t === 's' && q.ad === t.s)) return false; if (t.kapali && !kapali(x)) return false; if (t.tex) { const q = t._t ??= oku(t.tex, e0); return (x.t !== 's' || (q.t === 's' && c.some(z => z !== x && hedefMi(z, H, e0)))) && E.every(o => esit(deger(x, o), deger(q, o), 1e-7)); } return esit(deger(x, e0), t.v, 5e-3); }); if (i >= 0) return yanlis(t.m, t.tur || 'tuzak', ekli ? T : isaretle(b, {id: c[i].id})); } return null; };
  if (d === 0) {
    const tz = TZ(); if (tz) return tz;
    if (R.sabit) return yanlis(hataMetni({tur: 'sabit'}), 'sabit');
    if (ar) { const t = (soru.tuzak || []).find(t => t.ar && t.ar.length === ar.length && t.ar.every(y => ar.some(x => yakinSay(x[0], y[0], H) && yakinSay(x[1], y[1], H)))); return t ? yanlis(t.m, t.tur || 'tuzak') : yanlis('Bu aralığın içinden ve hemen dışından birer sayı dene. Sınırlar ya da yön tutmuyor.', 'isaret'); }
    if (H.tur === 'kokler' && b.t === 'lis') { const y = b.c.find(x => dene(x, W).d < 1); if (y) return yanlis('Bu değerlerden biri denklemi sağlamıyor. Yerine koyup dene.', 'islem', isaretle(b, {id: y.id})); }
    const h = b.t === 'bag' ? teshis(b, W, soru) : null; if (h) { let tx = isaretle(b, h); if (ekli) tx = '=' + isaretle(a, h); return yanlis(hataMetni(h), h.tur, tx); }
    if (typeof H.v === 'number' && H.s && b.t === 'bag' && b.c.some(x => hedefMi(x, H, e0))) { const o = b.c.find(x => kapali(x)), v = o && deger(o, e0); if (o && v && Math.abs(v - H.v) / Math.abs(H.v || 1) < .06) return yanlis(H.tur === 'tam' ? 'Çok yakın ama tutmuyor. Bu sorunun cevabı tam çıkar; adımlardan birinde ufak bir kayma var.' : 'Çok yakın. Büyük ihtimalle ara adımda yuvarladın; hesap makinesinde ekrandaki sayıyı bozmadan devam et.', H.tur === 'tam' ? 'islem' : 'yuvarlama'); }
    return yanlis('Bu satır öncekinden gelmiyor. İki tarafı ayrı ayrı hesapla: hangi taraf tutmuyor?', 'islem');
  }
  // doğru satır
  if ([...(soru.verilen || []).map(q => oku(q, e0)), ...onceki].some(x => kim(x) === kim(a))) return {durum: 'bos', ast: a, tex: T, mesaj: 'Bu satır doğru ama zaten yazılıydı. Bir adım ileri git.'};
  if (!sm.size && b.t === 'bag' && b.c.every(x => kapali(x) && !bilimsel(x)) && !ekli) return {durum: 'bos', ast: a, tex: T, mesaj: 'Doğru, ama soruyla bağını göremiyorum. Neyi bulduğunu harfiyle yaz.'};
  const son = sonMu(b, H, W, ekli, e0, onceki); if (son.ok && H.goster && !onceki.length && !yoluVar(b, H, e0)) return {durum: 'bos', ast: a, tex: T, mesaj: 'Sonuç soruda zaten yazıyor. “Göster” diyorsa puan yolda: buraya nasıl vardın?'}; const r = {durum: son.ok ? 'son' : 'ok', ast: b.t === 'lis' ? b : a, b, tex: T, yaklasik: d === 1, mesaj: son.m || (d === 1 && b.o?.includes('=') ? 'Yuvarladığın yerde ≈ kullan; sınavcı bunu sever.' : '')};
  r.puan = puanla(b, soru, W, son.ok); return r;
}
/** Bu sayı küçük paydalı bir kesir mi? Öyleyse cevap da kesir ya da ondalık olmalı; kök, ln, π değil */
const oranMi = v => { for (let q = 1; q <= 720; q++) if (Math.abs(v * q - Math.round(v * q)) < 1e-13 * Math.max(1, Math.abs(v * q))) return true; return false; };
/** Kapalı bir sayı son hâlinde mi? Benzer terim, sadeleşen kesir ya da kesir içinde kesir kaldıysa söylenecek söz. */
function bitti(x, e) { const s = a => { while (a.t === 'par' || (a.t === 'top' && a.c.length === 1)) a = a.t === 'par' ? a.a : a.c[0].d; return a; }, eb = (m, n) => n ? eb(n, m % n) : m, kat = a => { a = s(a); if (a.t === 'n') return Math.abs(a.v); if (a.t === 'car') return a.c.reduce((t, c) => { const d = s(c.d); return d.t === 'n' ? t * Math.abs(d.v) : t; }, 1); if (a.t === 'top') return a.c.reduce((g, c) => eb(g, kat(c.d)), 0); return 1; }; x = s(x);
  if (x.t === 'top') { const v = x.c.map(q => deger(q.d, e)); return v.some((p, i) => v.some((q, j) => j > i && oranMi(p / q))) ? 'Doğru. Bir de benzer terimleri topla.' : ''; }
  if (x.t === 'kes') { const p = s(x.a), q = s(x.b); if (p.t === 'kes' || q.t === 'kes') return 'Doğru. Bir de sadeleştir.'; if (q.t !== 'n') return ''; const k = kat(p); if (Number.isInteger(k) && Number.isInteger(q.v) && (eb(k, q.v) > 1 || q.v === 1)) return 'Doğru. Bir de sadeleştir.'; }
  return ''; }
const TAMI = 'Tam değer isteniyor: π’yi, kökü ya da ln’yi olduğu gibi bırak.';
function sonMu(b, H, W, ekli, e0, onceki) {
  const E = W[0].E;
  if (H.tur === 'ifade' && H.ya) for (const q of H.ya) { const r = sonMu(b, {...H, tex: q, ya: null, _e: null, d: null}, W, ekli, e0, onceki); if (r.ok) return r; }
  if (H.tur === 'ifade') { const e = H._e ??= H.d || oku(H.tex, e0), lim = H.dugum || dugumSay(e) + (H.esnek ?? 1), x = b.c?.at(-1); if (!x) return {}; const cg = q => q.t === 'cag', yb = icinde(x, cg) && !icinde(e, cg); if (yb) return {ok: false, m: 'Doğru. Şimdi fonksiyonun yerine kuralını yaz.'}; if (H.s && H.esnek != null && !ekli && !b.c.some(q => hedefMi(q, H, e0))) return {}; if (dugumSay(x) <= lim && !(H.esnek != null && acikHesap(x)) && !x.c?.some?.(q => q.d?.t === 'par' && H.acik) && E.every(o => { const p = deger(x, o), q = deger(e, o); return esit(p, q, H.pay || 1e-9) || sifira(p, q); })) return H.kosul && !H.kosul(x) ? {ok: false, m: H.kosulM || ''} : {ok: true}; return {}; }
  if (H.tur === 'denklem') { if (b.t !== 'bag' || b.o.length !== 1 || b.o[0] !== '=') return {}; const y = H.y || 'y', s = semboller(b); if (!s.has(y) && !s.has(H.x || 'x')) return {}; const dis = E.flatMap(o => [1.37, -2.61].map(k => ({...o, [y]: o[y] + k, [H.x || 'x']: (o[H.x || 'x']) + (H.dik ? k : 0)}))); if (dis.some(o => dogruMu(b, o) === 2) || b.c.some(acikHesap)) return {}; const sol = tek(b.c[0]); if (H.bicim === 'y' && !(sol.t === 's' && sol.ad === y && !semboller(b.c[1]).has(y))) return {ok: false, m: 'Doğru denklem. Şimdi y’yi yalnız bırak.'}; if (H.bicim === 'y' && icinde(b.c[1], q => q.t === 'par' && semboller(q).has(H.x || 'x'))) return {ok: false, m: 'Doğru denklem. Şimdi parantezi aç.'}; if (H.bicim === 'genel') { const sf = b.c.findIndex(q => tek(q).t === 'n' && tek(q).v === 0); if (sf < 0) return {ok: false, m: 'Doğru denklem. Şimdi her şeyi bir tarafa topla: ax + by + d = 0.'}; if (icinde(b.c[1 - sf], q => q.t === 'kes' || (q.t === 'n' && !Number.isInteger(q.v)))) return {ok: false, m: 'Az kaldı: kesirlerden kurtul, katsayılar tam sayı olsun.'}; } return {ok: true}; }
  // R1: değer yetmez, işareti de söylenmeli: f''(2) = 6 > 0
  if (H.tur === 'isaret') { if (!b.c || !b.c.some(x => hedefMi(x, H, e0))) return {}; return b.o.some(o => '<>'.includes(o)) && b.c.some(x => tek(x).t === 'n' && tek(x).v === 0) ? {ok: true} : b.c.some(x => !hedefMi(x, H, e0) && basit(x)) ? {ok: false, m: `Değer doğru. Gerekçe puanı için işaretini de yaz: satırın sonuna ${H.o} 0 ekle.`} : {}; }
  // “Show that x² − 5x + 6 = 0”: aynı denklem, bir yanı sıfır, parantezsiz
  if (H.tur === 'verilen') { if (b.t !== 'bag' || b.o.length !== 1 || b.o[0] !== '=') return {}; const g = H._e ??= oku(H.tex, e0), x = H.s, f = (q, v) => { const e = {...e0, [x]: v}; return deger(q.c[0], e) - deger(q.c[1], e); }, k = [.37, 1.91, 3.3, -2.7].map(v => f(b, v) / f(g, v)); if (!Number.isFinite(k[0]) || Math.abs(k[0]) < 1e-9 || !k.every(v => esit(v, k[0], 1e-7))) return {}; const sf = b.c.findIndex(q => tek(q).t === 'n' && tek(q).v === 0); if (sf < 0) return {ok: false, m: 'Doğru. Şimdi her şeyi bir tarafa topla, soruda yazan hâline getir.'}; if (icinde(b, q => q.t === 'par' || q.t === 'kes')) return {ok: false, m: 'Doğru. Şimdi parantezi aç, soruda yazan hâline getir.'}; return !esit(sf ? k[0] : -k[0], 1, 1e-7) || dugumSay(b) > dugumSay(g) + 1 || (!onceki.length && kim(b) !== kim(g)) ? {ok: false, m: 'Doğru. Şimdi soruda yazan hâline getir: benzer terimler ve işaretler.'} : {ok: true}; }
  if (H.tur === 'esitsizlik') return {ok: b.o?.[0] === H.o && b.c[0].t === 's' && kapali(b.c[1]) && esit(deger(b.c[1]), H.v, 5e-3)};
  if (H.tur === 'aralik') { const ar = araliklar(b, H.s); if (!ar) return {}; const uy = (x, y) => yakinSay(x[0], y[0], H) && yakinSay(x[1], y[1], H), us = (x, y) => H.uf || (!Number.isFinite(x[0]) || !!x[2] === !!y[2]) && (!Number.isFinite(x[1]) || !!x[3] === !!y[3]), hep = [...onceki.map(q => araliklar(q, H.s)).filter(Boolean).flat(), ...ar]; if (!H.v.every(y => hep.some(x => uy(x, y)))) return {ok: false, m: 'Bu parça doğru. Bir parça daha var.'}; return H.v.every(y => hep.some(x => uy(x, y) && us(x, y))) ? {ok: true} : {ok: false, m: 'Sınırlar doğru. Sınır noktası dahil mi, değil mi? < ile ≤ farkına bak.'}; }
  if (H.tur === 'kokler') { const bu = bulunan(b, H, W, e0), hep = new Set([...onceki.flatMap(x => [...bulunan(x, H, W, e0)]), ...bu]); if (bu.size && [...bu].some(x => typeof x === 'string')) return {ok: false, m: H.eleM || 'Köklerden biri bu soruda olamaz. Hangisi? Kalanı tek başına yaz.'}; if (!bu.size) return {}; if (H.kosul && !H.kosul(b)) return {ok: false, m: H.kosulM || ''}; return H.v.every((_, i) => hep.has(i)) ? {ok: true} : {ok: false, m: H.v.length - hep.size > 1 ? `Doğru. ${H.v.length - hep.size} çözüm daha var.` : 'Doğru. Bir çözüm daha var.'}; }
  if (H.tur === 'nokta') { const L = b.t === 'bag' ? b.c : [b], x = L.find(q => q.t === 'dem' && q.c.every(kapali)); if (x && x.c.length === H.v.length && x.c.every((q, i) => yakinSay(deger(q, e0), H.v[i], H)) && !x.c.some(acikHesap)) return {ok: true}; return {}; }
  const K = (H.tur === 'tam' && !oranMi(H.v)) || H.kesin ? kapali : basit; if (!b.c) return {};
  const i = b.c.findIndex(x => hedefMi(x, H, e0)), aday = i >= 0 ? b.c.filter((q, j) => j !== i && K(q)) : ekli && K(b.c[1]) ? [b.c[1]] : []; if (!aday.length) return {};
  const R = aday.reverse().map(x => sonDeger(x, H, e0)); return R.find(r => r.ok) || R[0];
}
/** “Göster” satırı kendi yolunu taşıyor mu: sonuçtan başka, işlemi görünen bir parça */
function yoluVar(b, H, e0) { const son = H._e ? dugumSay(H._e) + (H.esnek ?? 1) : 0; return b.c?.length > 2 && b.c.some((x, i) => i < b.c.length - 1 && !hedefMi(x, H, e0) && (acikHesap(x) || (H.tur === 'ifade' && islemVar(x) && dugumSay(x) > son))); }
/** Tek bir parça, istenen son hâl mi? */
function sonDeger(x, H, e0) {
  const v = deger(x, e0); if (H.tur === 'bilim') { const bl = bilimsel(x); if (!bl) return {ok: false, m: 'Değer doğru. Şimdi a × 10ᵏ biçiminde yaz.'}; if (!(Math.abs(bl.m) >= 1 && Math.abs(bl.m) < 10)) return {ok: false, m: 'Doğru sayı, yanlış kıyafet: a, 1 ile 10 arasında olmalı.'}; if (esit(v, H.v)) return {ok: true}; if (bl.h.replace('.', '').length < 3) return {ok: false, m: 'Doğru yoldasın ama 3 anlamlı basamak gerekiyor.'}; return {ok: Math.abs(v - H.v) <= .5001 * 10 ** (Math.floor(Math.log10(Math.abs(H.v))) - 2)}; }
  const ks = x.t === 'top' && x.c.length === 1 ? x.c[0].d : x; if (ks.t === 'kes' && (esit(v, H.v) || sifira(v, H.v)) && H.tur === 'tam') { const o = t => Math.abs(Math.round(deger(t))), eb = (m, n) => n ? eb(n, m % n) : m; if (basit(ks) && (eb(o(ks.a), o(ks.b)) > 1 || o(ks.b) === 1)) return {ok: false, m: 'Doğru. Bir de sadeleştir.'}; }
  if (esit(v, H.v) || sifira(v, H.v)) { const m = H.tur === 'tam' && !basit(x) ? bitti(x, e0) : ''; return m ? {ok: false, m} : {ok: true}; } if (H.tur === 'tam') return {ok: false, m: noktaVar(x) && Math.abs(v - H.v) < .006 * Math.abs(H.v) ? TAMI : ''};
  const g = Math.abs(v - H.v), bas = H.tur === '2ob' ? .0051 : .5001 * 10 ** (Math.floor(Math.log10(Math.abs(H.v))) - 2); if (g <= bas) return {ok: true}; return {ok: false, m: H.tur === '2ob' ? 'Para iki ondalıkla yazılır.' : 'Doğru yoldasın ama 3 anlamlı basamak gerekiyor.'};
}
function puanla(b, soru, W, son) {
  const P = soru.puan || [], al = [], E = W[0].E, e0 = E[0], H = soru.hedef || {}; let enSon = -1; const L = b.t === 'lis' ? b.c : [b], C = b.t === 'dagilim' ? [] : L.flatMap(x => x.c || [x]), kb = H.tur === 'kokler' && b.t !== 'dagilim' ? bulunan(b, H, W, e0) : null, tekli = new Set();
  P.forEach((p, i) => { const t = p.k; if (t && t.kok != null) { if (son || [...(kb || [])].some(j => typeof j === 'number' && esit(H.v[j], t.kok, 1e-6))) tekli.add(i); return; } let ok = son; if (!ok) { if (t === 'yol') ok = b.t === 'dagilim' || C.some(islemVar); else if (t === 'son') ok = false; else if (t === 'dagilim') ok = b.t === 'dagilim'; else if (b.t === 'dagilim') ok = false; else if (typeof t === 'function') ok = !!t(b.t === 'lis' ? {...b, c: C} : b, E); else if (t && t.tex) { const q = t._t ??= oku(t.tex, e0); ok = C.some(x => x.t !== 's' && E.every(o => esit(deger(x, o), deger(q, o), t.t || 1e-7) || sifira(deger(x, o), deger(q, o)))) && (!t.s || C.some(x => semboller(x).has(t.s))); } else if (t && t.v != null) ok = C.some(x => kapali(x) && (esit(deger(x, e0), t.v, t.t || 5e-3) || sifira(deger(x, e0), t.v))) && (!t.s || C.some(x => semboller(x).has(t.s))); else if (t && t.icer) ok = t.icer.every(s => C.some(x => semboller(x).has(s))) && C.some(islemVar); } if (ok) enSon = i; });
  P.forEach((p, i) => { if (tekli.has(i) || (i <= enSon && !(p.k && p.k.kok != null))) al.push(i); }); return al;
}
/** Serbest cevap kutusu: tek sayı bekleyen küçük sorular için */
export function cevapMi(metin, v, {tol = 0, ab = 0} = {}) { let a; try { a = oku(String(metin)); } catch { return null; } if (a.t === 'bag') a = a.c.at(-1); const x = deger(a); if (Number.isNaN(x)) return null; if (esit(x, v)) return true; if (tol && Math.abs(x - v) <= tol) return true; if (ab) return Math.abs(x - v) <= .5001 * 10 ** (Math.floor(Math.log10(Math.abs(v) || 1)) - ab + 1); return false; }
