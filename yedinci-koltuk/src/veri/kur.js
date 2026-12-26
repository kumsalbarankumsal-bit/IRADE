// Soru yazarken kullanılan ortak parçalar: rastgele seçim, TeX yazımı, ortam ve şekil kurucuları. Hiçbir soru dosyasına bağlı değildir.
import {sayiTex} from '../mat/ifade.js';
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
