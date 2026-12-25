// Yapı takımı: vakaların 3B sahneleri bu parçalardan kuruluyor
import * as THREE from 'three';
import {gravur, kenar, isima, ortak, renk, GURULTU, CIZGI} from './gravur.js';
import {Rig} from './motor.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export {THREE, gravur, kenar, isima, ortak, renk, Rig};
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** Sahne iskeleti: gökyüzü + sis + kamera. pal: {m,z,v,sis,gok1,gok2} */
export function sahneKur({pal, p = [0, 3, 10], b = [0, 1, 0], fov = 34, sal = .12, par = .5, gunes = [.5, .8, .4], gok = {}, sisY = 14, sisU = .035}) {
  const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(fov, 1, .05, 600), rig = new Rig(kamera, {p, b, fov, sal, par});
  const malz = [], lamba = {value: Array.from({length: 4}, () => new THREE.Vector4(0, 0, 0, 0))}; // bas (0..1) ile hepsi birden "basılır"
  const m = (o = {}) => { const x = gravur({m: pal.m, m2: pal.m2, z: pal.z, v: pal.v, lr: pal.l || pal.v, sis: pal.sis, sisY, sisU, gunes, lamba, ...o}); malz.push(x); return x; };
  const g = gokyuzu({pal, gunes, ...gok}); sahne.add(g);
  const s = {sahne, kamera, rig, m, malz, lamba: lamba.value, gok: g, pal, zemin: 0,
    bas(v) { malz.forEach(x => { x.uniforms.uBas.value = v; }); g.material.uniforms.uBas.value = v; },
    kutu(w, h, d, o = {}, k = pal.k) { return ag(new THREE.BoxGeometry(w, h, d), m({yuz: true, ...o}), k); },
    sil(r1, r2, h, n = 24, o = {}, k = null, acik = false) { return ag(new THREE.CylinderGeometry(r1, r2, h, n, 1, acik), m({...o}), k); }};
  return s;
}
/** Geometri + malzeme + kenar çizgisi */
export function ag(geo, mal, k = null, aci = 28) { const x = new THREE.Mesh(geo, mal); if (k) { const e = kenar(geo, k, aci); x.add(e); x.kenar = e; } return x; }
/** Kazıma gökyüzü: yatay çizgi bulutlar ve güneşten çıkan ışınlar */
export function gokyuzu({pal, gunes, bulut = 1, isin = .5, ufuk = 0, yildiz = 0, ay = 0, kat = 1, disk = 1, diskR = .054}) {
  const g = new THREE.Vector3(...gunes).normalize();
  const x = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 32), new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, blending: THREE.NoBlending,
    uniforms: {uT: ortak.uT, uD: ortak.uD, uG: {value: g}, c1: {value: renk(pal.gok1)}, c2: {value: renk(pal.gok2)}, cm: {value: renk(pal.gokm || pal.m)}, bulut: {value: bulut}, isin: {value: isin}, ufuk: {value: ufuk}, yildiz: {value: yildiz}, ay: {value: ay}, uBas: {value: 1}, kat: {value: kat}, disk: {value: disk}, diskR: {value: diskR}},
    vertexShader: 'varying vec3 vO;void main(){vO=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `precision highp float;varying vec3 vO;uniform vec3 uG,c1,c2,cm;uniform float uT,uD,bulut,isin,ufuk,yildiz,ay,uBas,kat,disk,diskR;${GURULTU}${CIZGI}
