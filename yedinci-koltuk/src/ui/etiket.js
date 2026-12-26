// Haritadaki şehir adları: noktanın sekiz yanından boş olanı seçer, üst üste binmez.
const YAN = {sag: [0, 0, 0], sol: [-1, -26, 0], sagalt: [0, 0, 13], solalt: [-1, -20, 15], sagust: [0, 0, -14], solust: [-1, -20, -15], ust: [-.5, -13, -23], alt: [-.5, -13, 21]};
/** e: {x, y, w, h}; nokta (x, y), yazının boyu w×h. Dönen: [sol, üst, sağ, alt] */
export const kutu = (e, y) => { const [c, dx, dy] = YAN[y], l = e.x + 13 + c * e.w + dx, t = e.y - 10 + dy; return [l, t, l + e.w, t + e.h]; };
/** Önemliler başta gelen liste; her biri {x, y, w, h, once, simdi}. Yeri iyiyse kıpırdamaz. */
export function yerlestir(L) {
  const Y = L.map(e => YAN[e.simdi] ? e.simdi : YAN[e.once] ? e.once : 'sag'), K = L.map((e, i) => kutu(e, Y[i]));
  const bedel = (i, k) => { let c = 0; L.forEach((o, j) => { if (j === i) return; const q = K[j], w = Math.min(k[2], q[2]) - Math.max(k[0], q[0]) + 4, h = Math.min(k[3], q[3]) - Math.max(k[1], q[1]) + 2; if (w > 0 && h > 0) c += w * h + 60; if (o.x > k[0] - 6 && o.x < k[2] + 6 && o.y > k[1] - 5 && o.y < k[3] + 5) c += 70; }); return c; };
  // her tur: en sıkışık ad, en boş yanına geçer; sonda önemliler gelir, ötekiler onlara yer açar
  for (let t = 0; t < 6; t++) { let oynadi = false;
    for (let i = L.length - 1; i >= 0; i--) { let en = bedel(i, K[i]); if (!en) continue; for (const y of new Set([L[i].once, ...Object.keys(YAN)])) { if (!YAN[y]) continue; const k = kutu(L[i], y), c = bedel(i, k); if (c < en - 1) { en = c; Y[i] = y; K[i] = k; oynadi = true; } } }
    if (!oynadi) break; }
  return Y;
}
/** Kürenin kenarında yer kalmayınca önemsiz ad gizlenir */
export function sigmayan(L, Y) { const g = []; return L.map((e, i) => { const k = kutu(e, Y[i]), c = g.some(q => Math.min(k[2], q[2]) - Math.max(k[0], q[0]) > 1 && Math.min(k[3], q[3]) - Math.max(k[1], q[1]) > 1); if (!c) g.push(k); return c; }); }
export function etiketDuzeni(kok = document) {
  const E = [...kok.querySelectorAll('.sehirE')].filter(e => e.style.visibility !== 'hidden').sort((a, b) => b.dataset.o - a.dataset.o);
  const L = E.map(e => { const r = e.getBoundingClientRect(), c = e.firstElementChild; return {x: r.left, y: r.top + 10, w: c.offsetWidth, h: c.offsetHeight, once: e.dataset.once, simdi: e.dataset.y}; });
  const Y = yerlestir(L), S = sigmayan(L, Y); Y.forEach((y, i) => { if (E[i].dataset.y !== y) E[i].dataset.y = y; E[i].classList.toggle('skl', S[i]); });
}
