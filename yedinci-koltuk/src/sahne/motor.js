// Tek tuval, tek dünya: sahneler arası geçiş, ışıma, kâğıt dokusu, etiketler
import * as THREE from 'three';
import gsap from 'gsap';
import {ortak, renk} from './gravur.js';

const TAM = 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const gecis = (frag, uniforms) => new THREE.ShaderMaterial({vertexShader: TAM, fragmentShader: 'precision highp float;varying vec2 vUv;' + frag, uniforms, depthTest: false, depthWrite: false});

export class Motor {
  constructor(tuval, {yalin = false} = {}) {
    this.r = new THREE.WebGLRenderer({canvas: tuval, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false});
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.toneMapping = THREE.NoToneMapping; this.r.autoClear = false;
    this.tuval = tuval; this.yalin = yalin; this.sahneler = {}; this.sahne = null; this.eski = null; this.t = 0; this.hiz = 1; this.etiket = new Set(); this.dinle = new Set();
    this.isaret = new THREE.Vector2(0, 0); this.isaretY = new THREE.Vector2(0, 0); this.olcek = 1; this.durdu = false; this.uyku = 29; this.uy = {L: [], sure: 6, son: 0, yuk: -1e9, kilit: 0, dene: null};
    this.dort = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), null); this.dort.frustumCulled = false; this.dk = new THREE.Camera(); this.ds = new THREE.Scene(); this.ds.add(this.dort);
    const hf = {type: THREE.HalfFloatType, samples: yalin ? 0 : 4, depthBuffer: true};
    this.A = new THREE.WebGLRenderTarget(2, 2, hf); this.B = new THREE.WebGLRenderTarget(2, 2, hf);
    this.isi = []; for (let i = 0; i < 6; i++) this.isi.push(new THREE.WebGLRenderTarget(2, 2, {type: THREE.HalfFloatType, depthBuffer: false}));
    this.mParlak = gecis('uniform sampler2D a,b;uniform float g;void main(){vec4 A=texture2D(a,vUv),B=texture2D(b,vUv);vec4 c=mix(A,B,g);gl_FragColor=vec4(c.rgb*c.a,1.);}', {a: {value: null}, b: {value: null}, g: {value: 0}});
    this.mIn = gecis('uniform sampler2D a;uniform vec2 p;void main(){vec3 c=texture2D(a,vUv).rgb*4.;c+=texture2D(a,vUv+p*vec2(1,1)).rgb+texture2D(a,vUv+p*vec2(-1,1)).rgb+texture2D(a,vUv+p*vec2(1,-1)).rgb+texture2D(a,vUv+p*vec2(-1,-1)).rgb;gl_FragColor=vec4(c/8.,1.);}', {a: {value: null}, p: {value: new THREE.Vector2()}});
    this.mCik = gecis('uniform sampler2D a,b;uniform vec2 p;uniform float k;void main(){vec3 c=vec3(0.);c+=texture2D(a,vUv+p*vec2(-2,0)).rgb+texture2D(a,vUv+p*vec2(2,0)).rgb+texture2D(a,vUv+p*vec2(0,-2)).rgb+texture2D(a,vUv+p*vec2(0,2)).rgb;c+=2.*(texture2D(a,vUv+p*vec2(-1,1)).rgb+texture2D(a,vUv+p*vec2(1,1)).rgb+texture2D(a,vUv+p*vec2(1,-1)).rgb+texture2D(a,vUv+p*vec2(-1,-1)).rgb);gl_FragColor=vec4(c/12.*k+texture2D(b,vUv).rgb,1.);}', {a: {value: null}, b: {value: null}, p: {value: new THREE.Vector2()}, k: {value: .9}});
    this.mSon = gecis(/* glsl */`
uniform sampler2D a,b,i;uniform float g,T,oran,guc,kar,sars,kayik;uniform vec2 m;uniform vec3 kr;uniform float saf;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 vec2 uv=vUv;vec2 c=(uv-.5);float d=length(c*vec2(oran,1.));
 uv+=sars*.012*vec2(sin(T*71.),cos(T*83.));
 // baskı kayıklığı: kenarlara doğru mürekkepler hafifçe ayrılır
 vec2 k=c*d*.0035*kayik;
 vec3 A=vec3(texture2D(a,uv+k).r,texture2D(a,uv).g,texture2D(a,uv-k).b),s=A;
 if(g>.0005){
  vec2 q=(vUv-m)*vec2(oran,1.);float r=length(q),t=atan(q.y,q.x);
  float R=g*g*(3.-2.*g)*2.35;float dal=.045*sin(t*9.+T*.8)+.03*sin(t*14.-T*1.1+g*9.);
  float x=R*(1.+dal)-r-.12;vec2 u2=uv+normalize(q+1e-5)*(1.-smoothstep(0.,.5,x))*.05;
  vec3 B=texture2D(b,u2).rgb;float w=fwidth(x);
  float ic=smoothstep(0.,w*1.5,x);s=mix(A*(1.-.6*smoothstep(-.25,0.,x)),B,ic);
  // geçişin kenarında guilloché çizgileri
  float cz=0.;for(int j=0;j<9;j++){float f=float(j);float e=.012+f*.017+.012*sin(t*(18.+f)+f*1.7+T*2.);cz=max(cz,(1.-smoothstep(0.,w*1.3,abs(x+e-.05)))*(1.-f/9.));}
  s=mix(s,kr,cz*(1.-smoothstep(.85,1.,g))*.95);}
 s+=texture2D(i,uv).rgb*guc;
 s*=1.-.42*smoothstep(.45,1.15,d);
 s+=(h(vUv*913.+fract(T))-.5)*.022;
 s*=mix(vec3(1.),vec3(.74,.60,.50),saf);
 s=mix(s,vec3(0.),kar);
 gl_FragColor=vec4(s,1.);}`, {a: {value: null}, b: {value: null}, i: {value: null}, g: {value: 0}, T: ortak.uT, oran: {value: 1}, guc: {value: .8}, kar: {value: 0}, saf: {value: 0}, sars: {value: 0}, kayik: {value: .28}, m: {value: new THREE.Vector2(.5, .5)}, kr: {value: renk('#ffd9e6')}});
    this.boy(); this.son = performance.now(); this.dongu = this.dongu.bind(this);
    for (const t of ['pointermove', 'pointerdown', 'wheel', 'resize']) addEventListener(t, () => kimilda(), {passive: true});
    addEventListener('resize', () => this.boy()); addEventListener('pointermove', e => { this.isaret.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); }, {passive: true});
  }
  boy() {
    const w = Math.max(2, innerWidth), h = Math.max(2, innerHeight), p = Math.min(2, devicePixelRatio || 1); this.tavan = this.sabit ? 1 : Math.min(1, Math.sqrt(6.2e6 / (w * h * p * p))); const d = p * Math.min(this.olcek, this.sabit ? 9 : this.tavan);
    this.r.setPixelRatio(d); this.r.setSize(w, h, false); const W = Math.round(w * d), H = Math.round(h * d); this.A.setSize(W, H); this.B.setSize(W, H);
    let x = W, y = H; for (const t of this.isi) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); t.setSize(x, y); }
    ortak.uCoz.value.set(W, H); ortak.uD.value = d; this.mSon.uniforms.oran.value = w / h; this.oran = w / h;
    for (const s of Object.values(this.sahneler)) if (s) this.kameraBoy(s);
  }
  kameraBoy(s) { if (!s.kamera) return; s.kamera.aspect = this.oran; s.boy?.(this.oran); s.kamera.updateProjectionMatrix(); }
  ekle(ad, kur) { this.sahneler[ad] ??= null; this.kurucu ??= {}; this.kurucu[ad] = kur; }
  al(ad) { if (!this.sahneler[ad]) { const s = this.kurucu[ad](this); s.ad = ad; this.sahneler[ad] = s; this.kameraBoy(s); } return this.sahneler[ad]; }
  /** Sahneye geç. nokta: ekranda geçişin büyüdüğü yer (0..1), sure sn; sure 0 ise kes */
  async git(ad, {nokta = [.5, .5], sure = 1.5, murekkep = '#ffd9e6', veri} = {}) {
    kimilda(sure); const y = this.al(ad); if (this.sahne === y) { y.gel?.(veri, true); return y; }
    if (this.gecisT) { this.gecisT.progress(1); }
    this.eski = this.sahne; this.sahne = y; y.gel?.(veri, false); const u = this.mSon.uniforms;
    if (!this.eski || !sure) { this.eski?.git?.(); this.eski = null; u.g.value = 0; return y; }
    u.m.value.set(nokta[0], 1 - nokta[1]); u.kr.value.set(murekkep); u.g.value = 0;
    await new Promise(ok => { this.gecisT = gsap.to(u.g, {value: 1, duration: sure, ease: 'power1.inOut', onComplete: ok}); });
    this.gecisT = null; this.eski?.git?.(); this.eski = null; u.g.value = 0; return y;
  }
  sarsinti(g = 1, s = .5) { const u = this.mSon.uniforms.sars; gsap.killTweensOf(u); u.value = g; gsap.to(u, {value: 0, duration: s, ease: 'power2.out'}); }
  karart(v, s = 1) { return gsap.to(this.mSon.uniforms.kar, {value: v, duration: s, ease: 'power1.inOut', overwrite: true}); }
  /** Şafak ışığı: 0 gündüz, 1 kısık ve sıcak */
  safak(v, s = 3) { gsap.to(this.mSon.uniforms.saf, {value: v, duration: s}); }
  /** 3B noktayı izleyen DOM etiketi */
  etiketle(el, nesne, {sahne = this.sahne, dy = 0, arka = null} = {}) { const e = {el, nesne, sahne, dy, arka}; this.etiket.add(e); return () => this.etiket.delete(e); }
  ciz(m, hedef) { this.dort.material = m; this.r.setRenderTarget(hedef); this.r.render(this.ds, this.dk); }
  kareCiz(dt) {
    this.t += dt; ortak.uT.value = this.t; this.isaretY.lerp(this.isaret, 1 - Math.exp(-dt * 4));
    const s = this.sahne; if (!s) return; for (const x of [this.eski, s]) if (x) { x.guncel?.(dt, this.t); x.rig?.guncel(dt, this.isaretY); }
    for (const f of this.dinle) f(dt, this.t);
    const r = this.r, g = this.eski ? this.mSon.uniforms.g.value : 0;
    const bas = (x, hd) => { r.setRenderTarget(hd); r.setClearColor(x.zemin || 0x000000, 0); r.clear(); r.render(x.sahne, x.kamera); x.ustCiz?.(r); };
    if (this.eski) { bas(this.eski, this.A); bas(s, this.B); } else bas(s, this.A);
    const a = this.A.texture, b = this.eski ? this.B.texture : a;
    // ışıma: küçült, büyüt
    const I = this.isi; let u = this.mParlak.uniforms; u.a.value = a; u.b.value = b; u.g.value = g; this.ciz(this.mParlak, I[0]);
    for (let i = 1; i < I.length; i++) { u = this.mIn.uniforms; u.a.value = I[i - 1].texture; u.p.value.set(.5 / I[i].width, .5 / I[i].height); this.ciz(this.mIn, I[i]); }
    r.autoClear = false;
    for (let i = I.length - 1; i > 0; i--) { this.yedek ??= I.map(t => t.clone()); const Y = this.yedek[i - 1]; if (Y.width !== I[i - 1].width) Y.setSize(I[i - 1].width, I[i - 1].height); u = this.mCik.uniforms; u.a.value = i === I.length - 1 ? I[i].texture : this.yedek[i].texture; u.b.value = I[i - 1].texture; u.p.value.set(.5 / I[i].width, .5 / I[i].height); this.ciz(this.mCik, Y); }
    u = this.mSon.uniforms; u.a.value = a; u.b.value = b; u.i.value = this.yedek[0].texture; this.ciz(this.mSon, null);
    this.etiketYaz();
  }
  etiketYaz() {
    const v = this._v ??= new THREE.Vector3(), n = this._n ??= new THREE.Vector3();
    for (const e of this.etiket) { if (e.sahne !== this.sahne) { e.el.style.visibility = 'hidden'; continue; }
      e.nesne.isVector3 ? v.copy(e.nesne) : e.nesne.getWorldPosition(v); let gorun = 1; if (e.arka) { gorun = e.arka(v, this.sahne.kamera); }
      n.copy(v).project(this.sahne.kamera); if (n.z > 1) gorun = 0;
      e.el.style.visibility = gorun > .02 ? 'visible' : 'hidden'; e.el.style.opacity = gorun; e.el.style.transform = `translate3d(${((n.x * .5 + .5) * innerWidth).toFixed(2)}px,${((.5 - n.y * .5) * innerHeight + e.dy).toFixed(2)}px,0)`; }
  }
  dongu(z) {
    if (this.durdu) return; this.raf = requestAnimationFrame(this.dongu); if (document.hidden) { this.son = z; return; }
    // yirmi saniye kıpırtı yoksa (kâğıt başında çözüyorsan) sahne saniyede 30 kareyle yetinir (sınavda 16): pil dayansın
    const ham = z - this.son, bos = !this.sabit && z - hareketZ > 20000; if (bos && ham < this.uyku) return; this.son = z;
    if (!this.sabit && !bos) this.uyarla(ham, z); this.kareCiz(Math.min(100, ham) / 1000 * this.hiz);
  }
  /** Ekran kartı yetişemiyorsa çözünürlüğü düşür, rahatlayınca geri çıkar. Ortancaya bakar: tek tük takılma ölçüyü bozmaz. */
  uyarla(ham, z) {
    const U = this.uy; if (ham > 250) return; U.L.push(ham); if (U.L.length < 72) return; const m = U.L.sort((a, b) => a - b)[36]; U.L = [];
    if (U.dene) { const [m0, o] = U.dene; U.dene = null; if (m > m0 * .93) { this.olcek = o; this.boy(); U.kilit = z + 90000; } return; } // küçültmek işe yaramadı: sebep çözünürlük değil
    if (z < U.kilit) return; this.olcek = Math.min(this.olcek, this.tavan);
    if (m > 21.5 && this.olcek > .5) { if (z - U.yuk < 15000) U.sure = Math.min(180, U.sure * 2.5); U.dene = [m, this.olcek]; U.son = z; this.olcek = Math.max(.5, this.olcek - .14); this.boy(); }
    else if (m < 18.4 && this.olcek < this.tavan && z - U.son > U.sure * 1000) { this.olcek = Math.min(this.tavan, this.olcek + .1); U.yuk = U.son = z; this.boy(); }
  }
  basla() { this.durdu = false; this.son = performance.now(); this.raf = requestAnimationFrame(this.dongu); }
}