void main(){vec3 d=normalize(vO);float h=d.y-ufuk;vec3 c=mix(c1,c2,smoothstep(-.02,.55,h));
 float a=acos(clamp(dot(d,uG),-1.,1.));
 vec3 q=d*vec3(3.,9.,3.)+vec3(uT*.012,0.,0.);float b=fbm(q)+.5*fbm(q*2.3+4.);float bl=smoothstep(.62,1.02,b)*smoothstep(-.02,.16,h)*bulut;
 float s=d.y+.014*(b-.5);float kn=smoothstep(.60,.70,b)*(1.-smoothstep(.70,.98,b));float ton=.035+.62*bl+.30*kn*smoothstep(-.02,.16,h)*bulut+.34*exp(-a*2.6)*min(1.,isin*2.)+.10*smoothstep(.22,.0,h);
 float l=cizgi(s,4.2*uD,min(ton*kat,.92));
 // güneş ışınları
 vec3 u1=normalize(cross(uG,vec3(0.,1.,.001))),u2=cross(uG,u1);float t=atan(dot(d,u2),dot(d,u1));float is=pow(.5+.5*sin(t*40.+sin(t*7.)*2.),3.)*exp(-a*1.9)*isin;
 float fw=fwidth(t*40.);is*=1.-smoothstep(1.2,3.,fw);
 float gd=(1.-smoothstep(diskR-.002,diskR+.002,a))*step(.001,isin+ay);
 float ko=(1.-smoothstep(.0,.006,abs(a-diskR*1.33)))*step(.001,isin+ay)*.6;
 c+=cm*(exp(-a*3.2)*.20*min(1.,isin*2.)+smoothstep(.16,.0,h)*.06);c=mix(c,cm,clamp(l*(.34+.40*bl+.3*exp(-a*3.))+is*.30+ko,0.,1.));c=mix(c,cm*(.55+.6*disk)*(1.-.25*(1.-disk)*cizgi(d.y,4.2*uD,.5)),gd);
 if(yildiz>0.){vec3 p=floor(d*150.);float r=hs(p);vec3 f=fract(d*150.)-.5;float st=step(.994,r)*(1.-smoothstep(.08,.34,length(f)))*smoothstep(.02,.3,h);c+=cm*st*yildiz*(.6+.4*sin(uT*2.+r*900.));}
 c=mix(c1*.3,c,smoothstep(0.,.6,uBas*1.4-abs(d.x)*.4));
 gl_FragColor=vec4(c,(gd*.35*disk+exp(-a*7.)*.16*isin)*uBas);}`}));
  x.renderOrder = -5; x.frustumCulled = false; return x;
}
/** Gravür deniz: dalga yer değiştirmesi + ışıkta kalınlaşan çizgiler */
export function deniz(s, {w = 160, d = 160, n = 160, dalga = .22, o = {}, y = 0, hizz = 1, olc = 1, sakin = null} = {}) {
  const g = new THREE.PlaneGeometry(w, d, n, n); g.rotateX(-Math.PI / 2);
  const m = s.m({yon: [.05, .55, 1], capraz: 0, titre: .0, par: 1.1, ...o, uniforms: {uDalga: {value: dalga}, ...(o.uniforms || {})},
    boz: `uniform float uDalga;float dl(vec2 p){p*=${olc.toFixed(3)};float t=uT*${hizz.toFixed(2)};return sin(p.x*.55+t*.9)*.40+sin(p.y*.8-t*1.1+p.x*.2)*.34+sin((p.x+p.y)*1.35+t*1.5)*.16+sin(p.x*2.3-p.y*1.7+t*2.1)*.07;}
