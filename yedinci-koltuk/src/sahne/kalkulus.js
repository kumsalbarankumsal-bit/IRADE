// Kalkülüs takımı: kesen, teğet, eğim üçgeni, işarete göre renklenen eğri. Leibniz'in şehirleri bunlarla çizilir.
import {Egri, Duzlem, Perde, rakam, trs, levha} from './cizim.js';
import {pano, Cubuk, Bulut, kirik} from './istat.js';
/** (x,y) noktasından geçen m eğimli doğru; çerçevenin dışı kırpılır. m = Infinity dikey doğru */
export function dogru(e, G, x, y, m, z = .05) {
  const L = [], ek = (a, b) => { if (a >= G.x0 - 1e-9 && a <= G.x1 + 1e-9 && b >= G.y0 - 1e-9 && b <= G.y1 + 1e-9) L.push([a, b]); };
  if (!Number.isFinite(m)) L.push([x, G.y0], [x, G.y1]); else { ek(G.x0, y + m * (G.x0 - x)); ek(G.x1, y + m * (G.x1 - x)); if (Math.abs(m) > 1e-9) { ek(x + (G.y0 - y) / m, G.y0); ek(x + (G.y1 - y) / m, G.y1); } }
  if (L.length < 2) return e.ciz(() => null);
  let a = L[0], b = L[1], d = -1; for (const p of L) for (const q of L) { const k = Math.hypot((p[0] - q[0]) * G.sx, (p[1] - q[1]) * G.sy); if (k > d) { d = k; a = p; b = q; } }
  if (a[0] > b[0]) [a, b] = [b, a]; return e.duz(G.p(a[0], a[1], z), G.p(b[0], b[1], z));
}
/** Ekranda hep aynı boyda duran teğet parçası */
export function teget(e, G, x, y, m, L = 1.35, z = .06) { const dx = G.sx, dy = m * G.sy, h = Math.hypot(dx, dy) || 1, X = G.X(x), Y = G.Y(y); return e.duz([X - dx / h * L, Y - dy / h * L, z], [X + dx / h * L, Y + dy / h * L, z]); }
/** Eğim üçgeni: önce sağa, sonra yukarı */
export const basamak = (e, G, x1, y1, x2, y2, z = .05) => { const a = G.p(x1, y1, z), b = G.p(x2, y1, z), c = G.p(x2, y2, z), l1 = Math.abs(b[0] - a[0]), l2 = Math.abs(c[1] - b[1]), t = l1 / (l1 + l2 || 1); return e.ciz(u => u <= t ? [a[0] + (b[0] - a[0]) * (t ? u / t : 1), a[1], z] : [b[0], b[1] + (c[1] - b[1]) * (u - t) / (1 - t || 1), z]); };
/** Koşula göre iki renge ayrılan eğri: fn(f, x => bool, a, b) */
export function ikiRenk(G, {r1 = '#8ff0d0', r2 = '#ff9fb8', kal = 6.5, n = 360} = {}) { const A = G.egri({r: r1, kal, n}), B = G.egri({r: r2, kal, n}); return {A, B, fn(f, k, a, b) { A.fn(x => k(x) ? f(x) : NaN, a, b); B.fn(x => k(x) ? NaN : f(x), a, b); return this; }, set guc(v) { A.guc = B.guc = v; }}; }
/** Kapalı çokgen çizgi: köşeler [x,y,z] */
export const cevre = (e, K) => e.ciz(u => { const k = u * K.length, i = Math.min(K.length - 1, Math.floor(k)), f = k - i, a = K[i], b = K[(i + 1) % K.length]; return [0, 1, 2].map(j => (a[j] || 0) + ((b[j] || 0) - (a[j] || 0)) * f); });
export {Egri, Duzlem, Perde, rakam, trs, levha, pano, Cubuk, Bulut, kirik};
