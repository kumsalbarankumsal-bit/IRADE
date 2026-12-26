// Budapeşte, Temmuz 1946: para destesi 15 saatte bir ikiye katlanır. Ekmekten Ay'a kadar.
import {THREE, V, sahneKur, ag, kenar, isima, OlcekDunya, insan, ortak, renk, zar, sekil, kabart} from '../yapi.js';
import gsap from 'gsap';
const PAL = {m: '#ffc3b4', m2: '#8b4a8f', z: '#1d0614', v: '#ffd08a', l: '#ffcf86', sis: '#5a2038', gok1: '#6d2440', gok2: '#12050f', gokm: '#ffb09c', k: '#ffc9c4'};
export default function (motor) {
  const s = sahneKur({pal: PAL, p: [.42, .60, 2.75], b: [0, .47, 0], fov: 32, par: .55, gunes: [.62, .20, -.55], gok: {bulut: 1, isin: .5, ufuk: 0}, sisY: 5, sisU: .006}), {m} = s;
  const O = new OlcekDunya(s), Y = {yerel: true, titre: 0}, r = zar(4);
  // Zemin: metre cinsinden, yerkürenin eğriliğiyle birlikte (halkalar üstel aralıklı)
  { const R = 6.371e6, a = 110, b = 132, p = [], ix = []; for (let j = 0; j <= b; j++) { const u = Math.min(R * 3.05, .05 * Math.pow(10, j / b * 8.62)); for (let i = 0; i <= a; i++) { const t = i / a * 6.283185; const q = j ? u : 0; p.push(R * Math.sin(q / R) * Math.cos(t), q < 1e4 ? -q * q / 2 / R : R * Math.cos(q / R) - R, R * Math.sin(q / R) * Math.sin(t)); } }
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const q = j * (a + 1) + i; ix.push(q, q + 1, q + a + 1, q + 1, q + a + 2, q + a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
    const z = new THREE.Mesh(g, m({...Y, m: '#c9708c', yon: [.5, .1, .86], capraz: 0, ton: 1, par: .0, cift: true, ek: 'void ek(vec3 n,inout float isik,inout float glow,inout vec3 a,inout vec3 b){vec3 q=vP;float u=length(q.xz-vec2(.1,-.2));isik=isik*(.10+.16*fbm(vec3(vO.xz*.9,1.)))+(isik)*exp(-u*u*.55)*.30+pow(max(dot(normalize(reflect(-normalize(cameraPosition-vP),n)),normalize(uG)),0.),9.)*.5;b*=.75;}'})); z.frustumCulled = false; O.ekle(z, 1e9, {cok: 1e12}); }
  // Tuna
  { const g = new THREE.PlaneGeometry(1600, 330, 1, 1); g.rotateX(-Math.PI / 2); const x = new THREE.Mesh(g, m({...Y, m: '#9fc6d8', z: '#1a0a1f', capraz: 0, par: 1, ton: .8, yon: [0, 0, 1], ek: 'void ek(vec3 n,inout float isik,inout float glow,inout vec3 a,inout vec3 b){float w=sin(vO.x*.05+uT*.5+sin(vO.z*.11)*2.)*.5+.5;isik=.10+.55*w*w*w+pow(max(dot(normalize(reflect(-normalize(cameraPosition-vP),n)),normalize(uG)),0.),14.)*.9;}'})); O.ekle(x, 330, {p: [-240, .15, -230], az: .02}); }
  // Ekmek ve kasa
  { const g = new THREE.Group(); const kasa = ag(new THREE.BoxGeometry(.52, .2, .34), m({...Y, yuz: true, px: 3.4, duz: .08}), PAL.k); kasa.position.y = .1; g.add(kasa);
    const e = new THREE.SphereGeometry(1, 40, 24); const q = e.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i); q.setXYZ(i, x * .165, (y > 0 ? y * .085 : y * .03) + (y > .2 ? -.012 * Math.max(0, Math.cos(x * 15)) : 0), z * .078); } e.computeVertexNormals();
    const ek = new THREE.Mesh(e, m({...Y, m: '#ffdcae', m2: '#a8573f', z: '#33100f', yon: [.25, 1, .2], ton: 1.25, px: 3.2, duz: .1})); ek.position.set(0, .235, 0); g.add(ek); O.ekle(g, .5, {p: [-.44, 0, .02], az: .012}); s.ekmek = ek; }
  O.ekle(insan(s, {m: '#f3b6ca'}), 1.75, {p: [1.02, 0, -.35], az: .012}).rotation.y = -.5;
  O.ekle(insan(s, {m: '#d98aa6'}), 1.75, {p: [-2.1, 0, -1.6], az: .012}).rotation.y = .6;
  // Sokak feneri
  for (const [x, z] of [[-3.4, -2.2], [5.2, -4.5], [-9, -6]]) { const g = new THREE.Group(), a = m({...Y, yon: [.1, 1, .1]}); for (const [r1, r2, h, y] of [[.14, .2, .5, .25], [.05, .07, 3.3, 2.1], [.2, .05, .12, 3.8]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 14), a); c.position.y = y; g.add(c); } const f = new THREE.Mesh(new THREE.SphereGeometry(.19, 18, 12), m({...Y, isik: 1, m: '#ffe2a6', m2: '#e8a854', z: '#6a3a14'})); f.position.y = 4.05; g.add(f); O.ekle(g, 4.2, {p: [x, 0, z], az: .02}); }
  // Tramvay
  { const g = new THREE.Group(); const a = ag(new THREE.BoxGeometry(13, 2.5, 2.4), m({...Y, yuz: true, m: '#ffd08a'}), '#ffe9c2'); a.position.y = 1.9; g.add(a); const c = ag(new THREE.BoxGeometry(12.6, .3, 2.1), m({...Y, yuz: true}), PAL.k); c.position.y = 3.3; g.add(c); for (let i = 0; i < 7; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1), m({...Y, isik: .9, m: '#ffe7b0', m2: '#e0a050', z: '#5a3010'})); w.position.set(-5.2 + i * 1.75, 2.3, 1.22); g.add(w); } O.ekle(g, 13, {p: [15, 0, -13], az: .02}); s.tram = g; }
  // Zincir Köprü
  { const g = new THREE.Group(), a = m({...Y, yuz: true, px: 3.2, duz: .12}), L = 202; for (const x of [-L / 2, L / 2]) { for (const z of [-5, 5]) { const c = ag(new THREE.BoxGeometry(9, 48, 5), a, PAL.k); c.position.set(x, 24, z); g.add(c); } const u = ag(new THREE.BoxGeometry(10, 12, 16), a, PAL.k); u.position.set(x, 44, 0); g.add(u); } const t = ag(new THREE.BoxGeometry(380, 2.4, 13), a, PAL.k); t.position.y = 15; g.add(t);
    const zincir = (x0, x1, y0, y1, dip) => { const p = []; for (let i = 0; i <= 24; i++) { const f = i / 24; p.push(V(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f - dip * 4 * f * (1 - f), 0)); } return p; };
    for (const z of [-6.2, 6.2]) for (const [a1, b1, c1, d1, e1] of [[-L / 2, L / 2, 46, 46, 28], [-190, -L / 2, 17, 46, 8], [L / 2, 190, 46, 17, 8]]) { const p = zincir(a1, b1, c1, d1, e1); const k = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 40, .8, 6), m({...Y, yon: [1, .2, 0]})); k.position.z = z; g.add(k); const l = []; p.forEach(q => l.push(q.x, q.y, z, q.x, 16, z)); const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({color: PAL.k, transparent: true, opacity: .5}))); }
    O.ekle(g, 380, {p: [-285, 0, -210], az: .02}); g.rotation.y = .16; }
  // Parlamento
  { const g = new THREE.Group(), a = m({...Y, yuz: true, px: 3, duz: .14}), kut = (w, h, d, x, y, z) => { const q = ag(new THREE.BoxGeometry(w, h, d), a, PAL.k); q.position.set(x, y + h / 2, z); g.add(q); }, kul = (x, z, h, w) => { const q = ag(new THREE.ConeGeometry(w * .75, h * .5, 4), a, PAL.k); q.rotation.y = .785; q.position.set(x, h * .75, z); g.add(q); kut(w, h * .5, w, x, 0, z); };
    kut(268, 27, 60, 0, 0, 0); kut(60, 34, 74, 0, 0, 0); for (const x of [-104, 104]) kut(44, 32, 70, x, 0, 0); for (let i = -8; i <= 8; i++) if (i) kul(i * 15.5, 31, 44, 4.2); for (const [x, z] of [[-30, 36], [30, 36], [-126, 34], [126, 34], [-82, 34], [82, 34]]) kul(x, z, 72, 8);
    const dome = new THREE.Mesh(new THREE.LatheGeometry([[17, 34], [17, 46], [18.5, 47], [17.5, 56], [13, 66], [6, 73], [3, 78], [2.4, 86], [.2, 96]].map(q => new THREE.Vector2(...q)), 16), m({...Y, yon: [.1, 1, .1]})); g.add(dome); dome.add(kenar(dome.geometry, PAL.k, 18, .7)); for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283; kul(20 * Math.cos(t), 20 * Math.sin(t), 56, 2); }
    O.ekle(g, 268, {p: [255, 0, -270], az: .02}); g.rotation.y = -.3; }
  // Tepe, bulutlar, uçak
  { const g = new THREE.SphereGeometry(1, 40, 20, 0, 6.3, 0, 1.5); const x = new THREE.Mesh(g, m({...Y, yon: [.1, 1, .3], ton: .7})); x.scale.set(900, 230, 620); O.ekle(x, 900, {p: [-1700, -8, -1500], az: .02}); }
  const bul = m({...Y, yon: [.05, 1, .05], ton: 1.1, capraz: 0, m: '#ffd3df'}); for (let i = 0; i < 26; i++) { const g = new THREE.Group(), n = 3 + Math.floor(r() * 4); for (let j = 0; j < n; j++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), bul), q = 260 + r() * 380; c.scale.set(q, q * .34, q * .6); c.position.set((j - n / 2) * 380 + r() * 100, r() * 130, r() * 200); g.add(c); } const a = r() * 6.283, u = 1500 + r() * 9000; O.ekle(g, 1500, {p: [Math.cos(a) * u, 1900 + r() * 2200, Math.sin(a) * u * .7 - 2600], az: .006, cok: 60}); }
  { const g = new THREE.Group(), a = m({...Y, yon: [1, .3, .2], ton: 1.1}); const go = new THREE.Mesh(new THREE.CapsuleGeometry(28, 260, 6, 16), a); go.rotation.z = Math.PI / 2; g.add(go); const ka = new THREE.Mesh(new THREE.BoxGeometry(56, 6, 400), a); ka.position.x = 20; g.add(ka); const ku = new THREE.Mesh(new THREE.BoxGeometry(30, 60, 6), a); ku.position.set(-150, 36, 0); g.add(ku); const kk = new THREE.Mesh(new THREE.BoxGeometry(30, 5, 130), a); kk.position.set(-150, 10, 0); g.add(kk); O.ekle(g, 400, {p: [-3200, 8200, -1500], az: .012, cok: 30}); s.ucak = g; }
  // Uzay sınırı ve Ay
  { const x = new THREE.Mesh(new THREE.TorusGeometry(6.371e6 + 1e5, 1.6e4, 6, 220), isima({r: '#9fd8e6', frag: 'a=.8;'})); O.ekle(x, 4e6, {p: [0, -6.371e6, 0], az: .03, cok: 2e4}); }
  { const x = new THREE.Mesh(new THREE.SphereGeometry(5.2e6, 48, 32), m({...Y, m: '#fff0e2', z: '#3a2030', yon: [.25, 1, .1], ek: 'void ek(vec3 n,inout float isik,inout float glow,inout vec3 a,inout vec3 b){float k=fbm(vO*1.1e-6+3.);isik*=.55+.8*smoothstep(.3,.7,k);}'})); O.ekle(x, 5.2e6, {p: [0, 3.844e8 + 5.2e6, 0], az: .004}); s.ay = x; }
  // Deste: ekranda hep görünür kalınlıkta, çizgileri desteleri sayar
  const dM = m({m: '#ffe0b0', z: '#6b2436', yon: [0, 1, 0], titre: 0, ton: 1.1, capraz: 0, isik: .10}), deste = ag(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), dM, '#fff2d8'); s.sahne.add(deste);
  const huz = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), isima({r: '#ffcf8a', g: 0, frag: 'float x=abs(vUv.x-.5)*2.;a=exp(-x*x*5.)*.5*smoothstep(0.,.03,vUv.y);'})); s.sahne.add(huz);
  const uc = new THREE.Object3D(); s.sahne.add(uc);
  const g1 = renk(PAL.gok1), g2 = renk(PAL.gok2), uz1 = renk('#120613'), uz2 = renk('#050309'), si = renk(PAL.sis), D = {saat: 0};
  const fener = [V(-3.4, 3.9, -2.2), V(5.2, 3.9, -4.5), V(-9, 3.9, -6)];
  const UZ = {l: -.337};
  function ayar(saat) {
    D.saat = saat; const h = .01 * Math.pow(2, saat / 15), H = Math.max(h / .72, Math.pow(10, UZ.l)); O.ayar(H); const b = h / H, w = Math.max(.156 / H, .030), d = Math.max(.07 / H, .022);
    deste.scale.set(w, b, d); dM.uniforms.uYon.value.set(0, H / .01, 0); uc.position.set(0, b, 0); huz.scale.set(w * 7, b, 1); huz.material.uniforms.uGuc.value = Math.min(1, Math.max(0, Math.log10(H) - .5) * .5);
    const k = Math.min(1, Math.max(0, (Math.log10(H) - 3.6) / 1.6)), u = s.gok.material.uniforms; u.c1.value.copy(g1).lerp(uz1, k); u.c2.value.copy(g2).lerp(uz2, k); u.bulut.value = 1 - k; u.yildiz.value = k; u.isin.value = .55 * (1 - k * .7); for (const x of s.malz) x.uniforms.uSis.value.copy(si).lerp(uz1, k);
    s.ay.material.uniforms.uSis.value.set('#120613'); fener.forEach((f, i) => s.lamba[i].set(f.x / H, f.y / H, f.z / H, Math.min(3, 5.2 / H / H))); s.lamba[3].set(0, Math.min(b, .9) * .55, .25, .16 + .10 * Math.min(1, b)); s.api.h = h; s.api.H = H; return {h, kat: Math.pow(2, saat / 15)};
  }
  s.api = {ayar, D, uc, O, /** Ölçeği geçişsiz kur */ uzakKes(H) { gsap.killTweensOf(UZ); UZ.l = Math.log10(H); ayar(D.saat); }, uzaklas(H, sure = 2) { return gsap.to(UZ, {l: Math.log10(H), duration: sure, ease: 'power2.inOut', overwrite: true, onUpdate: () => ayar(D.saat)}); }, git(saat, sure = 2, ease = 'power2.inOut') { return gsap.to(D, {saat, duration: sure, ease, overwrite: true, onUpdate: () => ayar(D.saat)}); }};
  s.guncel = (dt, t) => { s.tram.position.x = 60 - (t * 6) % 170; s.ucak.position.x = -9000 + (t * 260) % 22000; huz.lookAt(s.kamera.position.x, huz.position.y, s.kamera.position.z); };
  s.gel = () => {}; ayar(0); return s;
}