void boz(inout vec3 p,inout vec3 n){float A=uDalga${sakin ? `*mix(${sakin[4].toFixed(2)}/max(uDalga,.001),1.,smoothstep(${sakin[2].toFixed(1)},${sakin[3].toFixed(1)},length(p.xz-vec2(${sakin[0].toFixed(1)},${sakin[1].toFixed(1)}))))` : ''};float h=dl(p.xz),e=.08;float hx=dl(p.xz+vec2(e,0.)),hz=dl(p.xz+vec2(0.,e));p.y+=h*A;n=normalize(vec3(-(hx-h)/e*A,1.,-(hz-h)/e*A));}`});
  const x = new THREE.Mesh(g, m); x.position.y = y; x.frustumCulled = false; x.yuk = (X, Z, t = ortak.uT.value * hizz) => (Math.sin(X * .55 + t * .9) * .40 + Math.sin(Z * .8 - t * 1.1 + X * .2) * .34 + Math.sin((X + Z) * 1.35 + t * 1.5) * .16) * m.uniforms.uDalga.value + y; return x;
}
/** Zemin: ızgarasız, çapraz çizgili düzlem */
export function zemin(s, {w = 200, d = 200, y = 0, o = {}} = {}) { const g = new THREE.PlaneGeometry(w, d, 1, 1); g.rotateX(-Math.PI / 2); const x = new THREE.Mesh(g, s.m({yon: [.62, 0, .55], capraz: 0, titre: .1, ton: .55, ...o})); x.position.y = y; return x; }
/** Kopyalı küme: n kopya, her birinin konumu f(i) → {p,r,o(lcek),isik} */
export function kume(geo, mal, n, f) {
  const x = new THREE.InstancedMesh(geo, mal, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), o = new THREE.Vector3(); x.frustumCulled = false;
  const is = new Float32Array(n); geo.setAttribute('aIsik', new THREE.InstancedBufferAttribute(is, 1));
  x.yaz = (i, k) => { p.set(...(k.p || [0, 0, 0])); e.set(...(k.r || [0, 0, 0])); q.setFromEuler(e); const s = k.o ?? 1; Array.isArray(s) ? o.set(...s) : o.setScalar(Math.max(1e-5, s)); m.compose(p, q, o); x.setMatrixAt(i, m); if (k.isik != null) is[i] = k.isik; };
  x.hepsi = g => { for (let i = 0; i < n; i++) x.yaz(i, g(i)); x.instanceMatrix.needsUpdate = true; geo.attributes.aIsik.needsUpdate = true; };
  if (f) x.hepsi(f); return x;
}
/** Tuval dokusu: yazı ve rakam için */
export function yaziDoku(cizF, w = 512, h = 128) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); cizF(x, w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; t.yenile = f => { x.clearRect(0, 0, w, h); (f || cizF)(x, w, h); t.needsUpdate = true; }; return t; }
/** Sahnede duran yazı levhası (ışıyan) */
export function yazi(metin, {boy = .5, r = '#fff', font = '600 90px "Bodoni Moda Variable",serif', w = 1024, h = 160, hiza = 'center', guc = 1, derinlik = true} = {}) {
  const ciz = t => (x, W, H) => { x.font = font; x.fillStyle = '#fff'; x.textAlign = hiza; x.textBaseline = 'middle'; x.fillText(t, hiza === 'center' ? W / 2 : 8, H / 2 + 4); };
  const d = yaziDoku(ciz(metin), w, h); const m = isima({r, g: guc, derinlik, uniforms: {tY: {value: d}}, frag: 'a=texture2D(tY,vUv).a;'});
  const x = new THREE.Mesh(new THREE.PlaneGeometry(boy * w / h, boy), m); x.yaz = t => { if (x.son !== t) { x.son = t; d.yenile(ciz(t)); } }; x.son = metin; return x;
}
/** Eğri boyunca parlayan boru */
export function iz(noktalar, {r = '#c9f7df', kalin = .02, g = 1, kapali = false, n = 200, frag = 'a=.9;', uniforms = {}} = {}) { return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar, kapali, 'catmullrom', .5), n, kalin, 6, kapali), isima({r, g, frag, uniforms})); }
export const cokgen = (n, r, f = 0) => { const s = new THREE.Shape(); for (let i = 0; i <= n; i++) { const a = i / n * 6.28318 + f; i ? s.lineTo(r * Math.cos(a), r * Math.sin(a)) : s.moveTo(r * Math.cos(a), r * Math.sin(a)); } return s; };
export const kabart = (sekil, d, o = {}) => new THREE.ExtrudeGeometry(sekil, {depth: d, bevelEnabled: false, curveSegments: 24, ...o});
export const sekil = pts => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); s.closePath(); return s; };
/** Kurumuş rastgele: sahneler her açılışta aynı görünsün */
export const zar = (t = 7) => () => { t |= 0; t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
export const yumusak = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Ölçek dünyası: H = ekrana sığan yükseklik (metre). Nesneler gerçek boylarında durur, dünya büzülür. */
export class OlcekDunya {
  constructor(s) { this.kok = new THREE.Group(); s.sahne.add(this.kok); this.H = 1; this.n = []; }
  ekle(nesne, boy, {az = .006, cok = 400, p} = {}) { if (p) nesne.position.set(...p); this.kok.add(nesne); this.n.push({nesne, boy, az, cok}); return nesne; }
  ayar(H) { this.H = H; this.kok.scale.setScalar(1 / H); for (const x of this.n) { const o = x.boy / H; x.nesne.visible = o > x.az && o < x.cok; } }
}
/** Şapkalı insan silueti, 1,75 m */
export function insan(s, o = {}) { const g = new THREE.Group(), m = s.m({yerel: true, yon: [.2, 1, .3], titre: 0, px: 2.9, duz: .30, par: 1.1, ...o}); const e = (geo, y, x = 0, z = 0, r = 0) => { const a = new THREE.Mesh(geo, m); a.position.set(x, y, z); a.rotation.z = r; g.add(a); };
  e(new THREE.CapsuleGeometry(.075, .72, 4, 10), .44, -.09); e(new THREE.CapsuleGeometry(.075, .72, 4, 10), .44, .09); e(new THREE.CylinderGeometry(.17, .26, .78, 18), 1.08); e(new THREE.SphereGeometry(.17, 18, 12), 1.45); e(new THREE.SphereGeometry(.105, 18, 14), 1.63); e(new THREE.CylinderGeometry(.16, .16, .015, 22), 1.69); e(new THREE.CylinderGeometry(.095, .105, .11, 22), 1.75); e(new THREE.CapsuleGeometry(.05, .55, 4, 8), 1.12, -.24, 0, -.14); e(new THREE.CapsuleGeometry(.05, .55, 4, 8), 1.12, .24, 0, .14); return g; }
/** Duvarlara ışıklı pencere: uPen dünya birimi başına metre çarpanı */
export const PENCERE = (adim = 3.4, oran = .42) => `uniform float uPen;void ek(vec3 n,inout float isik,inout float glow,inout vec3 a,inout vec3 b){if(abs(n.y)<.5){vec3 w=vP*uPen;vec2 q=(abs(n.x)>abs(n.z)?w.zy:w.xy)/${adim.toFixed(2)};vec2 c=floor(q),f=fract(q);float r=hs(vec3(c,floor(w.x*.03)+floor(w.z*.03)));float sf=fwidth(q.y);float p=step(.28,f.x)*step(f.x,.72)*step(.25,f.y)*step(f.y,.78);p=mix(p,.22,smoothstep(.25,.8,sf));float on=mix(step(1.-${oran.toFixed(2)},r),${oran.toFixed(2)},smoothstep(.5,1.4,sf));glow+=p*on*(.75+.25*sin(uT*.3+r*40.));a=mix(a,uV,p*on);}}`;
/** Kopyalı şehir dokusu: n bina, f(i) → [x,z,w,d,h] */
export function sehirKume(s, n, f, {pen = 1, o = {}, adim = 3.4, oran = .42} = {}) {
  const uPen = {value: pen}, g = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
  const x = kume(g, s.m({yuz: true, px: 3.2, capraz: .4, par: .4, isikli: true, ek: PENCERE(adim, oran), uniforms: {uPen}, ...o}), n, i => { const [a, b, w, d, h, r = 0, y = 0] = f(i); return {p: [a, y, b], o: [w, h, d], r: [0, r, 0]}; }); x.uPen = uPen; return x;
}
/** Parçaları tek geometride birleştir: [[geo, [x,y,z], [rx,ry,rz], ölçek], ...] */
export function birlestir(l) { return mergeGeometries(l.map(([g, p = [0, 0, 0], r = [0, 0, 0], o = 1]) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), Array.isArray(o) ? new THREE.Vector3(...o) : new THREE.Vector3(o, o, o)); const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m); for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; })); }
/** Bay Yuvarlak: kurgu delege. Her şeyi yuvarlak. */
export function bayYuvarlak(s, boy = 1) {
  const g = new THREE.Group(), a = s.m({yon: [.15, 1, .2], px: 3, duz: .15, m: '#ffe3cf', m2: '#a5617a', z: '#1c0912', par: 1}), k = s.m({yon: [.3, 1, .1], px: 2.8, m: '#8f6f8c', m2: '#3b2742', z: '#0b050d', par: 1.4}), e = (geo, mal, p, o = [1, 1, 1], r = [0, 0, 0]) => { const x = new THREE.Mesh(geo, mal); x.position.set(...p); x.scale.set(...o); x.rotation.set(...r); g.add(x); return x; }, K = new THREE.SphereGeometry(1, 40, 28), C = new THREE.CylinderGeometry(1, 1, 1, 36);
  e(K, k, [0, .62, 0], [.56, .60, .50]); const bas = new THREE.Group(); bas.position.y = 1.42; g.add(bas); const b = (geo, mal, p, o, r) => { const x = e(geo, mal, p, o, r); bas.add(x); return x; };
  b(K, a, [0, 0, 0], [.36, .35, .34]); b(C, k, [0, .27, 0], [.42, .03, .42]); b(C, k, [0, .45, 0], [.25, .36, .25]); b(K, a, [0, -.02, .34], [.07, .06, .07]); const gz = s.m({m: '#120810', z: '#120810', ton: 0}); b(K, gz, [-.12, .07, .31], [.026, .034, .02]); b(K, gz, [.12, .07, .31], [.026, .034, .02]);
  const mon = new THREE.Mesh(new THREE.TorusGeometry(.085, .011, 8, 36), s.m({m: '#ffd08a', isik: .8})); mon.position.set(.12, .07, .325); bas.add(mon); for (const y of [-1, 1]) { const m = new THREE.Mesh(new THREE.TorusGeometry(.07, .022, 8, 20, 2.6), k); m.position.set(y * .075, -.11, .33); m.rotation.z = y > 0 ? 3.3 : 3.5 - .3; bas.add(m); }
  for (const y of [-1, 1]) { e(new THREE.CapsuleGeometry(.085, .42, 6, 14), k, [y * .58, .72, .1], [1, 1, 1], [0, 0, y * .55]); e(K, a, [y * .72, .47, .16], [.085, .085, .085]); e(K, k, [y * .22, .06, .08], [.17, .08, .24]); }
  g.scale.setScalar(boy); g.bas = bas; g.salla = t => { bas.rotation.z = Math.sin(t * 1.3) * .05; bas.position.y = 1.42 + Math.sin(t * 2.1) * .008; g.rotation.z = Math.sin(t * .9) * .015; }; return g;
}

/** Düz renk (kâğıda basılmış mürekkep): g ışıma payı */
export const duzM = (r, g = 0, o = {}) => new THREE.ShaderMaterial({side: THREE.DoubleSide, blending: THREE.NoBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: {c: {value: renk(r)}, g: {value: g}}, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float g;void main(){gl_FragColor=vec4(c*(1.+g),g);}', ...o});
/** Işık huzmesi: pencereden ya da lambadan */
export function huzme(en, boy, r = '#ffe3a8', g = .35) { return new THREE.Mesh(new THREE.PlaneGeometry(en, boy), isima({r, g, frag: 'float y=1.-vUv.y;float e=smoothstep(0.,.28,vUv.x)*smoothstep(0.,.28,1.-vUv.x);float n=fbm(vec3(vO.x*.5,vO.y*.35-uT*.05,uT*.07));float l=cizgi(vO.x+vO.y*.02,5.*uD,.25+.5*n);a=e*(1.-smoothstep(.35,1.,y))*smoothstep(0.,.06,y)*(.35+.65*l)*(.5+n);'})); }
/** Yivli sütun: gövde, kaide, başlık tek geometri */
export function sutunGeo(r, h) { const p = []; const y = 20; const g = new THREE.CylinderGeometry(r * .86, r, h, y * 6, 1); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), t = Math.atan2(z, x), u = Math.hypot(x, z); if (u > .01) { const k = 1 - .055 * Math.pow(Math.abs(Math.sin(t * y / 2)), .6); a.setX(i, x * k); a.setZ(i, z * k); } } g.computeVertexNormals(); return birlestir([[g, [0, h / 2, 0]], [new THREE.CylinderGeometry(r * 1.25, r * 1.35, h * .035, 32), [0, h * .0175, 0]], [new THREE.TorusGeometry(r * 1.05, r * .12, 8, 32), [0, h * .045, 0], [Math.PI / 2, 0, 0]], [new THREE.CylinderGeometry(r * 1.4, r * .88, h * .05, 32), [0, h * .985, 0]], [new THREE.BoxGeometry(r * 2.9, h * .03, r * 2.9), [0, h * 1.02, 0]]]); }
/** Sönümlü yay: hedefe salınarak gider */
export class Yay { constructor(v = 0, k = 60, c = 5) { this.v = this.h = v; this.w = 0; this.k = k; this.c = c; } adim(dt) { dt = Math.min(dt, .04); for (let i = 0; i < 2; i++) { this.w += (-(this.v - this.h) * this.k - this.w * this.c) * dt / 2; this.v += this.w * dt / 2; } return this.v; } }
