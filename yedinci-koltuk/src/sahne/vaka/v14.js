// Buenos Aires, 2001: basit faiz kulesi ile bileşik faiz kulesi yan yana. Turuncu katlar faizin faizi.
import {THREE, V, sahneKur, ag, kume, isima, renk, zar, sehirKume, kenar, zemin} from '../yapi.js';
import gsap from 'gsap';
const PAL = {m: '#cfeaff', m2: '#4e7fb8', z: '#07101f', v: '#ffd76a', l: '#ffd76a', sis: '#28486b', gok1: '#2f5b86', gok2: '#0a1226', gokm: '#ffe9b8', k: '#e9f6ff'};
export default function () {
  const s = sahneKur({pal: PAL, p: [7.5, 5.2, 17], b: [0, 4.2, 0], fov: 34, par: .5, gunes: [.55, .24, -.5], gok: {bulut: .8, isin: .8}, sisY: 22, sisU: .022}), {m} = s, r = zar(21);
  s.sahne.add(zemin(s, {o: {m: '#7aa5cf', z: '#060c18', px: 4.6, ek: 'void ek(vec3 n,inout float isik,inout float glow,inout vec3 a,inout vec3 b){float u=length(vP.xz);isik=isik*.16+.28*exp(-u*u*.012);float y=smoothstep(.05,.0,abs(abs(vP.x)-3.4)-.03)*step(.5,fract(vP.z*.25+.2));glow+=y*.35*exp(-u*.04);}'}}));
  const tan = (x, z) => Math.abs(x) < 5.4 && z > -9 || Math.hypot(x, z) < 6; s.sahne.add(sehirKume(s, 260, () => { let x, z; do { x = (r() - .5) * 74; z = -r() * 58 + 9; } while (tan(x, z)); x = Math.round(x / 2.6) * 2.6; z = Math.round(z / 2.6) * 2.6; return [x, z, 1.7 + r() * .5, 1.7 + r() * .5, 1.4 + Math.pow(r(), 2.2) * 7.5]; }, {pen: 9, oran: .34}));
  // Obelisco
  { const g = new THREE.Group(), a = m({yuz: true, px: 3.2, duz: .1}); const q = ag(new THREE.CylinderGeometry(.42, .62, 6.6, 4).rotateY(Math.PI / 4), a, PAL.k); q.position.y = 3.3; const u = ag(new THREE.ConeGeometry(.60, .8, 4).rotateY(Math.PI / 4), a, PAL.k); u.scale.set(.71 * 1.4, 1, .71 * 1.4); u.position.y = 7; g.add(q, u); g.position.set(0, 0, -5.5); s.sahne.add(g); s.obelisk = g; }
  // Kalabalık: cacerolazo, tencere sesleri
  const K = 240, ky = Array.from({length: K}, () => { const a = r() * 6.283, u = 2.9 + r() * 4.2; return [Math.cos(a) * u * 1.25, Math.sin(a) * u * .72 + 1.2, r() * 6.283, .75 + r() * .35]; }), kal = kume(new THREE.CapsuleGeometry(.055, .15, 4, 8).translate(0, .13, 0), m({px: 2.6, duz: .35, isikli: true, m: '#ffe2b8', m2: '#7a5a86'}), K); s.sahne.add(kal);
  const mum = kume(new THREE.SphereGeometry(.018, 8, 6), m({isikli: true, isik: 1, m: '#ffd76a', duz: 1}), K); s.sahne.add(mum);
  // Kuleler
  const N = 480, G = 1.5, kat = (o) => { const x = kume(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), m({yuz: true, px: 3.4, capraz: .3, isikli: true, duz: .12, ...o}), N); s.sahne.add(x); return x; };
  const ana1 = kat({m: '#cfeaff', m2: '#5f8fc4'}), f1 = kat({m: '#8ff0d0', m2: '#3f8f86', z: '#04130f'}), f2 = kat({m: '#8ff0d0', m2: '#3f8f86', z: '#04130f'}), ff = kat({m: '#ff9a5c', m2: '#b5432f', z: '#1a0705'});
  const D = {t: 0, r: .1, k: 1, olc: 1.6}, yok = {p: [0, -90, 0], o: .0001}, X1 = -2.05, X2 = 2.05;
  function yaz() { const n = Math.min(N, Math.floor(D.t * D.k + 1e-6)), kis = D.t * D.k - n, i = D.r / D.k, h = D.olc, ara = Math.min(.028, .22 / Math.max(1, D.k * D.t)); ana1.yaz(0, {p: [X1, 0, 0], o: [G, h - ara, G]}); ana1.yaz(1, {p: [X2, 0, 0], o: [G, h - ara, G]}); let y1 = h, y2 = h, P = 1;
    for (let j = 0; j < N; j++) { if (j > 1) ana1.yaz(j, yok); const f = j < n ? 1 : j === n ? kis : 0; if (f <= 0) { f1.yaz(j, yok); f2.yaz(j, yok); ff.yaz(j, yok); continue; } const a = i * h * f, b = (P - 1) * i * h * f; f1.yaz(j, {p: [X1, y1, 0], o: [G, Math.max(.001, a - ara), G], isik: j === n ? .5 : 0}); y1 += a; f2.yaz(j, {p: [X2, y2, 0], o: [G, Math.max(.001, a - (b > ara ? 0 : ara)), G], isik: j === n ? .5 : 0}); y2 += a; ff.yaz(j, b > 1e-5 ? {p: [X2, y2, 0], o: [G, Math.max(.001, b - ara), G], isik: .22 + (j === n ? .5 : 0)} : yok); y2 += b; if (f === 1) P *= 1 + i; }
    for (const x of [ana1, f1, f2, ff]) { x.instanceMatrix.needsUpdate = true; x.geometry.attributes.aIsik.needsUpdate = true; } s.api.y1 = y1; s.api.y2 = y2; s.api.u1.position.set(X1, y1, G / 2); s.api.u2.position.set(X2, y2, G / 2); }
  const yuzde = o => o.r > 1 ? {...o, r: o.r / 100} : o;
  s.api = {D, u1: new THREE.Object3D(), u2: new THREE.Object3D(), ayar(o) { Object.assign(D, yuzde(o)); yaz(); s.api.kadraj(); }, git(o, sure = 2, ease = 'power1.inOut') { return gsap.to(D, {...yuzde(o), duration: sure, ease, overwrite: true, onUpdate: () => { yaz(); s.api.kadraj(); }}); }, kadraj() { const y = Math.max(7.5, s.api.y2 + 1.2), k = y / 7.5; s.rig.p.set(7.5 * (.6 + .4 * k), 2.6 + 2.6 * k, 6 + 11 * k); s.rig.b.set(0, y * .47, 0); }}; s.sahne.add(s.api.u1, s.api.u2);
  s.guncel = (dt, t) => { const v = Math.pow(Math.max(0, Math.sin(t * 6.2)), 8); for (let i = 0; i < K; i++) { const [x, z, a, o] = ky[i], y = Math.max(0, Math.sin(t * 6.2 + (i % 5) * .5)) * .05; kal.yaz(i, {p: [x, y, z], r: [0, a, 0], o}); mum.yaz(i, {p: [x + .05, y + .28 * o, z], o: .8 + .4 * Math.sin(t * 9 + i), isik: .6 + .4 * v}); } kal.instanceMatrix.needsUpdate = mum.instanceMatrix.needsUpdate = true; mum.geometry.attributes.aIsik.needsUpdate = true; };
  s.lamba[0].set(0, 1.4, 3.4, 5); s.lamba[1].set(X2 + 1.8, 3, 2.4, 2.2); yaz(); return s;
}
