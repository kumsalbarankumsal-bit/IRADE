// Satır denetçisi: bir satır doğru mu, işe yarıyor mu, yanlışsa hatası tam nerede?
import {oku, OkuHatasi, deger, semboller, gez, kopya, tex, kapali, bilimsel, dugumSay, islemVar, sayi} from './ifade.js';
const esit = (a, b, t = 1e-9) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= t * Math.max(1e-300, Math.abs(a), Math.abs(b)) + (Math.max(Math.abs(a), Math.abs(b)) < 1e-6 ? 0 : 1e-12);
/** satır, tek ortamda doğru mu? 2: tam doğru, 1: yuvarlamayla doğru, 0: yanlış, -1: hesaplanamadı */
function dogruMu(b, e) {
  if (b.t !== 'bag') return -1; const v = b.c.map(x => deger(x, e)); let s = 2; if (v.some(x => Number.isNaN(x))) return -1;
  for (let i = 0; i < b.o.length; i++) { const x = v[i], y = v[i + 1], o = b.o[i];
    if (o === '=' || o === '≈') { if (esit(x, y)) continue; const ond = ondalikVar(b.c[i]) || ondalikVar(b.c[i + 1]); if ((ond || o === '≈') && yuvarlamaMi(b.c[i], b.c[i + 1], x, y, o === '≈')) { s = 1; continue; } return 0; }
    const ok = o === '<' ? x < y : o === '>' ? x > y : o === '≤' ? x <= y + 1e-12 : o === '≥' ? x >= y - 1e-12 : !esit(x, y); if (!ok) return 0; } return s;
}
const ondalikVar = a => { let v = false; gez(a, x => { if (x.t === 'n' && (/\./.test(x.h) || x.v >= 100)) v = true; }); return v; };
/** Elle yazılmış bir ondalık, gerçek değerin yuvarlanmışı mı? (en az 3 anlamlı basamak) */
function yuvarlamaMi(A, B, x, y, yak) { let tamLit = false; const g = Math.abs(x - y) / Math.max(1e-300, Math.abs(x), Math.abs(y)); const lit = [A, B].map((q, i) => { while (q.t === 'par') q = q.a; let s = q; if (q.t === 'top' && q.c.length === 1) s = q.c[0].d; if (s.t === 'n') return {h: s.h, v: i ? y : x, d: i ? x : y}; const bl = bilimsel(q); return bl ? {h: bl.h, kat: 10 ** bl.k, v: i ? y : x, d: i ? x : y} : null; }).filter(Boolean);
  // yazılan sayının kendi son basamağı kadar pay: 765 yerine 768 olmaz, 1647,01 yerine 1650 olur
  for (const l of lit) { const on = l.h.includes('.'), anl = l.h.replace('.', '').replace(/^0+/, '').length, bir = (l.kat || 1) * (on ? 10 ** -l.h.split('.')[1].length : 10 ** Math.max(0, Math.min(/0*$/.exec(l.h)[0].length, anl - 3))); if (Math.abs(l.v - l.d) <= bir * .5000001 && anl >= (yak ? 1 : 3)) return true; if (!on && !l.kat) tamLit = true; }
  return !tamLit && g < .0045 && (noktaVar(A) || noktaVar(B)); }
const noktaVar = a => { let v = false; gez(a, x => { if (x.t === 'n' && x.h.includes('.')) v = true; }); return v; };
const ort = s => Array.isArray(s.bil) ? s.bil : [s.bil];
const hepsi = (b, E) => { let m = 2; for (const e of E) { const d = dogruMu(b, e); if (d <= 0) return d; m = Math.min(m, d); } return m; };

