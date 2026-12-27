// Kendi kâğıdın: PDF'in yazı katmanından soruları, puanlarını ve bölümlerini bulur. Dosya bilgisayardan çıkmaz.
// Yukarıdaki işlevler saf: testleri test/kagitpdf.test.mjs içinde. Aşağıdakiler tarayıcıda çalışır.

/* ---------- satırlar ---------- */
const carp = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
/** pdf.js yazı parçaları → yukarıdan aşağı satırlar: {y: üst, alt, x, x2, t}. g: ölçeği 1 olan görünüm */
export function satirlar(parcalar, g) {
  const P = parcalar.filter(p => p.str && p.str.trim()).map(p => { const m = carp(g.transform, p.transform), b = Math.max(4, Math.hypot(m[2], m[3]) || p.height || 10); return {x: m[4], y: m[5], b, x2: m[4] + p.width, t: p.str}; }).sort((a, b) => a.y - b.y || a.x - b.x), S = [];
  for (const p of P) { let s = null; for (let i = S.length - 1; i >= 0 && i > S.length - 6; i--) if (Math.abs(S[i].taban - p.y) < .42 * Math.max(S[i].b, p.b)) { s = S[i]; break; } if (s) { s.p.push(p); s.b = Math.max(s.b, p.b); } else S.push({taban: p.y, b: p.b, p: [p]}); }
  return S.map(s => { s.p.sort((a, b) => a.x - b.x); let t = '', son = null; for (const p of s.p) { if (son != null && p.x - son > .16 * p.b && !t.endsWith(' ')) t += ' '; t += p.t; son = p.x2; } return {y: s.taban - s.b * .95, alt: s.taban + s.b * .3, x: s.p[0].x, x2: Math.max(...s.p.map(p => p.x2)), t: t.replace(/\s+/g, ' ').trim()}; }).sort((a, b) => a.y - b.y);
}
/* ---------- soru başları ---------- */
const BAS = /^(?:question\s*)?(\d{1,3})\s*[.)]?\s*[[(]?\s*max(?:imum)?\.?\s*marks?\s*[:=]?\s*(\d{1,2})\s*[\])]?/i, YALNIZ = /^[[(]?\s*maximum\s*marks?\s*:?\s*(\d{1,2})\s*[\])]?/i;
export const noktali = t => { const n = (t.match(/[.…·_]/g) || []).length; return t.length > 11 && n / t.replace(/\s/g, '').length > .82; };
const BOLUM = /^section\s+([ab])$/i, SUS = /^(\(?this question continues on the (following|next) page\)?|\(?question \d+ continued\)?|do not write solutions on this page\.?|please do not write on this page.*|answers written on this page.*|will not be marked\.?|turn over|blank page|references:?|working:|answers?:)$/i, BASLIK = /^[–—-]\s*\d+\s*[–—-]/, KOD = /^\*?\d{2}EP\d{2}\*?$/i;
const suslu = s => SUS.test(s.t) || BASLIK.test(s.t) || KOD.test(s.t) || /^(?:[MN]\d{2}|SPEC)\/\d\//i.test(s.t) || /^\d{4}\s*[–—-]\s*\d{4}/.test(s.t) || /international baccalaureate organi[sz]ation/i.test(s.t);

/**
 * sayfalar: [{w, h, S: satirlar}]. Bir PDF'te birden çok kâğıt olabilir: soru numarası 1'e dönünce yeni kâğıt başlar.
 * Kâğıdın arkasında puanlama anahtarı da varsa (IB'nin örnek kâğıtlarındaki gibi) o da eşlenir.
 * @returns [{kagit, ad, hl, dk, x: [sol, sağ], sorular: [{no, puan, bolum, konu, kutu: [[sayfa, üst, alt]]}], anahtar?: [{no, kutu}]}]
 */
