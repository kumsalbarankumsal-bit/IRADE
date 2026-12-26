// İstatistik takımı: uçuşan veri noktaları, çubuklar, kutu grafiği, Venn, ağaç. Nightingale'in ve Leibniz'in şehirleri bunlarla konuşur.
import {THREE, ortak, renk} from './yapi.js';
import {CIZGI} from './gravur.js';
import {Duzlem, Egri, levha, rakam} from './cizim.js';
import gsap from 'gsap';
const ORT = {transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor};
/** Örter ama parlamaz: ışıma maskesine yalnız isi kadar yazar */
const ilik = isi => ({...ORT, blendSrcAlpha: THREE.ConstantAlphaFactor, blendAlpha: isi});
const kolay = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, kis = v => Math.min(1, Math.max(0, v));
/** Koyu cam pano. Yerel (0,0) panonun ortasıdır; üstüne düzlem, çubuk, nokta eklenir */
export function pano(s, {en = 10.4, boy = 5.2, r = '#0b0718', o = .78, k = '#ffffff', olcek = .74, p = [0, 3.3, 3]} = {}) { const g = new THREE.Group(), lv = levha(en, boy, {r, o, k}); g.add(lv); g.lv = lv; g.scale.setScalar(olcek); g.position.set(...p); s.sahne.add(g); Object.defineProperty(g, 'guc', {get: () => lv.guc, set: v => { lv.guc = v; g.visible = v > .01; }}); return g; }
/** n veri noktası. yaz(f) hemen, git(f) uçarak: f(i) → {p:[x,y,z], b: yarıçap, r: '#renk', g: ışık}. Geçişi ekran kartı hesaplar. */
export class Bulut extends THREE.Mesh {
  constructor(n, {r = '#ffffff', boy = .09, derin = false, sekil = 0, sira = 6, koyu = .85, kal = .5, isi = .3} = {}) {
    const q = new THREE.PlaneGeometry(2, 2), G = new THREE.InstancedBufferGeometry(); G.index = q.index; G.setAttribute('position', q.attributes.position); G.instanceCount = n; const a = (k, b) => { const t = new THREE.InstancedBufferAttribute(new Float32Array(n * b), b); G.setAttribute(k, t); return t; }, A = {p0: a('p0', 4), p1: a('p1', 4), r0: a('r0', 4), r1: a('r1', 4), gz: a('gz', 2)};
    super(G, new THREE.ShaderMaterial({...ilik(isi), depthTest: derin, uniforms: {uS: {value: 1}, uGec: {value: .6}, uGuc: {value: 1}, uSek: {value: sekil}, uKoyu: {value: koyu}, uKal: {value: kal}, uT: ortak.uT},
      vertexShader: `attribute vec4 p0,p1,r0,r1;attribute vec2 gz;uniform float uS,uGec;varying vec2 u;varying vec4 c;
void main(){float t=clamp(uS*(1.+uGec)-gz.x*uGec,0.,1.);t=t<.5?4.*t*t*t:1.-pow(-2.*t+2.,3.)/2.;vec4 p=mix(p0,p1,t);p.y+=gz.y*sin(t*3.14159);c=mix(r0,r1,t);u=position.xy;vec4 v=modelViewMatrix*vec4(p.xyz,1.);v.xy+=position.xy*p.w*length(modelMatrix[0].xyz)*1.6;gl_Position=projectionMatrix*v;}`,
      fragmentShader: `precision highp float;varying vec2 u;varying vec4 c;uniform float uGuc,uSek,uKoyu,uKal;
void main(){float g=c.a*uGuc;if(g<.004)discard;float R=uSek>.5&&uSek<1.5?max(abs(u.x),abs(u.y)):length(u);float w=fwidth(R)+.02,a=1.-smoothstep(.62-w,.62+w,R);if(uSek>1.5)a*=smoothstep(uKal-w,uKal+w,R);float k=(1.-smoothstep(.66,1.,R))*uKoyu*step(.25,g),h=pow(max(0.,1.-R),2.)*.25;gl_FragColor=vec4(c.rgb*(a+h)*g,clamp(max(a*g,k*min(1.,g*1.4)),0.,1.));}`}));
    this.n = n; this.A = A; this.boy = boy; this.r = r; this.frustumCulled = false; this.renderOrder = sira; this.u = this.material.uniforms; this._r = new THREE.Color(); this.say = {v: 1}; this.yaz(() => ({p: [0, 0, 0], g: 0}));
  }
  _koy(P, R, i, o) { const [x, y, z = 0] = o.p; P.setXYZW(i, x, y, z, o.b ?? this.boy); const c = this._r.set(o.r || this.r); R.setXYZW(i, c.r, c.g, c.b, o.g ?? 1); }
  _tamam(...k) { for (const q of k) this.A[q].needsUpdate = true; }
  /** Şimdiki yer: yarıda kesilen uçuş sıçramasın */
  _pisir() { const {p0, p1, r0, r1, gz} = this.A, s = this.u.uS.value, g = this.u.uGec.value; for (let i = 0; i < this.n; i++) { const t = kolay(kis(s * (1 + g) - gz.array[i * 2] * g)), y = gz.array[i * 2 + 1] * Math.sin(t * Math.PI); for (let k = 0; k < 4; k++) { const j = i * 4 + k; p0.array[j] += (p1.array[j] - p0.array[j]) * t; r0.array[j] += (r1.array[j] - r0.array[j]) * t; } p0.array[i * 4 + 1] += y; } }
  yaz(f) { gsap.killTweensOf(this.u.uS); const {p0, p1, r0, r1} = this.A; for (let i = 0; i < this.n; i++) { const o = f(i); this._koy(p1, r1, i, o); this._koy(p0, r0, i, o); } this.u.uS.value = 1; this._tamam('p0', 'p1', 'r0', 'r1'); return this; }
  git(f, {sure = 1.5, gecik = .7, sira = i => i / this.n, yay = 0, ease = 'none', bitti} = {}) { gsap.killTweensOf(this.u.uS); this._pisir(); const {p1, r1, gz} = this.A; for (let i = 0; i < this.n; i++) { this._koy(p1, r1, i, f(i)); gz.setXY(i, sira(i), typeof yay === 'function' ? yay(i) : yay); } this._tamam('p0', 'p1', 'r0', 'r1', 'gz'); this.u.uGec.value = gecik; this.u.uS.value = 0; gsap.to(this.u.uS, {value: 1, duration: sure, ease, onComplete: bitti}); return this; }
  set guc(v) { this.u.uGuc.value = v; this.visible = v > .004; } get guc() { return this.u.uGuc.value; }
}
/** n çubuk. ciz(i → [a, b, taban, tepe, vurgu 0–1, güç]) düzlemin kendi birimiyle; vurgu rengi rv */
export class Cubuk extends THREE.Mesh {
  constructor(G, n, {r = '#ff9fb8', rv = '#ffd76a', g = 1, sik = 5, ton = .34, kenar = .05, z = -.005, bos = .02, sira = 3, isi = .16} = {}) {
    const q = new THREE.PlaneGeometry(1, 1).translate(.5, .5, 0), B = new THREE.InstancedBufferGeometry(); B.index = q.index; B.setAttribute('position', q.attributes.position); B.instanceCount = n; const a = (k, b) => { const t = new THREE.InstancedBufferAttribute(new Float32Array(n * b), b); B.setAttribute(k, t); return t; };
    super(B, new THREE.ShaderMaterial({...ilik(isi), depthTest: false, uniforms: {uR: {value: renk(r)}, uRv: {value: renk(rv)}, uGuc: {value: g}, uTon: {value: ton}, uKe: {value: kenar}, uD: ortak.uD},
      vertexShader: 'attribute vec4 k;attribute vec2 v;varying vec2 u,e;varying vec2 w;void main(){vec2 q=k.xy+position.xy*k.zw;e=abs(k.zw);u=position.xy*e;w=v;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,0.,1.);}',
      fragmentShader: `precision highp float;${CIZGI}varying vec2 u,e,w;uniform vec3 uR,uRv;uniform float uGuc,uTon,uKe,uD;void main(){float g=uGuc*w.y;if(g<.004||e.y<.004)discard;vec2 q=min(u,e-u);float d=min(q.x,q.y),f=fwidth(u.x)+.002,s=1.-smoothstep(uKe-f,uKe+f,d),t=cizgi(u.x*.8+u.y,${sik.toFixed(1)}*uD,uTon+.3*w.x);float a=max(s,t*.62+.16+.2*w.x);gl_FragColor=vec4(mix(uR,uRv,w.x)*a*g,clamp(max(a,.72)*g,0.,1.));}`}));
    Object.assign(this, {G, n, bos, K: B.attributes.k || a('k', 4), W: a('v', 2)}); this.frustumCulled = false; this.renderOrder = sira; this.position.z = z; this.u = this.material.uniforms; (G.kok || G).add(this);
  }
  ciz(f) { const G = this.G, X = v => G.X ? G.X(v) : v, Y = v => G.Y ? G.Y(v) : v; for (let i = 0; i < this.n; i++) { const q = f(i); if (!q) { this.K.setXYZW(i, 0, 0, 0, 0); this.W.setXY(i, 0, 0); continue; } const [a, b, t = 0, h = 0, v = 0, g = 1] = q, x0 = X(a), x1 = X(b), y0 = Y(t), y1 = Y(h); this.K.setXYZW(i, x0 + this.bos, Math.min(y0, y1), x1 - x0 - 2 * this.bos, Math.abs(y1 - y0)); this.W.setXY(i, v, g); } this.K.needsUpdate = this.W.needsUpdate = true; return this; }
  set guc(v) { this.u.uGuc.value = v; this.visible = v > .004; } get guc() { return this.u.uGuc.value; }
}
/** Tek çizgi nesnesinde ayrı ayrı doğru parçaları: [[a,b],[c,d],…] uçlar [x,y,z] */
export const kirik = (e, L) => { const F = []; for (const P of L) { for (const p of P) F.push(p); F.push(null); } return e.ciz((u, i) => F[i] ?? null); };
/** Kutu grafiği: v = [en küçük, Q1, medyan, Q3, en büyük], y ortası ve h yüksekliği düzlem biriminde */
export const kutuCiz = (e, G, v, y, h) => { const p = (x, q) => G.p(x, q, .02), a = y - h / 2, b = y + h / 2, d = h * .3; return kirik(e, [[p(v[0], y - d), p(v[0], y + d)], [p(v[0], y), p(v[1], y)], [p(v[1], a), p(v[1], b)], [p(v[1], b), p(v[3], b)], [p(v[3], b), p(v[3], a)], [p(v[3], a), p(v[1], a)], [p(v[2], a), p(v[2], b)], [p(v[3], y), p(v[4], y)], [p(v[4], y - d), p(v[4], y + d)]]); };
/** İki halka, dört bölge. koy({A:[x,y,R],B:[x,y,R]}); bol([yalnız A, ikisi, yalnız B, hiçbiri]) tarama gücü */
export class Venn {
  constructor(ata, {en = 9, boy = 4.8, r1 = '#ff9fb8', r2 = '#a9d8ff', r12 = '#ffd76a', rn = '#ffffff', kal = 6, kutu = true, derin = false, z = 0, zemin = .62} = {}) {
    const U = this.U = {uA: {value: new THREE.Vector3(-1.4, 0, 1.8)}, uB: {value: new THREE.Vector3(1.4, 0, 1.8)}, uW: {value: new THREE.Vector4(0, 0, 0, 0)}, r1: {value: renk(r1)}, r2: {value: renk(r2)}, r12: {value: renk(r12)}, rn: {value: renk(rn)}, uGuc: {value: 1}, uZe: {value: zemin}, uD: ortak.uD}; this.kok = new THREE.Group(); (ata.sahne || ata).add(this.kok); this.en = en; this.boy = boy;
    this.yuz = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), new THREE.ShaderMaterial({...ilik(.12), depthTest: derin, uniforms: U, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;${CIZGI}varying vec2 u;uniform vec3 uA,uB,r1,r2,r12,rn;uniform vec4 uW;uniform float uGuc,uZe,uD;void main(){float a=step(length(u-uA.xy),uA.z),b=step(length(u-uB.xy),uB.z);vec4 q=vec4(a*(1.-b),a*b,(1.-a)*b,(1.-a)*(1.-b));float g=dot(q,uW);vec3 c=r1*q.x+r12*q.y+r2*q.z+rn*q.w;float yo=dot(q,vec4(u.y,u.x+u.y,u.x,u.x-u.y)),t=cizgi(yo,6.*uD,.42);float k=(t*.6+.2)*g*uGuc;gl_FragColor=vec4(c*k,clamp(max(k,uZe*uGuc),0.,1.));}`})); this.yuz.renderOrder = 2; this.yuz.position.z = z - .01; this.kok.add(this.yuz);
    this.ha = new Egri(160, {r: r1, kal, derin, kapali: true}); this.hb = new Egri(160, {r: r2, kal, derin, kapali: true}); this.kok.add(this.ha, this.hb); this.k = kutu ? new Egri(20, {r: rn, kal: 3, derin}) : null; if (kutu) { this.kok.add(this.k); const x = en / 2, y = boy / 2; kirik(this.k, [[[-x, -y, z], [x, -y, z]], [[x, -y, z], [x, y, z]], [[x, y, z], [-x, y, z]], [[-x, y, z], [-x, -y, z]]]); } this.z = z; this.koy({A: [-1.3, 0, 1.75], B: [1.3, 0, 1.75]});
  }
  koy({A, B}) { if (A) { this.U.uA.value.set(...A); this.ha.ciz(u => [A[0] + A[2] * Math.cos(u * 6.28319), A[1] + A[2] * Math.sin(u * 6.28319), this.z]); this.A = A; } if (B) { this.U.uB.value.set(...B); this.hb.ciz(u => [B[0] + B[2] * Math.cos(u * 6.28319), B[1] + B[2] * Math.sin(u * 6.28319), this.z]); this.B = B; } return this; }
  bol(w, sure = .6) { const v = this.U.uW.value; gsap.to(v, {x: w[0], y: w[1], z: w[2], w: w[3] || 0, duration: sure, overwrite: true}); return this; }
  set guc(v) { this.kok.visible = v > .01; this.U.uGuc.value = v; this.ha.guc = this.hb.guc = v; if (this.k) this.k.guc = v * .8; } get guc() { return this.U.uGuc.value; }
}
/** Doğru ile nokta arasındaki kareler: artıkların karesi. koy([[4 köşe]…]) */
export class Kareler { constructor(n) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 12), 3)); const ix = []; for (let i = 0; i < n; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); g.setIndex(ix); this.dolu = new THREE.Mesh(g, new THREE.ShaderMaterial({transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: {g: {value: 1}}, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float g;void main(){gl_FragColor=vec4(1.,.85,.5,.2*g);}'})); this.dolu.renderOrder = 3; this.dolu.frustumCulled = false; const c = new THREE.BufferGeometry(); c.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 24), 3)); this.cev = new THREE.LineSegments(c, new THREE.LineBasicMaterial({color: '#ffe39a', transparent: true, depthTest: false})); this.cev.renderOrder = 4; this.cev.frustumCulled = false; this.koy = L => { const p = g.attributes.position.array, q = c.attributes.position.array; p.fill(0); q.fill(0); L.forEach((k, i) => { k.forEach((v, j) => { p.set([v[0], v[1], .02], i * 12 + j * 3); const w = k[(j + 1) % 4]; q.set([v[0], v[1], .02, w[0], w[1], .02], i * 24 + j * 6); }); }); g.attributes.position.needsUpdate = c.attributes.position.needsUpdate = true; }; } }
/** Olasılık ağacı: iki basamak. koy([{ad,p,dal:[{ad,p,son}]}]); isik([[0,1],[1,0]]) yanan yollar */
export class Agac {
  constructor(ata, {en = 8.2, boy = 4, r = '#ffffff', ry = '#ffd76a', yz = .4, kal = 5} = {}) { this.kok = new THREE.Group(); (ata.sahne || ata).add(this.kok); Object.assign(this, {en, boy, r, ry, yz, kal, L: [], T: []}); }
  _t(i, t, x, y, r, b = this.yz) { const q = this.T[i] ??= (() => { const z = rakam('', {boy: b, r, w: 560}); this.kok.add(z); return z; })(); q.yaz(t); q.position.set(x, y, .05); q.material.uniforms.uR.value.set(r); return q; }
  koy(D) { const {en, boy, yz} = this, x = [-en / 2, -en / 2 + en * .36, -en / 2 + en * .72], n = D.length; let ei = 0, ti = 0; this.D = D; for (const e of this.L) { e.visible = false; e.dg = null; } for (const t of this.T) t.yaz('');
    const cz = (a, b, dg) => { const e = this.L[ei] ??= (() => { const z = new Egri(2, {r: this.r, kal: this.kal, derin: false}); this.kok.add(z); return z; })(); e.dg = dg; e.duz(a, b); ei++; };
    D.forEach((q, i) => { const y1 = boy * (.25 - .5 * i / (n - 1 || 1)); cz([x[0], 0, .02], [x[1] - .34, y1, .02], [i]); this._t(ti++, q.p, (x[0] + x[1]) / 2 - .16, y1 / 2 + (i ? -1 : 1) * yz * .95, this.ry, yz * .92); this._t(ti++, q.ad, x[1], y1, '#ffffff'); (q.dal || []).forEach((z, j) => { const y2 = y1 + boy * (.13 - .26 * j); cz([x[1] + .34, y1, .02], [x[2] - .34, y2, .02], [i, j]); this._t(ti++, z.p, (x[1] + x[2]) / 2 + .05, (y1 + y2) / 2 + (j ? -1 : 1) * yz * .78, this.ry, yz * .92); this._t(ti++, z.ad, x[2], y2, '#ffffff'); if (z.son != null) this._t(ti++, z.son, x[2] + en * .19, y2, this.ry); }); }); return this.isik(this._y || []); }
  isik(Y) { this._y = Y; for (const e of this.L) { if (!e.dg) continue; const w = Y.some(y => e.dg.every((v, i) => y[i] === v)); e.renk = w ? this.ry : this.r; e.guc = (Y.length ? (w ? 1 : .38) : .8) * (this._g ?? 1); } return this; }
  set guc(v) { this._g = v; this.kok.visible = v > .01; for (const t of this.T) t.material.uniforms.uGuc.value = v * .95; this.isik(this._y || []); } get guc() { return this._g ?? 1; }
}
/** Ayçiçeği dizilişi: n noktayı yarıçapı R olan daireye eşit yayar */
export const cicek = (i, n, R) => { const r = R * Math.sqrt((i + .5) / n), a = i * 2.399963; return [Math.cos(a) * r, Math.sin(a) * r]; };
/** Tohumlu karıştırma: [0..n) sırası */
export const karistir = (n, r) => { const L = Array.from({length: n}, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
export {Duzlem, Egri, levha, rakam, kolay, kis};
