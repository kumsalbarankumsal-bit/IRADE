// Hesap makinesi: TI‑84 yazımıyla çalışan küçük derleyici. Metin → f(x). Örtük çarpma bölmeyle aynı sırada: 1/2x = (1/2)·x
import {integre, turevle, komb} from './ifade.js';
import {normalcdf, invNorm, binompdf, binomcdf} from './dagilim.js';
const COK = {binompdf: [3, 3], binomcdf: [3, 4], normalcdf: [2, 4], invnorm: [1, 3], nint: [3, 4], fnint: [3, 4], nderiv: [2, 3], logbase: [2, 2]};
const TEK = {sin: 't', cos: 't', tan: 't', asin: 'a', acos: 'a', atan: 'a', ln: Math.log, log: Math.log10, sqrt: Math.sqrt, abs: Math.abs, exp: Math.exp, cbrt: Math.cbrt};
const AD = Object.keys({...COK, ...TEK}).concat('ncr', 'ans', 'pi', 'y1', 'y2').sort((a, b) => b.length - a.length);
export class MakineHatasi extends Error {}
const H = m => { throw new MakineHatasi(m); };
function hazirla(s) { return s.replace(/−|–/g, '-').replace(/[yY]([₁₂12])(?!\d)/g, (m, a) => 'Y' + ({'₁': 1, '₂': 2}[a] || a)).replace(/[×·∙]/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/²/g, '^2').replace(/³/g, '^3').replace(/(sin|cos|tan)\s*(?:⁻¹|\^\s*\(?-1\)?)/gi, 'a$1').replace(/arc(sin|cos|tan)/gi, 'a$1').replace(/⁻¹/g, '^(-1)'); }
function bol(s) {
  const T = [], yig = []; let i = 0;
  while (i < s.length) {
    const c = s[i]; if (/\s/.test(c)) { i++; continue; }
    if (/\d/.test(c) || (/[.,]/.test(c) && /\d/.test(s[i + 1] || '') && !(c === ',' && yig.at(-1)))) { const vir = yig.at(-1) !== 1, m = (vir ? /^\d*(?:[.,]\d+)?/ : /^\d*(?:\.\d+)?/).exec(s.slice(i))[0]; T.push({t: 'n', v: +m.replace(',', '.')}); i += m.length; continue; }
    if (/[a-zA-Z]/.test(c)) { const r = s.slice(i).toLowerCase(), a = AD.find(q => r.startsWith(q)); if (a) { T.push({t: 'f', v: a}); i += a.length; if (COK[a]) { let j = i; while (/\s/.test(s[j] || '')) j++; if (s[j] === '(') { let d = 0, k = j; for (; k < s.length; k++) { if (s[k] === '(') d++; else if (s[k] === ')' && !--d) break; } T.push({t: '('}); yig.push(s.slice(j, k).includes(';') ? 2 : 1); i = j + 1; } } continue; } if (/[xX]/.test(c)) T.push({t: 'x'}); else if (c === 'e') T.push({t: 'n', v: Math.E}); else H(`“${c}” harfini tanımıyorum. Değişken olarak x kullan.`); i++; continue; }
    if (c === '(') yig.push(0); if (c === ')') yig.pop();
    if (c === ',' || c === ';') { T.push({t: ';'}); i++; continue; } if ('+-*/^()!°'.includes(c)) { T.push({t: c}); i++; continue; } H(`“${c}” işaretini tanımıyorum.`);
  }
  return T;
}
/** {f(x), x: içinde x var mı} */
export function derle(metin, {derece = false, ans = 0, Y = []} = {}) {
  const T = bol(hazirla(metin)); let p = 0, xv = false; const k = derece ? Math.PI / 180 : 1, bak = () => T[p]?.t, bas = t => t && (t.t === 'n' || t.t === 'x' || t.t === '(' || (t.t === 'f' && t.v !== 'ncr'));
  if (!T.length) H('');
  function top() { let a = carp(); while (bak() === '+' || bak() === '-') { const i = T[p++].t === '+' ? 1 : -1, l = a, r = carp(); a = x => l(x) + i * r(x); } return a; }
  function carp() { let a = tekli(); for (;;) { const t = T[p]; if (!t) break; const l = a; if (t.t === '*') { p++; const r = tekli(); a = x => l(x) * r(x); } else if (t.t === '/') { p++; const r = tekli(); a = x => l(x) / r(x); } else if (t.t === 'f' && t.v === 'ncr') { p++; const r = tekli(); a = x => komb(l(x), r(x)); } else if (bas(t)) { const r = us(); a = x => l(x) * r(x); } else break; } return a; }
  function tekli() { if (bak() === '-') { p++; const a = tekli(); return x => -a(x); } if (bak() === '+') { p++; return tekli(); } return us(); }
  function us() { let a = son(); if (bak() === '^') { p++; const l = a, r = bak() === '-' ? tekli() : us(); a = x => l(x) ** r(x); } return a; }
  function son() { let a = ilk(); for (;;) { if (bak() === '!') { p++; const l = a; a = x => { let r = 1; for (let i = 2; i <= l(x); i++) r *= i; return r; }; } else if (bak() === '°') { p++; const l = a; a = derece ? l : x => l(x) * Math.PI / 180; } else return a; } }
  function kapa() { if (bak() === ')') p++; else if (p < T.length) H('Parantezin içinde bir şey eksik ya da fazla.'); }
  function ilk() {
    const t = T[p++]; if (!t) H('İşlem yarım kaldı.'); if (t.t === 'n') return () => t.v; if (t.t === 'x') { xv = true; return x => x; } if (t.t === '(') { const a = top(); kapa(); return a; }
    if (t.t === 'f') { if (t.v === 'pi') return () => Math.PI; if (t.v === 'ans') return () => ans; if (t.v === 'y1' || t.v === 'y2') { const g = Y[+t.v[1] - 1]; if (!g) H(`Y${'₁₂'[+t.v[1] - 1]} boş. Grafik ekranında doldur.`); if (bak() === '(') { p++; const a = top(); kapa(); return x => g(a(x)); } xv = true; return g; }
      if (COK[t.v]) { if (bak() !== '(') H(`${t.v} parantez istiyor: ${KULLAN[t.v] || ''}`); p++; const [az, cok] = COK[t.v], once = xv, A = []; do { A.push(top()); } while (bak() === ';' && ++p); kapa(); if (A.length < az || A.length > cok) H(`${t.v} için ${az === cok ? az : az + '–' + cok} değer gerekiyor. Ondalığı nokta ile yaz ya da araya ; koy.`); if (['nint', 'fnint', 'nderiv'].includes(t.v)) xv = once; return cok1(t.v, A); }
      const g = TEK[t.v]; let a; if (bak() === '(') { p++; a = top(); kapa(); } else a = us(); return g === 't' ? x => { const v = Math[t.v](a(x) * k); return Math.abs(v) < 1e-15 ? 0 : v; } : g === 'a' ? x => Math[t.v](a(x)) / k : x => g(a(x)); }
    H(t.t === ')' ? 'Fazladan bir parantez var.' : 'İşlem yarım kaldı.');
  }
  const cok1 = (ad, A) => { const v = (i, x, o) => A[i] ? A[i](x) : o; switch (ad) { case 'binompdf': return x => binompdf(v(0, x), v(1, x), v(2, x)); case 'binomcdf': return x => binomcdf(v(0, x), v(1, x), v(2, x), A[3] && v(3, x)); case 'normalcdf': return x => normalcdf(v(0, x), v(1, x), v(2, x, 0), v(3, x, 1)); case 'invnorm': return x => invNorm(v(0, x), v(1, x, 0), v(2, x, 1)); case 'logbase': return x => Math.log(v(0, x)) / Math.log(v(1, x)); case 'nderiv': return x => turevle(A[0], v(A.length - 1, x)); default: return x => integre(A[0], v(A.length - 2, x), v(A.length - 1, x)); } };
  const f = top(); if (p < T.length) H(bak() === ')' ? 'Fazladan bir parantez var.' : bak() === ';' ? 'Virgül burada ayraç oldu. Ondalıksa iki yanında rakam olsun.' : 'Burayı okuyamadım.'); return {f, x: xv};
}
export const KULLAN = {binompdf: 'binompdf(n; p; x)', binomcdf: 'binomcdf(n; p; x)', normalcdf: 'normalcdf(alt; üst; μ; σ)', invnorm: 'invNorm(alan; μ; σ)', nint: 'nInt(f; a; b)', nderiv: 'nDeriv(f; a)'};
/* ---------- grafik ekranı ---------- */
const N = 1200, kesin = (f, a, b) => { let fa = f(a); for (let i = 0; i < 70; i++) { const m = (a + b) / 2, fm = f(m); if (fm === 0) return m; if ((fa < 0) === (fm < 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
/** İşaret değiştiren yerler. Asimptotu kök sanmaz */
export function sifirlar(f, a, b) { const K = [], h = (b - a) / N; let x0 = a, y0 = f(a), en = 0; for (let i = 0; i <= N; i++) { const y = Math.abs(f(a + i * h)); if (Number.isFinite(y)) en = Math.max(en, Math.min(y, 1e6)); } const ekle = x => { if (!K.some(k => Math.abs(k - x) < h * .6)) K.push(Math.abs(x) < 1e-10 ? 0 : x); };
  for (let i = 1; i <= N; i++) { const x = a + i * h, y = f(x); if (y0 === 0) ekle(x0); else if (Number.isFinite(y) && Number.isFinite(y0) && y * y0 < 0) { const r = kesin(f, x0, x); if (Math.abs(f(r)) < 1e-6 * Math.max(1, Math.min(Math.abs(y0), Math.abs(y)) * 1e3)) ekle(r); } else if (Number.isFinite(y0) && i < N) { const z = f(x + h); if (Math.abs(y) < 1e-3 * en && Math.abs(y) <= Math.abs(y0) && Math.abs(y) <= Math.abs(z)) { const m = altin(q => Math.abs(f(q)), x0, x + h); if (Math.abs(f(m)) < 1e-9 * Math.max(1, en)) ekle(m); } } x0 = x; y0 = y; } if (y0 === 0) ekle(x0); return K.sort((p, q) => p - q); }
export function altin(f, a, b) { const g = (Math.sqrt(5) - 1) / 2; let c = b - g * (b - a), d = a + g * (b - a), fc = f(c), fd = f(d); for (let i = 0; i < 90; i++) { if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f(d); } } return (a + b) / 2; }
/** Yerel en büyük (1) ve en küçük (−1) noktalar */
export function tepeler(f, a, b) { const O = [], h = (b - a) / N; for (let i = 1; i < N; i++) { const x = a + i * h, y = f(x), l = f(x - h), r = f(x + h); if (![y, l, r].every(Number.isFinite)) continue; for (const s of [1, -1]) if (s * y > s * l && s * y >= s * r) { const m = altin(q => -s * f(q), x - h, x + h), v = f(m), u = Math.abs(f(m - h) - v) + Math.abs(f(m + h) - v); if (Math.abs(f(m + h * 1e-3) - v) < .05 * u + 1e-12) { const d = turevle(f, m, h * .05); let z = m; if (Number.isFinite(d)) { const t = q => turevle(f, q, h * .05); if (t(m - h) * t(m + h) < 0) z = kesin(t, m - h, m + h); } O.push({x: Math.abs(z) < 1e-9 ? 0 : z, y: f(z), s}); } } } return O; }