const msSayfa = p => p.S.slice(0, 24).some(s => /^mark\s?scheme\b/i.test(s.t)), kapakSayfa = p => p.S.some(s => /instructions to candidates/i.test(s.t));
export function kagitCoz(sayfalar, dosya = '') {
  const L = []; let bolum = null; const K = [];
  sayfalar.forEach((P, s) => { for (let i = 0; i < P.S.length; i++) { const q = P.S[i], b = q.t.match(BOLUM); if (b) { L.push({tur: 'bolum', s, y: q.y, b: b[1].toUpperCase()}); continue; }
    let m = q.t.match(BAS); if (!m) { const y = q.t.match(YALNIZ), o = P.S[i - 1]; if (y && o && /^\d{1,3}\.?$/.test(o.t) && q.y - o.y < 26) { m = [null, parseInt(o.t), y[1]]; L.push({tur: 'soru', s, y: Math.min(o.y, q.y), x: o.x, no: +m[1], puan: +m[2]}); continue; } }
    if (m && +m[2] > 0) L.push({tur: 'soru', s, y: q.y, x: q.x, no: +m[1], puan: +m[2]}); } });
  let g = null; L.forEach((q, i) => { if (q.tur === 'bolum') { if (q.b === 'A' && g?.sorular.length) g = null; bolum = q.b; return; } if (!g || (q.no === 1 && g.sorular.length)) { K.push(g = {sorular: [], ilk: q.s}); if (q.no === 1 && L[i - 1]?.tur !== 'bolum') bolum = null; }
    const son = L[i + 1]; let bs = son ? son.s : sayfalar.length - 1, by = son ? son.y : 1e9; for (let s = q.s + 1; s <= bs; s++) if (msSayfa(sayfalar[s]) || kapakSayfa(sayfalar[s])) { bs = s - 1; by = 1e9; break; }
    g.sorular.push({no: q.no, puan: q.puan, bolum, kutu: kutular(sayfalar, q.s, q.y, bs, by)}); g.son = q.s; });
  return K.map((k, z) => { const sy = K[z + 1]?.ilk ?? sayfalar.length; let ms = -1, me = sy; for (let s = k.son + 1; s < sy; s++) { if (ms < 0 && msSayfa(sayfalar[s])) ms = s; else if (ms >= 0 && kapakSayfa(sayfalar[s])) { me = s; break; } }
    const on = sayfalar.slice(Math.max(0, kapakBul(sayfalar, k.ilk)), k.ilk + 1).flatMap(p => p.S.map(s => s.t)).join('\n'), B = kunye(on, dosya); k.sorular.forEach(q => { if (!q.bolum) q.bolum = q.puan >= 11 ? 'B' : 'A'; q.konu = konuTahmin(metin(sayfalar, q.kutu)); }); const an = ms >= 0 ? anahtarCoz(sayfalar, k.sorular.length, ms, me) : null; return {...B, x: enler(sayfalar, k.sorular), sorular: k.sorular, ...(an?.length ? {anahtar: an} : {})}; });
}
/** Kâğıdın kapağı ilk sorudan en çok üç sayfa öncededir */
function kapakBul(P, s) { for (let i = s; i >= 0 && i > s - 4; i--) if (P[i].S.some(x => /instructions to candidates/i.test(x.t))) return i; return s - 2; }
/** Sorunun sayfa sayfa yeri. Cevap için bırakılan noktalı satırlar, üst ve alt bilgiler dışarıda kalır */
function kutular(P, s0, y0, s1, y1) {
  const o = []; for (let s = s0; s <= s1 && s < P.length; s++) { const {h, S} = P[s], ilk = s === s0, ust0 = ilk ? y0 - 5 : h * .06, alt0 = s === s1 ? Math.min(h * .945, y1 - 7) : h * .945;
    const I = S.filter(q => q.y >= ust0 - 1 && q.y < alt0), nk = I.find(q => noktali(q.t)), dolu = I.filter(q => !noktali(q.t) && !suslu(q) && (!nk || q.y < nk.y)); if (!dolu.length) { if (ilk) o.push([s, ust0, Math.min(alt0, ust0 + 60)]); continue; }
    const sus = dolu.length ? S.filter(q => q.y >= ust0 && suslu(q) && q.y > dolu.at(-1).y).map(q => q.y)[0] : null, ust = ilk ? ust0 : Math.max(h * .045, ...S.filter(q => suslu(q) && q.y < dolu[0].y).map(q => q.alt + 1)), alt = Math.min(alt0, nk ? nk.y - 9 : 1e9, sus ? sus - 3 : 1e9); if (alt - ust > 9) o.push([s, +ust.toFixed(1), +alt.toFixed(1)]); if (nk && s1 > s && S.filter(q => q.y > nk.y && !noktali(q.t) && !suslu(q)).length === 0 && !P.slice(s + 1, s1 + 1).some((p, i) => p.S.some(q => !noktali(q.t) && !suslu(q) && (s + 1 + i < s1 || q.y < y1 - 7)))) break; }
  return o;
}
const metin = (P, K) => K.flatMap(([s, a, b]) => P[s].S.filter(q => q.y >= a - 1 && q.y < b && !suslu(q)).map(q => q.t)).join(' ');
/** Yazının sayfadaki eni: kenar boşlukları ekranda yer kaplamasın */
function enler(P, Q) { let a = 1e9, b = 0, w = 595; for (const q of Q) for (const [s, u, v] of q.kutu) { w = P[s].w; for (const r of P[s].S) if (r.y >= u && r.y < v && !noktali(r.t) && !suslu(r)) { a = Math.min(a, r.x); b = Math.max(b, r.x2); } } return a > b ? [0, 1] : [Math.max(0, (a - 9) / w), Math.min(1, (b + 9) / w)].map(x => +x.toFixed(4)); }
const AY = {may: 'Mayıs', november: 'Kasım', nov: 'Kasım'};
/** Kapaktan ve dosya adından kâğıdın künyesi */
export function kunye(on, dosya = '') {
  const D = dosya.replace(/\.pdf$/i, '').replace(/[_+-]+/g, ' '), T = on + '\n' + D, kagit = +(T.match(/paper\s*([123])\b/i)?.[1] || T.match(/\bp([12])\b/i)?.[1] || 1), hl = /higher level|\bHL\b/i.test(T) && !/standard level/i.test(on), d = T.match(/\b(may|november|nov)\b\W{0,3}(20\d\d)/i) || (m => m && [0, m[1].toUpperCase() === 'M' ? 'may' : 'november', '20' + m[2]])(T.match(/\b([MN])(\d\d)\b/)), tz = T.match(/\bTZ\s*([0-3])\b/i)?.[1], orn = /specimen/i.test(T), s = on.match(/(\d)\s*hours?(?:\s*(\d{1,2})\s*minutes?)?/i);
  const yil = d ? `${AY[d[1].toLowerCase()]} ${d[2]}` : orn ? 'Örnek kâğıt' : '', ad = yil ? `${yil}, Paper ${kagit}${tz && tz !== '0' ? ` TZ${tz}` : ''}${hl ? ' HL' : ''}` : D.trim().slice(0, 60) || `Paper ${kagit}`;
  return {kagit: kagit === 2 ? 2 : 1, ad, hl, dk: s ? +s[1] * 60 + +(s[2] || 0) : null, aa: !/applications and interpretation/i.test(T)};
}
export const anahtarMi = sayfalar => sayfalar.slice(0, 3).some(msSayfa) && !sayfalar.slice(0, 3).some(kapakSayfa);
/** Puanlama anahtarında her sorunun yeri: "Section A"dan sonra sol kenarda sırayla 1. 2. 3. … */
export function anahtarCoz(P, n, s0 = 0, s1 = P.length) {
  const T = P.flatMap((p, s) => s < s0 || s >= s1 ? [] : p.S.map(q => ({...q, s}))), b = Math.max(0, T.findIndex(q => /^section a$/i.test(q.t))), R = []; let i = b, sol = null; const no = q => +(q.t.match(/^(\d{1,2})\s*\.(?!\d)/)?.[1] || 0);
  for (let k = 1; k <= n; k++) { const j = T.findIndex((q, z) => z >= i && no(q) === k && (sol == null || Math.abs(q.x - sol) < 26)); if (j < 0) break; sol ??= T[j].x; R.push({no: k, s: T[j].s, y: T[j].y}); i = j + 1; }
  return R.map((r, k) => { const e = R[k + 1] || {s: Math.min(s1 - 1, r.s + 3), y: 1e9}, kutu = []; for (let s = r.s; s <= e.s; s++) { const h = P[s].h, u = s === r.s ? r.y - 6 : h * .055, a = s === e.s ? Math.min(h * .95, e.y - 7) : h * .95; if (a - u > 14 && P[s].S.some(q => q.y >= u && q.y < a && !suslu(q))) kutu.push([s, +u.toFixed(1), +a.toFixed(1)]); } return {no: r.no, kutu}; });
}

