// Lagos: büyüyen şehir bir üstel eğri. Eğriyi y = x doğrusunun etrafında çevirince logaritma çıkıyor.
import {THREE, sahneKur, ag, kume, zar, deniz, birlestir, PENCERE} from '../yapi.js';
import {Duzlem, Egri} from '../cizim.js';
import {govde} from '../esya.js';
import gsap from 'gsap';
const PAL = {m: '#d6f5d0', m2: '#3f8a6c', z: '#04140f', v: '#ffcf6a', l: '#ffd98a', sis: '#17503f', gok1: '#2a7560', gok2: '#051a14', gokm: '#ffeec2', k: '#eefbe8'};
export default function () {
  const s = sahneKur({pal: PAL, p: [3.4, 4.4, 20], b: [2.3, 3.4, 0], fov: 34, par: .5, gunes: [.5, .16, -.8], gok: {bulut: 1.3, isin: .7}, sisY: 22, sisU: .022}), {m} = s, r = zar(14);
  const su = deniz(s, {w: 140, d: 40, n: 140, dalga: .08, o: {m: '#c2ecd0', m2: '#2c7058', z: '#03110d', ton: .55, par: 1.6}}); su.position.set(0, -.5, 15); s.sahne.add(su);
  { const z = new THREE.Mesh(new THREE.PlaneGeometry(120, 44).rotateX(-Math.PI / 2), m({yon: [1, 0, .3], px: 4.6, ton: .4})); z.position.set(0, -.42, -24); s.sahne.add(z); }
  s.sahne.add(kume(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), m({yuz: true, px: 3.4, ton: .4, isikli: true, ek: PENCERE(1.2, .5), uniforms: {uPen: {value: 6}}}), 240, () => { const x = (r() - .5) * 76, z = -15 - r() * 24; return {p: [x, -.44, z], o: [.5 + r() * .9, .3 + Math.pow(r(), 3) * 2.6, .5 + r()]}; }));
  // Şehir: soldan sağa zaman, yükseklik a^x
  const N = 420, yer = Array.from({length: N}, (_, i) => ({x: r() * 11 - 4, z: -2.2 - r() * 10, w: .28 + r() * .34, d: .28 + r() * .3, q: .35 + .65 * r()})), sh = kume(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), m({yuz: true, px: 3.2, capraz: .4, isikli: true, ton: .62, ek: PENCERE(1.5, .42), uniforms: {uPen: {value: 7}}}), N); s.sahne.add(sh);
  // Lagün üstünde kazıklı evler ve kayıklar
  const ev = kume(birlestir([[new THREE.BoxGeometry(.7, .36, .5), [0, .62, 0]], [new THREE.ConeGeometry(.56, .3, 4).rotateY(Math.PI / 4), [0, .94, 0]], ...[-1, 1].flatMap(a => [-1, 1].map(b => [new THREE.CylinderGeometry(.018, .018, .5, 5), [a * .28, .22, b * .2]]))]), m({yuz: true, px: 2.8, isikli: true, ton: .7, m: '#ffe2b8', m2: '#8a6a4a', z: '#140c06'}), 26, i => ({p: [-9 + (i % 13) * 1.55 + r() * .6, -.55, 5.6 + Math.floor(i / 13) * 1.7 + r() * .5], r: [0, r() * .6 - .3, 0], isik: r() < .4 ? .22 : 0})); s.sahne.add(ev); const ky = kume(govde(.12, .12), m({yuz: true, px: 2.6, ton: .7}), 8); s.sahne.add(ky);
  const G = new Duzlem(s, {x: [-4, 8], y: [-3, 8], en: 12, boy: 11, r: '#eefbe8', izgara: .13, yz: .34, kal: 3}); G.kok.position.set(0, .2, 1.4);
  const us = G.egri({r: '#ffd76a', kal: 6}), lg = G.egri({r: '#8fd0ff', kal: 6, g: 0}), ay = new Egri(60, {r: '#ffffff', kal: 3, kes: 26, g: 0}), nk = G.nokta({r: '#ff9a7a', izdus: true}), et = G.etiket('', {r: '#ffd9a0', boy: .5, w: 900}), n2 = G.nokta({r: '#8fd0ff', izdus: true}), e2 = G.etiket('', {r: '#bfe2ff', boy: .5, w: 900}), son = G.etiket('', {r: '#ffd76a', boy: .56, w: 640}); G.kok.add(ay);
  const D = {a: 2, x: 1, don: 0, ay: 0, nk: 1, n2: 0, yol: 1, us: 1, lg: 0, seh: 1}, ts = (v, b = 2) => String(+v.toFixed(b)).replace('.', ',').replace('-', '−'), v = new THREE.Vector3(), ek = new THREE.Vector3(1, 1, 0).normalize();
  function yaz() { const f = x => Math.pow(D.a, x); us.guc = D.us; us.yol = D.yol; us.fn(f, -4, 8, .0);
    // y = x etrafında üç boyutlu dönüş
    lg.guc = D.lg; if (D.lg > .01) lg.ciz(u => { const x = -4 + u * (3.05 / Math.log2(Math.max(1.05, D.a)) + 4), y = f(x); if (y > 8.1) return null; v.set(G.X(x), G.Y(y), 0).applyAxisAngle(ek, D.don * Math.PI); return [v.x, v.y, v.z + .02]; }); ay.guc = D.ay * .8; ay.duz(G.p(-3, -3), G.p(8, 8));
    const y = f(D.x); nk.goster(D.nk > .5 && y < 8.3); et.visible = D.nk > .5; nk.koy(D.x, Math.min(8.2, y)); et.koy(Math.max(-1.4, D.x - 1.9), Math.min(8.4, y + .72), D.yazi ? D.yazi(D.x, y) : `x = ${ts(D.x)}, y = ${ts(y)}`); n2.goster(D.n2 > .5); e2.visible = D.n2 > .5; if (D.n2 > .5) { n2.koy(Math.min(8.1, y), D.x); e2.koy(Math.min(6.4, y + 1), D.x - .75, `x = ${ts(y)}, y = ${ts(D.x)}`); } son.visible = D.ad === 1; son.koy(-2.4, 6.6, `y = ${ts(D.a)}ˣ`);
    sh.hepsi(i => { const q = yer[i], h = Math.min(9, f(Math.min(q.x, D.x + .2))) * q.q; return {p: [q.x, -.42, q.z], o: [q.w, D.seh * Math.max(.04, h) + .1, q.d], isik: Math.abs(q.x - D.x) < .25 && D.nk > .5 ? .35 : 0}; }); }
  const K = {genel: {p: [3.4, 4.4, 20], b: [2.3, 3.4, 0], fov: 34}, yan: {p: [-9, 2.4, 11.5], b: [2, 2.8, -1], fov: 40}, ayna: {p: [7.5, 7.4, 15], b: [2.4, 3, 0], fov: 36}, tepe: {p: [8.5, 7.8, 10.5], b: [2, 3, -2], fov: 40}};
  s.lamba[0].set(3, 5, 3, 3); s.lamba[1].set(-5, 1.2, 7, 1.6);
  s.api = {D, ayar(o) { Object.assign(D, o); yaz(); }, git(o, sure = 1.8, ease = 'power2.inOut') { return gsap.to(D, {...o, duration: sure, ease, overwrite: 'auto', onUpdate: yaz}); }, bak(ad, sure = 2.4) { return s.rig.git(K[ad], sure); }};
  s.guncel = (dt, t) => ky.hepsi(i => ({p: [((i * 5.3 + t * (.3 + i * .04)) % 30) - 15, -.5 + .03 * Math.sin(t + i), 4.4 + (i % 4) * 1.5], o: .62})); yaz(); return s;
}
