// Vaka dosyalarının ortak kısaltmaları
export const M = (k, ad) => ({tur: 'M1', k, ad}), A = (k, ad) => ({tur: 'A1', k, ad}), c = (t, n, f) => ({t, n, f}), son = A('son', 'sonuç'), yol = M('yol', 'yöntem');
const US = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const ust = v => String(v).replace(/-/g, '⁻').replace(/\d/g, d => US[d]);
export const ondalik = k => k >= 0 ? ('1' + '0'.repeat(k)).replace(/\B(?=(\d{3})+$)/g, '.') : '0,' + '0'.repeat(-k - 1) + '1';
/** Türkçe ondalık, düz metin için: 1.5 → 1,5 ve −2 */
export const ts = (v, b = 2) => String(+(+v).toFixed(b)).replace('.', ',').replace('-', '−');
/** TeX içinde ondalık: 1.5 → 1{,}5 */
export const tx = (v, b = 2) => String(+(+v).toFixed(b)).replace('.', '{,}');
/** Toplamda işaretli terim: +3 ya da −3 */
export const isr = (v, b = 2) => (v < 0 ? '-' : '+') + tx(Math.abs(v), b);
