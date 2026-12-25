// Kiel, 1908: her yıl aynı sayıda zırhlı. Filoyu ters çevirip yanına koyunca dikdörtgen olur.
import {THREE, sahneKur, isima, deniz, birlestir, kume, sekil, kabart} from '../yapi.js';
import gsap from 'gsap';
const PAL = {m: '#dfe9ea', m2: '#567f92', z: '#07131a', v: '#ff7a59', l: '#ffd6a0', sis: '#3a5968', gok1: '#456675', gok2: '#0b1a24', gokm: '#e9ddc4', k: '#eef6f4'};
export function gemi() {
  const g = sekil([[-2.35, 0], [-2.2, .30], [-1.1, .40], [.9, .40], [1.9, .26], [2.55, 0], [1.9, -.26], [.9, -.40], [-1.1, -.40], [-2.2, -.30]]), B = (w, h, d) => new THREE.BoxGeometry(w, h, d), C = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), l = [[kabart(g, .34), [0, -.10, 0], [-Math.PI / 2, 0, 0]], [B(1.7, .16, .5), [.05, .31, 0]], [B(.5, .34, .34), [.55, .5, 0]], [B(.3, .26, .3), [-.7, .46, 0]]];
  for (const [x, y] of [[1.45, .30], [-1.35, .30], [-1.85, .30]]) l.push([C(.17, .19, .15), [x, y + .02, 0]], [C(.026, .026, .56, 8), [x + (x > 0 ? .34 : -.34), y + .05, .06], [0, 0, Math.PI / 2]], [C(.026, .026, .56, 8), [x + (x > 0 ? .34 : -.34), y + .05, -.06], [0, 0, Math.PI / 2]]);
  for (const x of [.16, -.32]) l.push([C(.105, .12, .62), [x, .66, 0]]); for (const [x, h] of [[.56, 1.25], [-.72, 1.05]]) l.push([C(.014, .022, h, 6), [x, .5 + h / 2, 0]], [B(.02, .02, .42), [x, .5 + h * .72, 0]]); return birlestir(l);
}
export default function () {
  const s = sahneKur({pal: PAL, p: [13, 3.6, 9], b: [-1, .4, -1], fov: 34, par: .5, gunes: [-.72, .20, -.5], gok: {bulut: 1.2, isin: .5}, sisY: 26, sisU: .016}), {m} = s;
  const su = deniz(s, {w: 210, d: 210, n: 170, dalga: .15, o: {m: '#cfe0e0', m2: '#3f7085', z: '#06121a', ton: .62, par: 1.4, px: 4.6}}); s.sahne.add(su);
  const N = 372, O = .62, BOY = 3.55, EN = 1.12, geo = gemi(), yok = {p: [0, -60, 0], o: .0001};
  const gA = kume(geo.clone(), m({yuz: true, px: 2.9, duz: .16, par: .8, isikli: true}), N), gB = kume(geo.clone(), m({yuz: true, px: 2.9, duz: .16, par: .8, isikli: true, m: '#ffc59c', m2: '#d0633f', z: '#2a0d08'}), N); s.sahne.add(gA, gB);
  const kop = kume(new THREE.PlaneGeometry(3.6, .9).rotateX(-Math.PI / 2).translate(-3.3, 0, 0), isima({r: '#e6f2ef', frag: 'float x=1.-vUv.x;float y=abs(vUv.y-.5)*2.;a=(1.-smoothstep(.0,.12,abs(y-(.15+x*.8))))*(1.-x)*.6;'}), N); s.sahne.add(kop);
  // u1 başlangıç, d artış, n yıl (kesirli olabilir), ters: 0..1 ikinci filo, ust: üstten bakış parlaklığı, yeni: son eklenenleri yak, kay: hizalama
  const yer = [], D = {n: 1, u1: 6, d: 4, dik: 1, ters: 0, ust: 0, yeni: 0};
  function kur() { yer.length = 0; let j = 0; for (let y = 0; y < 14 && j < N; y++) { const a = D.u1 + D.d * y; for (let k = 0; k < a && j < N; k++, j++) yer.push({y, k, a}); } }
  function yaz(t) { const n = D.n, dn = Math.max(1, D.dik), e = D.ters, enK = D.u1 + D.d * (dn - 1), gen = 2 * D.u1 + D.d * (dn - 1), oz = -((enK + (gen - enK) * e) * EN) / 2 + EN / 2, ox = (dn - 1) / 2 * BOY;
    for (let i = 0; i < N; i++) { const q = yer[i]; if (!q || q.y >= n) { gA.yaz(i, {...yok, isik: 0}); kop.yaz(i, yok); } else { const f = Math.min(1, n - q.y), g = 1 - Math.pow(1 - f, 3), x = ox - q.y * BOY - (1 - g) * (46 + (q.k % 5) * 3), z = oz + q.k * EN, y = su.yuk(x, z); gA.yaz(i, {p: [x, y * .6, z], r: [Math.sin(t * .9 + i) * .03, 0, Math.sin(t * .7 + i * 2) * .02], o: O, isik: D.ust * .34 + (q.k >= q.a - D.d && q.y > 0 ? (D.yeni + D.ust * .5) * .6 : 0)}); kop.yaz(i, {p: [x + .3, .03, z], o: O * (1 - .5 * D.ust)}); }
      const yy = q ? Math.round(dn) - 1 - q.y : -1; if (!q || q.y >= n || e <= .001 || yy < 0) { gB.yaz(i, {...yok, isik: 0}); continue; }
      const bas = D.u1 + D.d * yy, x0 = ox - q.y * BOY, z0 = oz + q.k * EN, x1 = ox - yy * BOY, z1 = oz + (bas + (q.a - 1 - q.k)) * EN, X = x0 + (x1 - x0) * e, Z = z0 + (z1 - z0) * e, h = Math.sin(e * Math.PI) * (3 + q.y * .7); gB.yaz(i, {p: [X, su.yuk(X, Z) * .6 + h, Z], r: [Math.PI * 2 * e, 0, Math.sin(t * .7 + i) * .02], o: O * Math.min(1, e * 6), isik: D.ust * .42}); }
    for (const g of [gA, gB]) { g.instanceMatrix.needsUpdate = true; g.geometry.attributes.aIsik.needsUpdate = true; } kop.instanceMatrix.needsUpdate = true; }
  kur(); let goz = 'yan';
  function kadraj(ad = goz, sure = 2.2, pay = .60) { goz = ad; const n = Math.max(1, D.dik), W = (D.u1 + D.d * (n - 1) + (D.genis ? D.u1 : 0) + 1) * EN, H = n * BOY + 2, T = Math.tan(17 * Math.PI / 180);
    if (ad === 'ust') { const h = Math.max(H / 2 / T * 1.18, W / 2 / T / (s.kamera.aspect * pay), 9); s.rig.git({p: [-h * .30, h, .01], b: [-.02 * h, 0, 0], fov: 34}, sure); s.malz.forEach(x => gsap.to(x.uniforms.uSisY, {value: h * 1.3, duration: sure})); gsap.to(D, {ust: 1, duration: sure}); }
    else if (ad === 'egik') { const h = Math.max(H / 2 / T * .72, W / 2 / T / (s.kamera.aspect * pay) * .92, 8); s.rig.git({p: [h * .52, h * .70, h * .42], b: [-.02 * h, 0, h * .01], fov: 34}, sure); s.malz.forEach(x => gsap.to(x.uniforms.uSisY, {value: h * 1.2, duration: sure})); gsap.to(D, {ust: .8, duration: sure}); }
    else { const k = Math.max(.75, .5 + n * .13 + D.u1 * .03); s.rig.git(ad === 'on' ? {p: [15 * k, 2.2 * k, 3.4 * k], b: [0, .6, 0], fov: 36} : {p: [12.5 * k, 3.9 * k, 9.5 * k], b: [-1.2 * k, .3, -.6 * k], fov: 34}, sure); s.malz.forEach(x => gsap.to(x.uniforms.uSisY, {value: 26, duration: sure})); gsap.to(D, {ust: 0, duration: sure}); } }
  s.api = {D, kur, kadraj, ayar(o) { Object.assign(D, o); if (o.n != null && o.dik == null) D.dik = Math.max(1, Math.round(o.n)); kur(); },
    yil(n, sure = 1.6) { gsap.to(D, {dik: Math.max(1, n), duration: sure, ease: 'power2.inOut'}); return gsap.to(D, {n, duration: sure, ease: 'power1.inOut'}); },
    ters(v, sure = 2.6) { D.dik = Math.round(D.n); D.genis = !!v; kadraj('ust', sure * .8); return gsap.to(D, {ters: v, duration: sure, ease: 'power2.inOut'}); }};
  s.guncel = (dt, t) => yaz(t); return s;
}
