// Soru yazarken kullanılan ortak parçalar: rastgele seçim, TeX yazımı, ortam ve şekil kurucuları. Hiçbir soru dosyasına bağlı değildir.
import {sayiTex} from '../mat/ifade.js';
import {binomcdf, normalcdf} from '../mat/dagilim.js';
export const tam = (r, a, b) => a + Math.floor(r() * (b - a + 1)), sec = (r, l) => l[Math.floor(r() * l.length)];
export const N = (v, b) => sayiTex(b == null ? String(+(+v).toFixed(10)) : (+v).toFixed(b));
export const uc = (v, n = 3) => { const a = Math.abs(v); if (!a) return '0'; const k = Math.floor(Math.log10(a)); return k >= n - 1 ? sayiTex(String(Math.round(v / 10 ** (k - n + 1)) * 10 ** (k - n + 1))) : sayiTex(v.toFixed(Math.min(12, n - 1 - k))); };
export const M = (k, ad) => ({tur: 'M1', k, ad}), A = (k, ad) => ({tur: 'A1', k, ad}), c = (t, n, f) => f ? ({t, n, f}) : ({t, n});
/** işaretli yazımlar: -3 · +5 · (-3) */
export const eksi = v => v < 0 ? `-${N(-v)}` : N(v), art = v => v < 0 ? `-${N(-v)}` : `+${N(v)}`, par = v => v < 0 ? `(${eksi(v)})` : N(v);
const ebob = (a, b) => b ? ebob(b, a % b) : Math.abs(a);
export {ebob};
/** Sade kesir: ks(2,-4) → -\frac{1}{2}, ks(6,3) → 2 */
export const ks = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = ebob(p, q) || 1; p /= g; q /= g; return q === 1 ? eksi(p) : `${p < 0 ? '-' : ''}\\frac{${N(Math.abs(p))}}{${N(q)}}`; };
/** Toplam içinde kesir: +\frac12 ya da -\frac12; 0 → '' */
export const ksa = (p, q) => p === 0 ? '' : p / q < 0 ? ks(p, q) : '+' + ks(p, q);
/** x’in katsayısı: 1 → '', -1 → '-', 3 → '3' */
export const kat = v => v === 1 ? '' : v === -1 ? '-' : eksi(v);
export const katk = (p, q) => { const s = ks(p, q); return s === '1' ? '' : s === '-1' ? '-' : s; };
/** Çok terimli: cok([2,-3,1]) → 2x^2-3x+1 */
export const cok = (k, x = 'x') => { const n = k.length - 1; let s = ''; k.forEach((v, i) => { if (!v) return; const u = n - i, b = Math.abs(v); s += (v < 0 ? '-' : s ? '+' : '') + (u && b === 1 ? '' : N(b)) + (u ? x + (u > 1 ? `^{${u}}` : '') : ''); }); return s || '0'; };
/** (x-3) · (x+2) · x */
export const lin = (a, x = 'x') => a === 0 ? x : `(${x}${art(-a)})`;
export const ic = (a, x = 'x') => a === 0 ? x : `${x}${art(-a)}`;
/** Metin içi sayı (TeX değil): −2,5 */
export const ts = (v, b = 2) => String(+(+v).toFixed(b)).replace('.', ',').replace('-', '−');
export const tsa = (v, b = 2) => (v < 0 ? ts(v, b) : '+' + ts(v, b));
/* ---------- ortamlar ---------- */
export const X3 = [.7, 1.9, -1.3];
/** Doğru: her satır üç ayrı noktada sınanır */
export const dogruE = (m, k, ek = {}) => X3.map(x => ({x, y: m * x + k, m, c: k, ...ek}));
/** Fonksiyon kuralı: f(x) ve y */
export const fE = (F, ek = {}, X = X3) => X.map(x => ({x, f: F, y: F(x), ...ek}));
/** Ters fonksiyon: asıl dünya y = f⁻¹(x), öteki dünya y = f(x) (x ile y henüz yer değiştirmemişken) */
export const tersE = (F, G, X = X3, ad = 'f') => ({bil: X.map(x => ({x, y: G(x), [ad]: F, [ad + '⁻¹']: G})), baska: [X.map(x => ({x: G(x), y: x, [ad]: F, [ad + '⁻¹']: G}))]});
/** İki kök: x₁ + x₂ biçimli denklemlerin ortamı */
export const kokE = (ek = {}) => x => ({x, ...ek});
/** Üreteç kutusu: her dosya kendi listesini doldurur */
export const kutu = () => { const L = []; return {L, S: (konu, id, hm, zorluk, uret) => L.push({konu, id: konu + id, hm, zorluk, uret})}; };
/* ---------- olasılık ortamları: P(…) içine ne yazılırsa değeri hesaplanır ---------- */
/** Olay dünyası: P(A), P(B) ve P(A∩B)'den P(A′), P(A∪B), P(A′∩B), P(A|B), P((A∪B)′) … hepsi */
export const olay = ({A, B, AB, a = 'A', b = 'B', ...ek}) => { const H = [[true, false, A - AB], [true, true, AB], [false, true, B - AB], [false, false, 1 - A - B + AB]];
  const tut = (s, x, y) => { const p = /^\((.*)\)'$/.exec(s); if (p) return !tut(p[1], x, y); if (s.includes('∪')) return s.split('∪').some(q => tut(q, x, y)); if (s.includes('∩')) return s.split('∩').every(q => tut(q, x, y)); if (s === a) return x; if (s === a + "'") return !x; if (s === b) return y; if (s === b + "'") return !y; throw new Error(s); };
  const P = (...l) => H.reduce((t, [x, y, p]) => t + (l.every(s => tut(s, x, y)) ? p : 0), 0);
  return {[`P(${a})`]: A, [`P(${b})`]: B, 'P()': ad => { const m = /^P\((.*)\)$/.exec(ad); if (!m) return undefined; try { const [u, v] = m[1].split('|'); return v == null ? P(u) : P(u, v) / P(v); } catch { return undefined; } }, ...ek}; };
const sinirOku = (s, ek) => { const m = /^(?:(-?[^<≤>≥=]+)([<≤]))?([A-Z])([<≤>≥=])(-?[^<≤>≥=]+)$/.exec(s); if (!m) return null; const sy = q => Number.isFinite(+q) ? +q : typeof ek[q] === 'number' ? ek[q] : NaN, v = sy(m[5]), u = {x: m[3], a: -Infinity, b: Infinity, ia: false, ib: false}; if (m[1] != null) { u.a = sy(m[1]); u.ia = m[2] === '≤'; } if (m[4] === '=') Object.assign(u, {a: v, b: v, ia: true, ib: true}); else if (m[4] === '<' || m[4] === '≤') Object.assign(u, {b: v, ib: m[4] === '≤'}); else Object.assign(u, {a: v, ia: m[4] === '≥'}); return Number.isNaN(u.a) || Number.isNaN(u.b) ? null : u; };
/** Dağılım dünyası: P(X≥3), P(2<X≤5), P(X=4), P(X≥3|X≥1); sınırda k gibi bir harf de olabilir. pr({x, a, b, ia, ib}) → olasılık */
export const dagE = (pr, ek = {}) => ({...ek, 'P()': ad => { const g = /^P\((.*)\)$/.exec(ad); if (!g) return undefined; const p = g[1].split('|').map(s => sinirOku(s, ek)); if (p.some(q => !q) || p.length > 2) return undefined; const [u, v] = p; if (!v) return pr(u); const w = {x: u.x, a: Math.max(u.a, v.a), b: Math.min(u.b, v.b), ia: u.a > v.a ? u.ia : u.a < v.a ? v.ia : u.ia && v.ia, ib: u.b < v.b ? u.ib : u.b > v.b ? v.ib : u.ib && v.ib}; return pr(w) / pr(v); }});
const tamSinir = ({a, b, ia, ib}, lo, hi) => [a === -Infinity ? lo : ia ? Math.ceil(a) : Math.floor(a) + 1, b === Infinity ? hi : ib ? Math.floor(b) : Math.ceil(b) - 1];
export const binE = (n, p, ek) => dagE(u => { const [i, j] = tamSinir(u, 0, n); return j < i ? 0 : binomcdf(n, p, i, j); }, {n, p, 'E(X)': n * p, 'Var(X)': n * p * (1 - p), ...ek});
export const norE = (m, s, ek) => dagE(({x, a, b}) => x === 'Z' ? normalcdf(a, b) : normalcdf(a, b, m, s), {'μ': m, 'σ': s, ...ek});
/** Tablo: xs değerleri, ps olasılıkları */
export const tabE = (xs, ps, ek) => dagE(({a, b, ia, ib}) => xs.reduce((t, x, i) => t + ((x > a || (ia && x === a)) && (x < b || (ib && x === b)) ? ps[i] : 0), 0), {'E(X)': xs.reduce((t, x, i) => t + x * ps[i], 0), ...ek});
/** Noktalardan geçen, hiç geri dönmeyen yumuşak eğri (birikimli sıklık grafiği için) */
export const birik = P => { const n = P.length, d = P.slice(1).map((q, i) => (q[1] - P[i][1]) / (q[0] - P[i][0])), m = P.map((_, i) => i === 0 ? 0 : i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); return x => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, u = 1 - t; return P[i][1] * (1 + 2 * t) * u * u + m[i] * h * t * u * u + P[i + 1][1] * t * t * (3 - 2 * t) - m[i + 1] * h * t * t * u; }; };
/** Listeyi aynı zarla karıştır */
export const karistir = (r, l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const tablo = (...satir) => ({tur: 'tablo', satir: satir.map(l => l.map(v => typeof v === 'number' ? N(v) : v))});
/* ---------- kalkülüs: çok terimli bir katsayı listesidir, [3,-2,5] → 3x²−2x+5 ---------- */
const terim = (k, f) => { const n = k.length - 1; let s = ''; k.forEach((v, i) => { if (!v) return; const q = f(Math.abs(v), n - i); if (q != null) s += (v < 0 ? '-' : s ? '+' : '') + q; }); return s || '0'; }, kuv = (x, u) => u === 0 ? '' : u === 1 ? x : `${x}^{${u}}`;
export const X5 = [.7, 1.9, 2.6], pf = k => x => k.reduce((s, v) => s * x + v, 0), tu = k => k.length < 2 ? [0] : k.slice(0, -1).map((v, i) => v * (k.length - 1 - i));
/** f, f′, f″ dünyası; fo1 tek noktada */
export const fo = (k, ek = {}, xs = X5, ad = 'f') => xs.map(x => ({x, [ad]: pf(k), [ad + "'"]: pf(tu(k)), [ad + "''"]: pf(tu(tu(k))), ...ek})), fo1 = (k, x, ek, ad) => fo(k, ek, [x], ad)[0];
/** Türevin ara satırı: 3·2x²−2·5x+4 · yerine koyma: 3·(−2)²−4·(−2)+1 */
export const tuT = (k, x = 'x') => terim(k, (b, u) => !u ? null : u === 1 ? N(b) : `${u}${b === 1 ? '' : '\\cdot' + N(b)}${kuv(x, u - 1)}`);
export const koyT = (k, a) => terim(k, (b, u) => !u ? N(b) : a === 0 ? null : (b === 1 ? '' : N(b) + '\\cdot') + par(a) + (u > 1 ? `^{${u}}` : ''));
/** Ters türev: sade yazımı, ara satırı, fonksiyonu, sınır koyulmuş hâli ve a’dan b’ye değeri [pay, payda] */
/** Kesirliyse büyük parantez, değilse düz: f'(1) · f'(π/4) */
export const pr = t => t.includes('\\frac') ? `\\left(${t}\\right)` : `(${t})`;
/** Hesaptan gelen değer: tam çıktıysa =, çıkmadıysa ≈ ve 3 anlamlı basamak */
export const yak = (ad, v) => Math.abs(v - Math.round(v)) < 1e-9 ? `${ad}=${eksi(Math.round(v))}` : `${ad}\\approx${uc(v)}`;
export const teT = (k, x = 'x') => terim(k, (b, u) => { const q = ks(b, u + 1); return (q === '1' ? '' : q) + kuv(x, u + 1); });
export const teA = (k, x = 'x') => terim(k, (b, u) => !u ? (b === 1 ? '' : N(b)) + x : `\\frac{${b === 1 ? '' : N(b)}${x}^{${u + 1}}}{${u + 1}}`);
export const teF = k => x => k.reduce((s, v, i) => s + v * x ** (k.length - i) / (k.length - i), 0);
export const teK = (k, a) => a === 0 ? '0' : terim(k, (b, u) => { const q = ks(b, u + 1); return (q === '1' ? '' : q + '\\cdot') + par(a) + (u ? `^{${u + 1}}` : ''); });
export const teD = (k, a, b) => { const L = [1, 1, 2, 6, 12, 60][k.length]; return [Math.round(k.reduce((s, v, i) => { const u = k.length - i; return s + v * (b ** u - a ** u) * (L / u); }, 0)), L]; };