/** Kamera kolu: yumuşak hedefler, hafif el titremesi, işaretçiye göre paralaks */
/** Son hareket: işaretçi, kamera ya da sahne geçişi. sn: hareketin süreceği zaman */
let hareketZ = 0;
export const kimilda = (sn = 0) => { hareketZ = Math.max(hareketZ, performance.now() + sn * 1000); };
export class Rig {
  constructor(kamera, {p = [0, 0, 5], b = [0, 0, 0], fov = 35, sal = .12, par = .35} = {}) {
    this.k = kamera; this.p = new THREE.Vector3(...p); this.b = new THREE.Vector3(...b); this.f = {v: fov}; this.sal = sal; this.par = par; this.t = Math.random() * 9; this.rol = {v: 0}; this.x = {v: 0}; this.y = {v: 0}; this.z = {v: 1}; this._b = new THREE.Vector3(); this._s = new THREE.Vector3(); this._u = new THREE.Vector3(); this.guncel(0, {x: 0, y: 0});
  }
  kes({p, b, fov, x, y, z}) { gsap.killTweensOf([this.p, this.b, this.f, this.x, this.y, this.z]); if (p) this.p.set(...p); if (b) this.b.set(...b); if (fov) this.f.v = fov; if (x != null) this.x.v = x; if (y != null) this.y.v = y; if (z != null) this.z.v = z; }
  git({p, b, fov, rol, x, y, z}, sure = 2, ease = 'power3.inOut') { kimilda(sure); const o = {duration: sure, ease, overwrite: 'auto'}; const l = [];
    if (p) l.push(gsap.to(this.p, {x: p[0], y: p[1], z: p[2], ...o})); if (b) l.push(gsap.to(this.b, {x: b[0], y: b[1], z: b[2], ...o})); if (fov) l.push(gsap.to(this.f, {v: fov, ...o})); if (rol != null) l.push(gsap.to(this.rol, {v: rol, ...o})); if (x != null) l.push(gsap.to(this.x, {v: x, ...o})); if (y != null) l.push(gsap.to(this.y, {v: y, ...o})); if (z != null) l.push(gsap.to(this.z, {v: z, ...o})); return l.length ? l[0] : null; }
  guncel(dt, i) {
    this.t += dt; const k = this.k, d = this.p.distanceTo(this.b), s = this.sal * d * .012, t = this.t; this._b.copy(this.b); this._s.copy(this.p);
    this._u.subVectors(this.b, this.p).normalize(); const sag = this._r ??= new THREE.Vector3(); sag.crossVectors(this._u, k.up).normalize(); const ust = this._w ??= new THREE.Vector3(); ust.crossVectors(sag, this._u);
    this._s.addScaledVector(sag, i.x * this.par * d * .04 + Math.sin(t * .31) * s + Math.sin(t * .73) * s * .4).addScaledVector(ust, i.y * this.par * d * .03 + Math.cos(t * .27) * s + Math.sin(t * .61) * s * .4);
    k.position.copy(this._s); k.lookAt(this._b); if (this.rol.v) k.rotateZ(this.rol.v);
    // görüş merkezini kaydır: panel açıkken sahne boş alanda ortalansın (x,y: ekran genişliği/yüksekliği oranı)
    k.fov = this.f.v; const z = this.z.v, a = k.aspect || 1; if (this.x.v || this.y.v || z !== 1) k.setViewOffset(1000, 1000 / a, this.x.v * 1000 * z - (z - 1) * 500, (this.y.v * 1000 * z - (z - 1) * 500) / a, 1000 * z, 1000 * z / a); else k.clearViewOffset(); k.updateProjectionMatrix(); k.updateMatrixWorld();
  }
}