/* ---------- teşhis: tek bir düzeltmeyle satır doğru oluyor mu? ---------- */
const TUR = {
  isaret: {ad: 'İşaret', p: 1}, parantez: {ad: 'Eksi ve parantez', p: 1.5}, us: {ad: 'Üs', p: 2.4}, birfark: {ad: 'n mi, n − 1 mi?', p: 2}, yuzde: {ad: 'Yüzdeyi çevirme', p: 2.2}, ters: {ad: 'Ters işlem', p: 3}, kesir: {ad: 'Pay ile payda', p: 2.8}, log: {ad: 'Logaritma kuralı', p: 2.6}, dagitma: {ad: 'Dağıtma', p: 2.7}, on: {ad: '10’un kuvveti', p: 2.3}, tuzak: {ad: 'Bilinen tuzak', p: 0}, islem: {ad: 'İşlem', p: 9}, formul: {ad: 'Formül', p: 5}, yuvarlama: {ad: 'Yuvarlama', p: 5},
};
export const HATA_TUR = TUR;
const DE = (t, o) => ({t, id: -1, ...o});
function* duzeltmeler(kok) {
  // her düzeltme: ağacın kopyası üzerinde tek yer değişir; hata düğümü asıl ağaçtaki id ile bildirilir
  const L = []; gez(kok, (x, u) => L.push([x, u]));
  const onUs = new Set(); for (const [x] of L) if (x.t === 'us' && x.a.t === 'n' && x.a.v === 10) gez(x.b, q => onUs.add(q.id));
  const kur = (id, f) => { const k = kopya(kok); let ok = false; const y = x => { if (x.id === id && !ok) { ok = true; return f(x); } if (x.c) x.c = x.t === 'bag' ? x.c.map(y) : x.c.map(q => ({...q, d: y(q.d)})); for (const p of ['a', 'b', 'n']) if (x[p] && typeof x[p] === 'object') x[p] = y(x[p]); return x; }; return y(k); };
  const bir = DE('n', {v: 1, h: '1'});
  for (const [x, u] of L) {
    if (x.t === 'top') for (let i = 0; i < x.c.length; i++) yield {tur: 'isaret', id: x.id, terim: i, p: u && u.t === 'us' && u.b === x ? .2 : 0, k: kur(x.id, q => { q.c[i].i *= -1; return q; }), n: x.c.length};
    if (x.t === 'us') { if (x.b.t !== 'top') yield {tur: 'isaret', id: x.b.id, us: true, k: kur(x.id, q => ({...q, b: DE('top', {c: [{i: -1, d: q.b}]})}))};
      const nb = x.a.t === 'par' && x.a.a.t === 'top' && x.a.a.c.length === 1 && x.a.a.c[0].i < 0; if (nb) yield {tur: 'parantez', id: x.id, k: kur(x.id, q => DE('top', {c: [{i: -1, d: DE('us', {a: q.a.a.c[0].d, b: q.b})}]}))};
      yield {tur: 'us', id: x.id, k: kur(x.id, q => DE('car', {c: [{o: '', d: DE('par', {a: q.a})}, {o: '·', d: DE('par', {a: q.b})}]}))}; }
    if (x.t === 'top') for (let i = 0; i < x.c.length; i++) { const d = x.c[i].d; if (x.c[i].i < 0 && d.t === 'us') yield {tur: 'parantez', id: d.id, k: kur(x.id, q => { q.c[i] = {i: 1, d: DE('us', {a: DE('par', {a: DE('top', {c: [{i: -1, d: q.c[i].d.a}]})}), b: q.c[i].d.b})}; return q; })}; }
    if (x.t === 'n' && Number.isInteger(x.v) && x.v <= 400 && !(u && u.t === 'kok') && !onUs.has(x.id) && !(x.v === 10 && u && u.t === 'us')) for (const f of [-1, 1]) if (x.v + f >= 0) yield {tur: 'birfark', id: x.id, p: u && (u.t === 'us' || u.t === 'top' || u.t === 'car') ? 0 : .6, fark: f, k: kur(x.id, q => ({...q, v: q.v + f, h: String(q.v + f)}))};
    if (x.t === 's' && ['n', 'k', 't'].includes(x.ad[0]) && !x.ad.includes('_')) for (const f of [-1, 1]) yield {tur: 'birfark', id: x.id, p: .1, fark: f, k: kur(x.id, q => DE('par', {a: DE('top', {c: [{i: 1, d: q}, {i: f, d: bir}]})}))};
    if (x.t === 'n') { for (const f of [100, .01]) yield {tur: 'yuzde', id: x.id, k: kur(x.id, q => ({...q, v: q.v * f, h: String(q.v * f)}))}; if (x.v > 1 && x.v < 3 && /\./.test(x.h)) for (const f of [.1, 10]) yield {tur: 'yuzde', id: x.id, k: kur(x.id, q => { const v = 1 + (q.v - 1) * f; return {...q, v, h: String(v)}; })}; if (x.v > 1 && x.v < 2) yield {tur: 'isaret', p: .4, id: x.id, k: kur(x.id, q => ({...q, v: 2 - q.v, h: String(2 - q.v)}))}; if (x.v > 0 && x.v < 1) yield {tur: 'isaret', p: .5, id: x.id, k: kur(x.id, q => ({...q, v: 2 - q.v, h: String(2 - q.v)}))}; for (const f of [10, .1, 1000, .001]) yield {tur: 'on', p: Math.abs(Math.log10(f)) > 1 ? .4 : 0, id: x.id, k: kur(x.id, q => ({...q, v: q.v * f, h: String(q.v * f)}))}; }
    if (x.t === 'us' && x.a.t === 'n' && x.a.v === 10 && x.b.t !== 's') for (const f of [-2, -1, 1, 2]) yield {tur: 'on', p: Math.abs(f) > 1 ? .5 : .1, id: x.id, k: kur(x.id, q => ({...q, b: DE('top', {c: [{i: 1, d: DE('par', {a: q.b})}, {i: Math.sign(f), d: sayi(Math.abs(f))}]})}))};
    if (x.t === 'car') for (let i = 1; i < x.c.length; i++) yield {tur: 'ters', id: x.c[i].d.id, k: kur(x.id, q => { q.c[i].o = q.c[i].o === '÷' ? '·' : '÷'; return q; })};
    if (x.t === 'kes') { yield {tur: 'kesir', id: x.id, k: kur(x.id, q => ({...q, a: q.b, b: q.a}))}; }
    if (x.t === 'log' || x.t === 'ln') { const i = x.a.t === 'par' ? x.a.a : x.a; if (i.t === 'top' && i.c.length === 2) yield {tur: 'log', id: x.id, k: kur(x.id, q => { const z = q.a.t === 'par' ? q.a.a : q.a; return DE('top', {c: z.c.map((w, j) => ({i: w.i, d: DE(q.t, {a: w.d, b: q.b})}))}); })}; }
    if (x.t === 'kes' && [x.a.t, x.b.t].every(t => t === 'log' || t === 'ln')) yield {tur: 'log', id: x.id, k: kur(x.id, q => DE('top', {c: [{i: 1, d: q.a}, {i: -1, d: q.b}]}))};
    if (x.t === 'car' && x.c.length === 2 && x.c.every(q => (q.d.t === 'log' || q.d.t === 'ln'))) yield {tur: 'log', id: x.id, k: kur(x.id, q => DE('top', {c: q.c.map(w => ({i: 1, d: w.d}))}))};
  }
  // dağıtma: toplamın bir terimi, satırdaki başka bir çarpanla çarpılmamış
  const car = new Map(); for (const [x] of L) { if (x.t === 'n' && x.v > 1 && x.v < 1e4) car.set(x.h, x); if (x.t === 's') car.set(x.ad, x); }
  for (const [x] of L) if (x.t === 'top' && x.c.length >= 2) for (let i = 0; i < x.c.length; i++) for (const c of car.values()) yield {tur: 'dagitma', id: x.id, terim: i, p: .3, k: kur(x.id, q => { q.c[i].d = DE('car', {c: [{o: '', d: kopya(c)}, {o: '·', d: DE('par', {a: q.c[i].d})}]}); return q; })};
}
const kisaTex = (a, n = 26) => { const t = tex(a); return t.length > n * 3 ? null : t; };
function teshis(b, E, soru, bag) {
  const izin = soru.izin; let en = null; const N = dugumSay(b); if (N > 90) return null;
  for (const d of duzeltmeler(b)) { if (izin && !izin.includes(d.tur)) continue; const g = TUR[d.tur].p + (d.p || 0); if (en && en.g <= g) continue; if (hepsi(d.k, E) >= 1) en = {...d, g}; }
  return en;
}
const isaretle = (b, h) => { const k = kopya(b), v = {}; gez(k, x => { if (x.id !== h.id) return; if (h.terim != null && x.t === 'top') x.c[h.terim].v = 'hata'; else v[x.id] = 'hata'; }); return tex(k, {vurgu: v}); };
function hataMetni(h, b) {
  const nerede = h.us ? 'Üssün işaretine bak.' : 'Turuncu yere bak.';
  return {isaret: h.us ? 'İşaret üste kaybolmuş. ' + nerede : 'Bir işaret ters. ' + nerede, parantez: '−a² ile (−a)² aynı şey değil. Eksi, parantezin içindeyse kare onu yutar.', birfark: 'Bir adım kaymış. Bir şeyi bir fazla ya da bir eksik sayıyorsun.', yuzde: 'Yüzde yerine oturmamış. %5, hesapta 0,05 ya da 1,05 olur.', us: 'Üs çarpma gibi alınmış. 3² demek 3 · 3 demek, 3 · 2 değil.', ters: 'Burada çarpma ile bölme yer değiştirmiş.', kesir: 'Kesir ters dönmüş: pay ile payda yer değiştirmeli.', log: 'Logaritma toplamayı böyle bölmez. Çarpımın logaritması toplamdır, toplamın logaritması değil.', dagitma: 'Dağıtırken bir terim atlanmış. Dışarıdaki çarpan parantezdeki her terime uğrar.', on: '10’un kuvveti kaymış. Virgülün kaç basamak yürüdüğünü yeniden say.'}[h.tur];
}