/* ---------- konu tahmini: her sözcük bir konuya puan verir ---------- */
const IZ = [
  [/arithmetic (sequence|series|progression)|common difference/gi, '1.2', 6], [/each (row|week|day|month|year) after|more .{0,14}than the (row|previous|one)/gi, '1.2', 5], [/geometric (sequence|series|progression)|common ratio/gi, '1.3', 6], [/infinite (geometric )?(sum|series|sequence)|sum to infinity|S\s?∞/gi, '1.8', 9], [/compound(ed)?|interest|invest|depreciat|savings? account|annual rate/gi, '1.4', 4], [/(los|increas|decreas|grow|reduc|fall|ris)\w* .{0,14}\d(\.\d+)?\s?\\?%/gi, '1.4', 3], [/\blog|\\?\bln|logarithm/gi, '1.7', 1.7], [/in terms of p\b|terms of\s+p\s+and\s+q/gi, '1.7', 3], [/prove|proof|consecutive (odd|even|integers)|divisible|multiple of|identity|∈\s?ℤ|mathbb\{Z\}/gi, '1.6', 3], [/binomial theorem|expansion|coefficient of|term in x|constant term/gi, '1.9', 7], [/standard form|a\s?×\s?10/gi, '1.1', 5],
  [/gradient of (the )?line|perpendicular|equation of\s+(the )?(line|L)\b|line\s+L\b|\bL\s?1\b|midpoint of/gi, '2.1', 3.4], [/inverse function|f\s?[−–-]\s?1|domain|range of f/gi, '2.2', 2.5], [/composite|\(\s?[fgh]\s?[∘◦°o]\s?[fgh]\s?\)|\bfog\b/gi, '2.5', 5], [/quadratic|parabola|vertex|axis of symmetry/gi, '2.6', 4], [/discriminant|equal roots|real roots|distinct (real )?(roots|solutions)|no real/gi, '2.7', 7], [/asymptote|rational function/gi, '2.8', 4], [/translat(ed|ion)|vertical stretch|horizontal stretch|stretch(ed)? (by|parallel|with|of scale)|reflected in|transformation/gi, '2.11', 5], [/graphs of\s+f\s+and\s+g\s+(intersect|meet)|exactly (two|three) (real )?solutions/gi, '2.10', 4], [/exponential (function|model|decay|growth)|half-life|radioactive|initial(ly)? .{0,8}(temperature|population|mass)|temperature after|halves every/gi, '2.9', 4],
  [/sphere|cone|cylinder|pyramid|cuboid|hemisphere|prism|surface area|coordinates of the midpoint/gi, '3.1', 4], [/triangle|\b(mathrm\{)?[A-D]{2}\}?\s?=\s?\d|bearing|angle of (elevation|depression)|sine rule|cosine rule|quadrilateral/gi, '3.3', 3], [/\bsector\b|\barc\b|circle with cent(re|er)/gi, '3.4', 4], [/sin\s?2|cos\s?2|obtuse|acute|sin\s?2?\s?[θx].{0,14}cos/gi, '3.6', 2], [/ferris|tide|high tide|amplitude|period of|depth of (the )?water|big wheel|a\s?\\?(sin|cos)\s?\(?\s?b/gi, '3.7', 5], [/tan\s?x|2\s?sin|2\s?cos|0\s?[≤<]\s?[xθ]\s?[≤<]\s?(2π|π|360)/gi, '3.8', 2],
  [/fair (coin|die|dice|spinner)|spun|E\\?\w*\}?\s?\(X\)/gi, '4.7', 3], [/box.and.whisker|interquartile|cumulative frequency|histogram|outlier|quartile/gi, '4.2', 5], [/sampling|random sample|stratified|systematic/gi, '4.1', 3], [/mean of|standard deviation|variance|median|mode\b|frequency table/gi, '4.3', 2.4], [/regression|correlation|pearson|scatter/gi, '4.4', 7], [/probability/gi, '4.5', 1.4], [/independent|mutually exclusive|venn|P\}?\s?\(\s?A/gi, '4.6', 3], [/tree diagram|without replacement|conditional/gi, '4.11', 4], [/discrete random variable|probability distribution|expected (value|number)|fair game|E\s?\(\s?X\s?\)/gi, '4.7', 5], [/binomial(ly)? distribut|B\s?\(\s?\d|exactly \d|at least (one|two|three|\d)/gi, '4.8', 3], [/normal(ly)? distribut|∼\s?N\s?\(|sim\s?(\\mathrm\{)?N/gi, '4.9', 8],
  [/tangent (to|at)|gradient of the (graph|curve)|normal (to|at)|equation of the tangent/gi, '5.4', 5], [/derivative|differentiat|f\s?[′']\s?\(|dy\s?\/?\s?dx|rate (of change|at which|of increase)/gi, '5.3', 3], [/local (maximum|minimum)|stationary|second derivative|inflexion|inflection|f\s?[″"]|concave/gi, '5.8', 4], [/integrat|∫|\\int|antiderivative/gi, '5.5', 5], [/area (of the )?(region|enclosed|bounded|shaded)|area enclosed|region enclosed|is enclosed (by|between)|shaded region|total amount/gi, '5.11', 4.5], [/velocity|acceleration|displacement|particle|at rest|distance travelled/gi, '5.9', 6], [/maximi[sz]e|minimi[sz]e|optimi|least (cost|area|amount)|greatest (possible )?(area|volume|value)|volume is (greatest|a maximum)|rectangle .{0,60}(curve|graph)/gi, '5.8', 4],
];
export function konuTahmin(t) { const P = {}; for (const [r, k, a] of IZ) { const n = Math.min(4, (t.match(r) || []).length); if (n) P[k] = (P[k] || 0) + a * (1 + .35 * (n - 1)); } const l = Object.entries(P).sort((a, b) => b[1] - a[1]); return l.length ? l[0][0] : '2.4'; }

/* ================= tarayıcı ================= */
const YOL = a => new URL('v/pdfjs/' + a, document.baseURI).href; let PJ = null; const B = new Map();
async function motorPdf() { if (!PJ) { PJ = await import(/* @vite-ignore */ YOL('pdf.min.mjs')); PJ.GlobalWorkerOptions.workerSrc = YOL('pdf.worker.min.mjs'); } return PJ; }
const ac = async veri => { const p = await motorPdf(); return p.getDocument({data: veri, standardFontDataUrl: YOL('yazi/'), wasmUrl: YOL('wasm/'), useWasm: false, enableXfa: false, disableWorkerRendering: true, verbosity: 0}).promise; };
/** Dosya deposu: tarayıcının kendi veritabanı, bu bilgisayarda */
const vt = () => new Promise((ok, h) => { const i = indexedDB.open('koltuk-kagit', 1); i.onupgradeneeded = () => i.result.createObjectStore('pdf'); i.onsuccess = () => ok(i.result); i.onerror = () => h(i.error); });
const is = async (tur, f) => { const d = await vt(); try { return await new Promise((ok, h) => { const t = d.transaction('pdf', tur), r = f(t.objectStore('pdf')); t.oncomplete = () => ok(r.result); t.onerror = () => h(t.error); t.onabort = () => h(t.error); }); } finally { d.close(); } };
export const pdfYaz = (id, b) => is('readwrite', s => s.put(b, id)), pdfOku = id => is('readonly', s => s.get(id)), pdfSil = id => { B.delete(id); return is('readwrite', s => s.delete(id)); };
export const kimlikVer = async b => 'p' + [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
/** Açık belge: aynı kâğıt her soruda yeniden çözülmesin */
export function belge(id) { if (!B.has(id)) { if (B.size > 3) { const [e, p] = B.entries().next().value; B.delete(e); p.then(d => d.destroy?.()).catch(() => {}); } const p = pdfOku(id).then(v => { if (!v) throw new Error('yok'); return ac(new Uint8Array(v.slice(0))); }); p.catch(() => B.delete(id)); B.set(id, p); } return B.get(id); }
/** Bütün sayfaların satırları. haber(sayfa, toplam, satırlar): tarama ışığı bununla ilerler */
export async function sayfaOku(d, haber) { const o = []; for (let i = 1; i <= Math.min(d.numPages, 300); i++) { const p = await d.getPage(i), g = p.getViewport({scale: 1}), t = await p.getTextContent(); const S = {w: g.width, h: g.height, S: satirlar(t.items, g)}; o.push(S); await haber?.(i, d.numPages, S); } return o; }
/** Sayfanın bir şeridini çiz; altta ve üstte kalan boş satırları at. kutu: [sayfa(0'dan), üst, alt], x: [sol, sağ] oran */
export async function seritCiz(d, [s, a, b], x, en, dpr = 2) {
  const p = await d.getPage(s + 1), g1 = p.getViewport({scale: 1}), W = g1.width * (x[1] - x[0]), k = en * dpr / W, c = document.createElement('canvas'); c.width = Math.round(en * dpr); c.height = Math.max(2, Math.round((Math.min(b, g1.height) - a) * k)); const g = p.getViewport({scale: k, offsetX: -x[0] * g1.width * k, offsetY: -a * k}), z = c.getContext('2d', {willReadFrequently: true}); z.fillStyle = '#fff'; z.fillRect(0, 0, c.width, c.height); await p.render({canvas: c, canvasContext: z, viewport: g, background: '#ffffff'}).promise;
  const {data} = z.getImageData(0, 0, c.width, c.height), dolu = y => { const o = y * c.width * 4; for (let i = o; i < o + c.width * 4; i += 8) if (data[i] < 205 || data[i + 1] < 205 || data[i + 2] < 205) return true; return false; }; const orta = y => { const o = y * c.width * 4, a = Math.round(c.width * .05), b = Math.round(c.width * .95); let n = 0; for (let i = a; i < b; i += 2) if (data[o + i * 4] < 205) n++; return n * 2 / (b - a); };
  let u = 0, v = c.height - 1; while (u < v && !dolu(u)) u++; while (v > u && !orta(v)) v--; let ce = v; while (ce > u && orta(ce) > .8) ce--; if (ce < v && v - ce < 5 * dpr) { v = ce; while (v > u && !orta(v)) v--; } if (v - u < 4) return null; const pay = Math.round(4 * k); u = Math.max(0, u - pay); v = Math.min(c.height - 1, v + pay);
  const y = document.createElement('canvas'); y.width = c.width; y.height = v - u + 1; y.getContext('2d').drawImage(c, 0, u, c.width, y.height, 0, 0, c.width, y.height); y.style.width = '100%'; return y;
}
