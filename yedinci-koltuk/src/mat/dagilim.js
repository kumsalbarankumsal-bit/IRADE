// Dağılımlar ve veri: binom, normal, tek ve iki değişkenli istatistik. TI‑84'teki adlarıyla aynı sonuçları verir.
import {integre, komb} from './ifade.js';
export const fi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
/** Standart normalin soldan alanı */
export const normCdf = z => z > 9 ? 1 : z < -9 ? 0 : .5 + (z < 0 ? -1 : 1) * integre(fi, 0, Math.abs(z));
/** Soldan alanı verilen z */
export function normTers(p) { if (!(p > 0 && p < 1)) return NaN; let a = -9, b = 9, z = 0; for (let i = 0; i < 60; i++) { const f = normCdf(z) - p; if (Math.abs(f) < 1e-14) break; if (f > 0) b = z; else a = z; const y = z - f / fi(z); if (y === z) break; z = y > a && y < b ? y : (a + b) / 2; } return z; }
export const normalcdf = (a, b, m = 0, s = 1) => normCdf((b - m) / s) - normCdf((a - m) / s);
export const invNorm = (p, m = 0, s = 1) => m + s * normTers(p);
export const binompdf = (n, p, k) => komb(n, k) * p ** k * (1 - p) ** (n - k);
export const binomcdf = (n, p, a, b) => { if (b === undefined) { b = a; a = 0; } let t = 0; for (let k = Math.max(0, a); k <= Math.min(n, b); k++) t += binompdf(n, p, k); return t; };
const top = l => l.reduce((a, x) => a + x, 0), orta = l => { const n = l.length, m = n >> 1; return n % 2 ? l[m] : (l[m - 1] + l[m]) / 2; };
/** 1‑Var Stats. f: sıklıklar (isteğe bağlı). Çeyrekler ortancayı dışarıda bırakarak, TI‑84 ve IB'deki gibi */
export function tekDegisken(x, f) { const l = (f ? x.flatMap((v, i) => Array(f[i]).fill(v)) : [...x]).sort((a, b) => a - b), n = l.length, o = top(l) / n, k = l.reduce((a, v) => a + (v - o) ** 2, 0), m = n >> 1; return {n, top: top(l), ort: o, s: Math.sqrt(k / n), sx: Math.sqrt(k / (n - 1)), min: l[0], q1: orta(l.slice(0, m)), med: orta(l), q3: orta(l.slice(n - m)), max: l[n - 1]}; }
/** LinReg(ax+b) */
export function dogrusal(x, y) { const n = x.length, mx = top(x) / n, my = top(y) / n, sxy = top(x.map((v, i) => (v - mx) * (y[i] - my))), sxx = top(x.map(v => (v - mx) ** 2)), syy = top(y.map(v => (v - my) ** 2)), a = sxy / sxx; return {a, b: my - a * mx, r: sxy / Math.sqrt(sxx * syy), mx, my, n}; }