/** Bir satırı denetle.
 * soru: {bil: {...} | [{...}], hedef: {s, v, tur:'tam'|'3ab'|'2ob'|'ifade'|'bilim', tex, dugum}, puan: [...], tuzak: [{v, s, m, tur}], verilen: [tex]}
 * onceki: önceki geçerli satırların ağaçları
 * dönüş: {durum:'ok'|'son'|'yanlis'|'okunmadi'|'bos', ast, tex, mesaj, hata:{tur,tex}, puan:[...yeni kazanılanlar]} */
export function denetle(metin, soru, onceki = []) {
  let a; try { a = oku(metin); } catch (h) { if (h instanceof OkuHatasi) return {durum: 'okunmadi', mesaj: h.message}; throw h; }
  const E = ort(soru), sm = semboller(a), bilinmeyen = [...sm].filter(x => !(x in E[0]));
  if (bilinmeyen.length) return {durum: 'okunmadi', ast: a, tex: tex(a), mesaj: `“${bilinmeyen[0].replace('_', '')}” bu soruda yok. ${soru.harfler ? 'Kullanabileceklerin: ' + soru.harfler : 'Soruda verilen harfleri kullan.'}`};
  const H = soru.hedef; let b = a, ekli = false;
  const sonIfade = [...onceki].reverse().map(x => x.t === 'bag' ? x.c.at(-1) : x)[0] || (soru.bas ? oku(soru.bas) : null);
  if (a.t !== 'bag') { // tek başına ifade: önceki satırın devamı ya da doğrudan cevap
    const cev = H.s ? {t: 's', ad: H.s, id: 0} : null, dene = [sonIfade, cev].filter(Boolean).map(q => ({t: 'bag', id: 0, c: [q, a], o: ['=']})); const iyi = dene.find(q => hepsi(q, E) >= 1); b = iyi || (H.s && !kapali(a) && sonIfade ? dene[0] : dene.at(-1)) || a; ekli = true; if (b.t !== 'bag') return {durum: 'okunmadi', ast: a, tex: tex(a), mesaj: 'Bunu bir eşitlik olarak yaz: neyin neye eşit olduğunu göster.'}; }
  const gor = x => tex(ekli ? (x.t === 'bag' ? x.c[1] : x) : x), T = (ekli ? '=' : '') + tex(a), d = hepsi(b, E);
  if (d === -1) return {durum: 'yanlis', ast: a, tex: T, mesaj: 'Bu satır hesaplanamıyor: sıfıra bölme ya da negatif sayının logaritması var.', hata: {tur: 'islem', tex: T}};
  if (d === 0) {
    const kn = b.c.map(x => deger(x, E[0]));
    for (const t of soru.tuzak || []) { const i = b.c.findIndex((x, j) => !(H.s && x.t === 's') && (!t.s || b.c.some(q => q.t === 's' && q.ad === t.s)) && esit(kn[j], t.v, 5e-3) && (kapali(x) || !t.kapali)); if (i >= 0) return {durum: 'yanlis', ast: a, tex: T, mesaj: t.m, hata: {tur: t.tur || 'tuzak', tex: ekli ? T : isaretle(b, {id: b.c[i].id})}}; }
    const h = teshis(b, E, soru); if (h) { const ic = ekli ? {...b, c: [b.c[0], b.c[1]]} : b; let tx = isaretle(ic, h); if (ekli) tx = '=' + isaretle(a, h); return {durum: 'yanlis', ast: a, tex: T, mesaj: hataMetni(h, b), hata: {tur: h.tur, tex: tx}}; }
    if (H.v != null && H.s && b.c.some(x => x.t === 's' && x.ad === H.s)) { const o = b.c.find(x => kapali(x)), v = o && deger(o); if (o && v && Math.abs(v - H.v) / Math.abs(H.v || 1) < .06) return {durum: 'yanlis', ast: a, tex: T, mesaj: H.tur === 'tam' ? 'Çok yakın ama tutmuyor. Bu sorunun cevabı tam çıkar; adımlardan birinde ufak bir kayma var.' : 'Çok yakın. Büyük ihtimalle ara adımda yuvarladın; hesap makinesinde ekrandaki sayıyı bozmadan devam et.', hata: {tur: H.tur === 'tam' ? 'islem' : 'yuvarlama', tex: T}}; }
    return {durum: 'yanlis', ast: a, tex: T, mesaj: 'Bu satır öncekinden gelmiyor. İki tarafı ayrı ayrı hesapla: hangi taraf tutmuyor?', hata: {tur: 'islem', tex: T}};
  }
  // doğru satır
  const kim = x => tex(x).replace(/\\left|\\right|\s|\\cdot|\\times/g, ''); if ([...(soru.verilen || []).map(oku), ...onceki].some(x => kim(x) === kim(a))) return {durum: 'bos', ast: a, tex: T, mesaj: 'Bu satır doğru ama zaten yazılıydı. Bir adım ileri git.'};
  if (!sm.size && b.c.every(x => kapali(x) && !bilimsel(x)) && !ekli) return {durum: 'bos', ast: a, tex: T, mesaj: 'Doğru, ama soruyla bağını göremiyorum. Neyi bulduğunu harfiyle yaz.'};
  const son = sonMu(b, H, E, ekli); if (son.ok && H.goster && !onceki.length) return {durum: 'bos', ast: a, tex: T, mesaj: 'Sonuç soruda zaten yazıyor. “Göster” diyorsa puan yolda: buraya nasıl vardın?'}; const r = {durum: son.ok ? 'son' : 'ok', ast: ekli ? a : a, b, tex: T, yaklasik: d === 1, mesaj: son.m || (d === 1 && b.o.includes('=') ? 'Yuvarladığın yerde ≈ kullan; sınavcı bunu sever.' : '')};
  r.puan = puanla(b, soru, E, son.ok); return r;
}
function sonMu(b, H, E, ekli) {
  if (H.tur === 'ifade') { const e = H.d || oku(H.tex), lim = H.dugum || dugumSay(e) + 1; const x = b.c.at(-1); if (dugumSay(x) <= lim && !x.c?.some?.(q => q.d?.t === 'par' && H.acik) && E.every(o => esit(deger(x, o), deger(e, o)))) return {ok: !H.kosul || H.kosul(x)}; return {}; }
  if (H.tur === 'esitsizlik') return {ok: b.o[0] === H.o && b.c[0].t === 's' && kapali(b.c[1]) && esit(deger(b.c[1]), H.v, 5e-3)};
  const i = b.c.findIndex(x => x.t === 's' && x.ad === H.s); const x = i >= 0 ? b.c.find((q, j) => j !== i && kapali(q)) : ekli && kapali(b.c[1]) ? b.c[1] : null; if (!x) return {};
  const v = deger(x); if (H.tur === 'bilim') { const bl = bilimsel(x); if (!bl) return {ok: false, m: 'Değer doğru. Şimdi a × 10ᵏ biçiminde yaz.'}; if (!(Math.abs(bl.m) >= 1 && Math.abs(bl.m) < 10)) return {ok: false, m: 'Doğru sayı, yanlış kıyafet: a, 1 ile 10 arasında olmalı.'}; if (esit(v, H.v)) return {ok: true}; if (bl.h.replace('.', '').length < 3) return {ok: false, m: 'Doğru yoldasın ama 3 anlamlı basamak gerekiyor.'}; return {ok: Math.abs(v - H.v) <= .5001 * 10 ** (Math.floor(Math.log10(Math.abs(H.v))) - 2)}; }
  const ks = x.t === 'top' && x.c.length === 1 ? x.c[0].d : x; if (ks.t === 'kes' && esit(v, H.v) && H.tur === 'tam') { const o = t => Math.abs(Math.round(deger(t))), eb = (m, n) => n ? eb(n, m % n) : m; if (eb(o(ks.a), o(ks.b)) > 1 || o(ks.b) === 1) return {ok: false, m: 'Doğru. Bir de sadeleştir.'}; }
  if (esit(v, H.v)) return {ok: true}; if (H.tur === 'tam') return {ok: false};
  const g = Math.abs(v - H.v), bas = H.tur === '2ob' ? .0051 : .5001 * 10 ** (Math.floor(Math.log10(Math.abs(H.v))) - 2); if (g <= bas) return {ok: true}; return {ok: false, m: H.tur === '2ob' ? 'Para iki ondalıkla yazılır.' : 'Doğru yoldasın ama 3 anlamlı basamak gerekiyor.'};
}
function puanla(b, soru, E, son) {
  const P = soru.puan || [], al = []; let enSon = -1;
  P.forEach((p, i) => { const t = p.k; let ok = son; if (!ok) { if (t === 'yol') ok = b.c.some(islemVar); else if (t === 'son') ok = false; else if (typeof t === 'function') ok = !!t(b, E); else if (t && t.v != null) ok = b.c.some(x => kapali(x) && esit(deger(x), t.v, t.t || 5e-3)) && (!t.s || b.c.some(x => semboller(x).has(t.s))); else if (t && t.icer) ok = t.icer.every(s => b.c.some(x => semboller(x).has(s))) && b.c.some(islemVar); } if (ok) enSon = i; });
  for (let i = 0; i <= enSon; i++) al.push(i); return al;
}
/** Serbest cevap kutusu: tek sayı bekleyen küçük sorular için */
export function cevapMi(metin, v, {tol = 0, ab = 0} = {}) { let a; try { a = oku(String(metin)); } catch { return null; } if (a.t === 'bag') a = a.c.at(-1); const x = deger(a); if (Number.isNaN(x)) return null; if (esit(x, v)) return true; if (tol && Math.abs(x - v) <= tol) return true; if (ab) return Math.abs(x - v) <= .5001 * 10 ** (Math.floor(Math.log10(Math.abs(v) || 1)) - ab + 1); return false; }
