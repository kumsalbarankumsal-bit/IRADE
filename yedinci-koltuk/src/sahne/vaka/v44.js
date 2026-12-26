// Oslo: kış gecesi, fiyort ve iki kuleli belediye. Pencere ışıkları panoya uçup saçılıma dönüşür; en iyi doğru, karelerin alanı en küçük olan doğrudur.
import {THREE, sahneKur, ag, kume, zar, deniz, birlestir, sehirKume} from '../yapi.js';
import {arazi, tepecik, trs} from '../cizim.js';
import {pano, Bulut, Duzlem, Egri, rakam, Kareler} from '../istat.js';
import gsap from 'gsap';
const PAL = {m: '#e9f0ff', m2: '#6a78b0', z: '#0a0f26', v: '#ffcf80', l: '#ffd08a', sis: '#33427a', gok1: '#3c4a86', gok2: '#0a0e26', gokm: '#c8d4ff', k: '#ffffff'};
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
/** On ülke: x yılda kişi başı çikolata (kg), y on milyon kişide ödül sayısı. Sayılar örnek için seçildi. */
export const CIK = {x: [2, 3, 4, 4, 6, 7, 8, 9, 11, 6], y: [4, 9, 5, 14, 12, 21, 16, 25, 28, 16]};
export const ozet = (X, Y) => { const n = X.length, mx = X.reduce((a, b) => a + b, 0) / n, my = Y.reduce((a, b) => a + b, 0) / n; let xx = 0, yy = 0, xy = 0; X.forEach((x, i) => { xx += (x - mx) ** 2; yy += (Y[i] - my) ** 2; xy += (x - mx) * (Y[i] - my); }); return {n, mx, my, xx, yy, xy, r: xy / Math.sqrt(xx * yy), a: xy / xx, b: my - xy / xx * mx}; };
export default function () {
  const s = sahneKur({pal: PAL, p: [0, 3.4, 15.4], b: [0, 3.2, 0], fov: 34, par: .6, gunes: [-.5, .5, .5], gok: {bulut: .8, isin: .2, yildiz: 1, ay: .8}, sisY: 34, sisU: .009}), {m} = s, r = zar(17), g0 = tepecik(12);
  const su = deniz(s, {w: 120, d: 60, n: 150, dalga: .07, o: {m: '#cfdcff', m2: '#33457c', z: '#060a1c', ton: .5, par: 1.6}}); su.position.set(0, -.2, -2); s.sahne.add(su);
  s.sahne.add(arazi(s, {w: 150, d: 40, nx: 240, nz: 70, f: (x, z) => -1.2 + 9 * Math.pow(g0(x * .05 + 2, z * .07), 1.5) * Math.min(1, Math.max(0, (14 - z) / 14)), o: {m: '#f6f9ff', m2: '#4c5c96', z: '#0b1130', ton: .62, px: 3.6}})); s.sahne.children.at(-1).position.set(0, 0, -44);
  // Belediye: iki tuğla kule, önünde rıhtım
  const tg = m({yuz: true, px: 2.8, m: '#ffcbb0', m2: '#8a4a58', z: '#1a0c1a', ton: .7, ek: 'void ek(vec3 n,inout float isik,inout float glow,inout vec3 a,inout vec3 b){if(abs(n.y)<.5){vec2 q=vec2((abs(n.x)>abs(n.z)?vP.z:vP.x)*2.2,vP.y*2.4);vec2 f=fract(q);float p=step(.34,f.x)*step(f.x,.66)*step(.25,f.y)*step(f.y,.75);float o=step(.45,hs(vec3(floor(q),3.)));glow+=p*o*.6;a=mix(a,uV,p*o);}}'});
  { const g = ag(birlestir([[B(2.1, 6.6, 1.7), [-2, 3.3, 0]], [B(2.1, 6.2, 1.7), [2, 3.1, .1]], [B(2.6, 3.4, 1.5), [0, 1.7, -.1]], [B(7.4, 1.5, 1.6), [0, .75, .5]], [B(2.25, .16, 1.85), [-2, 6.65, 0]], [B(2.25, .16, 1.85), [2, 6.25, .1]]]), tg, '#ffe4d4', 40); g.position.set(0, .15, -15); g.scale.setScalar(1.12); s.sahne.add(g); }
  s.sahne.add(sehirKume(s, 110, i => { const x = (r() - .5) * 70, z = -18 - r() * 9; return [x + Math.sign(x) * 5.4, z, 1.1 + r() * 1.2, 1 + r(), .9 + r() * 1.7]; }, {pen: 6, o: {m: '#e2e8ff', m2: '#4a5688', z: '#090e22', v: '#ffd58a'}, oran: .55}), ag(new THREE.BoxGeometry(90, .5, 1).translate(0, 0, -11.6), m({yuz: true, m: '#b9c6ee', m2: '#3c497e', z: '#070b1c'}), null));
  // Fenerler ve suya düşen ışık
  const fn = new Bulut(60, {boy: .05, derin: true, isi: .6}); fn.yaz(i => ({p: [-17 + (i % 30) * 1.17, i < 30 ? .85 : .55, i < 30 ? -11 : -11.2], r: '#ffd894', b: .055, g: .9})); s.sahne.add(fn);
  // Pano
  const P = pano(s, {en: 10.4, boy: 5.6, r: '#0a1030', o: .82, p: [0, 3.85, 3]}), G = new Duzlem(P, {x: [0, 12], y: [0, 32], en: 8.6, boy: 4.3, adx: 2, ady: 4, r: '#e9f0ff', yz: .33, izgara: .17, ey: v => v % 8 ? '' : String(v)}); G.kok.position.set(-4.1, -2.12, .1);
  const NM = 24, no = new Bulut(NM, {boy: .105, r: '#ffd894'}), dg = G.egri({r: '#8ff0d0', kal: 6, n: 60}), d2 = G.egri({r: '#ff9fb8', kal: 6, n: 60}), ka = new Kareler(NM); G.kok.add(no, ka.dolu, ka.cev); const on = G.nokta({r: '#ff9fb8', boy: .11}), ot = G.etiket('', {r: '#ffc2d2', boy: .36, w: 620}), y1 = rakam('', {boy: .5, r: '#aef6de', w: 900, hiza: 'left'}), y2 = rakam('', {boy: .42, r: '#ffe39a', w: 900, hiza: 'left'}), th = G.nokta({r: '#ffffff', boy: .1, izdus: true, g: .85}), tt = G.etiket('', {r: '#ffffff', boy: .38, w: 520}), ex = rakam('', {boy: .34, r: '#d6e0ff', w: 900}), ey = rakam('', {boy: .34, r: '#d6e0ff', w: 900, hiza: 'left'}); P.add(y1, y2, ex, ey); ex.position.set(1.7, -2.62, .1); ey.position.set(-2.55, 2.5, .1); y1.position.set(-1.95, 1.75, .1); y2.position.set(-1.95, 1.2, .1);
  const D = {pg: 0, dg: 0, m: 0, or: 0, ka: 0, ucs: 0, th: -1, x2: 0}, F = {X: CIK.x, Y: CIK.y, y1: '', y2: '', ex: 'kişi başı çikolata, kg', ey: 'ödül', tt: '', yon: 0, ot: null, sec: -1};
  const O = () => ozet(F.X, F.Y), top = eg => { const o = O(); return F.X.reduce((t, x, i) => t + (F.Y[i] - (o.my + eg * (x - o.mx))) ** 2, 0); };
  function uc(ani) { const f = i => { const x = F.X[i], A = [[-2.3, 2, -13.4], [2.2, 3, -13.2], [-2.1, 4.6, -13.4], [1.9, 5.2, -13.2], [-1.9, 6, -13.4]][i % 5]; if (x == null) return {p: [0, 0, 0], g: 0}; if (D.ucs < .5) { const q = [(A[0] + (i % 3) * .3) / .74 + 4.1, (A[1] - 3.85) / .74 + 2.12, (A[2] - 3) / .74]; return {p: q, r: '#ffd894', g: D.pg > .3 ? .9 : 0, b: .05}; } return {p: G.p(x, F.Y[i], .06), r: i === F.sec ? '#ff9fb8' : '#ffd894', g: 1, b: i === F.sec ? .14 : .105}; }; ani ? no.yaz(f) : no.git(f, {sure: 1.7, gecik: .8, yay: .6}); }
  function yaz() { const o = O(), w = D.pg > .5; P.guc = D.pg; G.guc = D.pg; no.guc = D.pg; dg.guc = D.dg * D.pg; dg.fn(x => o.my + D.m * (x - o.mx), 0, 12); d2.guc = D.x2 * D.pg; const mx = o.yy / o.xy; d2.fn(x => o.my + mx * (x - o.mx), 0, 12); on.goster(D.or > .5 && w); on.koy(o.mx, o.my); ot.koy(o.mx + 2.05, o.my - 2.4, D.or > .5 && w ? F.ot ?? `(x̄, ȳ) = (${trs(+o.mx.toFixed(1))}; ${trs(+o.my.toFixed(1))})` : ''); ka.dolu.visible = ka.cev.visible = D.ka > .01 && w; ka.dolu.material.uniforms.g.value = D.ka; ka.cev.material.opacity = D.ka * .8;
    if (D.ka > .01) ka.koy(F.X.map((x, i) => { const y = F.Y[i], h = o.my + D.m * (x - o.mx), a = G.p(x, y), b = G.p(x, h), e = b[1] - a[1], g = Math.abs(e) * (x > o.mx ? -1 : 1) * D.ka; return [[a[0], a[1]], [b[0], b[1]], [b[0] + g, b[1]], [a[0] + g, a[1]]]; }));
    y1.yaz(w ? F.y1 : ''); y2.yaz(w ? F.y2 : ''); ex.yaz(w ? F.ex : ''); ey.yaz(w ? F.ey : ''); const t = D.th >= 0 && w; th.goster(t); if (t) { const y = o.my + D.m * (D.th - o.mx); th.koy(D.th, y); tt.koy(D.th + .2, y + 2.6, F.tt || `${trs(+y.toFixed(1))}`); } else tt.yaz(''); }
  const K = {genel: {p: [0, 3.4, 15.4], b: [0, 3.2, 0], fov: 34}, rihtim: {p: [-7.5, 1.1, 1.5], b: [0, 3.4, -14], fov: 42}, kule: {p: [3.4, 1.6, -4], b: [-.4, 4.6, -15], fov: 44}, yakin: {p: [0, 3.8, 15.4], b: [0, 3.7, 0], fov: 34}};
  s.lamba[0].set(-4, 1.6, -12, 1); s.lamba[1].set(4, 1.6, -12, 1); s.lamba[2].set(0, 3, -10.6, .8);
  s.api = {D, F, O, top, ozet, ayar(o) { Object.assign(D, o); yaz(); if (o.ucs != null) uc(o.ani); }, git(o, sure = 1.8, ease = 'power2.inOut') { return gsap.to(D, {...o, duration: sure, ease, overwrite: 'auto', onUpdate: yaz}); }, bak(ad, sure = 2.4) { return s.rig.git(K[ad], sure); },
    /** Yeni veri ya da yazı: {X,Y,y1,y2,ex,ey,tt,ot,sec} */
    veri(o, ani) { Object.assign(F, o); uc(ani); yaz(); }, yazi(o) { Object.assign(F, o); yaz(); }};
  s.guncel = () => {}; uc(true); yaz(); return s;
}
