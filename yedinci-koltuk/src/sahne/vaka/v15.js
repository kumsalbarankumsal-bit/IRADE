// Valdivia, 1960: sismograf. Büyüklük 1 artınca iğnenin yolu 10 kat uzar; logaritma basamak sayar.
import {THREE, V, sahneKur, ag, isima, deniz, zar, birlestir, duzM} from '../yapi.js';
import gsap from 'gsap';
const PAL = {m: '#bfeee6', m2: '#2f7f8a', z: '#04141a', v: '#ff9a5c', l: '#ffb27a', sis: '#17505a', gok1: '#1f6470', gok2: '#051319', gokm: '#ffd9b0', k: '#dcfff8'};
export default function (motor) {
  const s = sahneKur({pal: PAL, p: [3.6, 2.7, 6.4], b: [.2, .95, 0], fov: 34, par: .5, gunes: [-.5, .16, -.75], gok: {bulut: 1.3, isin: .8}, sisY: 26, sisU: .016}), {m} = s, r = zar(9);
  const su = deniz(s, {w: 180, d: 120, n: 190, dalga: .5, y: -1.9, olc: .5, sakin: [0, 46, 5, 17, .3], o: {m: '#bfeee6', m2: '#1f6f7c', z: '#031016', ton: .7, par: 1.5}}); su.position.z = -46; s.sahne.add(su);
  // Yanardağ ve kıyı
  { const g = new THREE.ConeGeometry(17, 12, 90, 26, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), q = 1 + .10 * Math.sin(a * 7 + y) + .06 * Math.sin(a * 17); p.setXYZ(i, x * q, y > 5 ? 5 + .2 * Math.sin(a * 5) : y, z * q); } g.computeVertexNormals(); const d = new THREE.Mesh(g, m({yon: [.12, 1, .1], px: 4, titre: .3, ek: 'void ek(vec3 n,inout float isik,inout float glow,inout vec3 a,inout vec3 b){float k=smoothstep(3.2,4.2,vP.y+sin(vP.x*1.7)*.6);isik=mix(isik,isik*1.5+.25,k);}'})); d.position.set(-15, 1.2, -44); s.sahne.add(d); const d2 = d.clone(); d2.scale.set(.6, .55, .6); d2.position.set(17, -1, -56); s.sahne.add(d2);
    const du = new THREE.Mesh(new THREE.PlaneGeometry(26, 15), isima({r: '#ffd9b0', frag: 'vec2 q=vUv*vec2(3.,2.);float f=fbm(vec3(q.x-uT*.06,q.y-uT*.11,uT*.04));float e=smoothstep(.0,.25,vUv.y)*(1.-smoothstep(.55,1.,vUv.y))*(1.-smoothstep(.1,.5,abs(vUv.x-.5-.25*(vUv.y))));float l=cizgi(vO.y+f*1.6,4.*uD,f*.8);a=l*e*.55;'})); du.position.set(-11, 13.5, -45); s.sahne.add(du); }
  // Masa ve sismograf
  const g = new THREE.Group(); s.sahne.add(g); const ah = m({yuz: true, px: 3.4, m: '#ffd2a8', m2: '#8a4a3a', z: '#150806'}), pr = m({yon: [.2, 1, .3], px: 2.8, m: '#ffe2a8', m2: '#a8713f', z: '#1a0d05', par: 1.6});
  const k = (w, h, d, x, y, z, mal = ah, ke = '#ffe2c8') => { const q = ag(new THREE.BoxGeometry(w, h, d), mal, ke); q.position.set(x, y, z); g.add(q); return q; }; k(6.4, .22, 3.4, 0, -.11, 0); k(5.2, .12, 1.5, 0, .06, -.2);
  const tam = new THREE.Group(); tam.position.set(0, .98, -.2); g.add(tam); const R = .72, W = 4.2; const kag = new THREE.Mesh(new THREE.CylinderGeometry(R, R, W, 72, 1, false).rotateZ(Math.PI / 2), m({m: '#fff4e0', m2: '#e2cfae', z: '#a98f6c', yon: [1, 0, 0], px: 6.5, ton: 1.25, duz: .72, isik: .02, par: .25})); tam.add(kag); for (const x of [-1, 1]) { const q = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.05, R * 1.05, .06, 60).rotateZ(Math.PI / 2), pr); q.position.x = x * (W / 2 + .03); tam.add(q); k(.14, 1.1, .3, x * (W / 2 + .2), .5, -.2, pr, null); }
  // iz: silindire sarılı mürekkep şeridi
  const N = 1500, izG = new THREE.BufferGeometry(); { izG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); const ix = []; for (let j = 0; j < N - 1; j++) ix.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); izG.setIndex(ix); }
  const izL = new THREE.Mesh(izG, duzM('#8f1d12')); izL.frustumCulled = false; tam.add(izL);
  const kol = new THREE.Group(); g.add(kol); kol.scale.z = -1; const kc = new THREE.Mesh(birlestir([[new THREE.CylinderGeometry(.025, .035, 1.5, 10), [0, 0, .75], [Math.PI / 2, 0, 0]], [new THREE.ConeGeometry(.05, .2, 12), [0, 0, -.02], [-Math.PI / 2, 0, 0]], [new THREE.SphereGeometry(.12, 20, 14), [0, 0, 1.5]]]), pr); kol.add(kc);
  // basamak cetveli: ışıklı çizgiler
  const D = {M: 3, log: 0, sars: 0}, bas = new THREE.Group(); tam.add(bas); const cz = []; for (let i = 0; i < 18; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(R * 1.008, .0045, 6, 60, 2.9).rotateY(-Math.PI / 2).rotateX(1.15), duzM('#0b6f78')); bas.add(c); cz.push(c); }
  // Genlik: M=1'de 1 birim. Doğrusal kâğıtta x = 10^(M-1)·e, log kâğıdında x = (M-1)·adım
  const e0 = .00215, adim = .235, gen = (a, l) => { const s1 = Math.sign(a), q = Math.abs(a), d = Math.min(q * e0, 9), g2 = q < 1 ? q * adim : (1 + Math.log10(q)) * adim; return s1 * (d * (1 - l) + g2 * l); };
  const tarih = new Float32Array(N), HZ = 300; let fa = 9;
  const dalgaF = f => { const zf = .30 + .70 * Math.pow(.5 + .5 * Math.sin(f * .9), 2); return (Math.sin(f * 27) * .62 + Math.sin(f * 41 + 1) * .4 + Math.sin(f * 73) * .2) * zf; };
  const doldur = () => { const A = Math.pow(10, D.M - 1); for (let j = 0; j < N; j++) tarih[j] = dalgaF(fa - j / HZ) * A; }; doldur();
  const X = new Float32Array(N);
  function iz2(dt) { const A = Math.pow(10, D.M - 1), n = Math.max(1, Math.min(80, Math.round(dt * HZ))); tarih.copyWithin(n, 0, N - n); for (let j = 0; j < n; j++) { fa += 1 / HZ; tarih[n - 1 - j] = dalgaF(fa) * A; }
    const p = izG.attributes.position, l = D.log, rr = R * 1.004, ka = .0125, A0 = 1.95; for (let j = 0; j < N; j++) X[j] = Math.max(-W / 2, Math.min(W / 2, gen(tarih[j], l)));
    const adimA = 4.4 / N; for (let j = 0; j < N; j++) { const a = A0 - j * adimA, dx = X[Math.min(N - 1, j + 1)] - X[Math.max(0, j - 1)], dy = 2 * adimA * R, u = Math.hypot(dx, dy) || 1, nx = dy / u * ka, na = -dx / u * ka / R; p.setXYZ(j * 2, X[j] + nx, Math.sin(a - na) * rr, Math.cos(a - na) * rr); p.setXYZ(j * 2 + 1, X[j] - nx, Math.sin(a + na) * rr, Math.cos(a + na) * rr); } p.needsUpdate = true;
    kol.position.set(X[0], .98 + Math.sin(A0) * R + .04, -.2 + Math.cos(A0) * R - .02); kol.rotation.x = .42; }
  s.api = {D, siddet(M, sure = 1.2) { return gsap.to(D, {M, duration: sure, ease: 'power2.inOut', overwrite: 'auto'}); }, log(v, sure = 1.6) { return gsap.to(D, {log: v, duration: sure, ease: 'power3.inOut', overwrite: 'auto'}); }, bak(ad, sure = 2) { s.rig.git(ad === 'kagit' ? {p: [1.1, 2.9, 4.3], b: [0, 1.05, 0]} : {p: [3.6, 2.7, 6.4], b: [.2, .95, 0]}, sure); }};
  s.guncel = (dt, t) => { iz2(dt); for (let i = 0; i < cz.length; i++) { const q = Math.floor(i / 2), x = gen(Math.pow(10, q), D.log) * (i % 2 ? -1 : 1); cz[i].us = q; cz[i].position.x = x; cz[i].visible = D.log > .02 && Math.abs(x) < W / 2; cz[i].scale.setScalar(.985 + .02 * D.log); cz[i].scale.x = Math.max(.001, D.log * 1.6); }
    const S = Math.max(0, D.M - 5.5) / 4; su.material.uniforms.uDalga.value = .5 + S * S * 3.2; if (motor?.sahne === s && S > 0) motor.mSon.uniforms.sars.value = Math.max(motor.mSon.uniforms.sars.value * .9, S * S * .55); };
  s.gel = () => { D.M = 3; D.log = 0; doldur(); }; s.api.doldur = doldur; s.api.cz = cz; s.api.kol = kol; s.api.R = R; s.api.tam = tam; s.lamba[0].set(1.8, 2.6, 1.6, 2.6); return s;
}
