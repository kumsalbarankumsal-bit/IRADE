// Canlı küre: gerçek güneş konumu, şehir ışıkları, kıyı dalgaları, krizde dalgalanan gravür
import * as THREE from 'three';
import gsap from 'gsap';
import {ortak, renk, GURULTU, CIZGI, isima} from './gravur.js';
import {Rig} from './motor.js';
import {SEHIRLER} from '../veri/sehirler.js';
import dunyaURL from '../../varlik/dunya.png';

const D = Math.PI / 180;
export const yer = (lon, lat, r = 1) => new THREE.Vector3(r * Math.cos(lat * D) * Math.cos(lon * D), r * Math.sin(lat * D), -r * Math.cos(lat * D) * Math.sin(lon * D));
/** Güneşin şu an tepede olduğu nokta (boylam, enlem) */
export function gunesYeri(t = new Date()) {
  const bas = Date.UTC(t.getUTCFullYear(), 0, 0), N = (t - bas) / 864e5, B = 2 * Math.PI * (N - 81) / 364, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const h = t.getUTCHours() + t.getUTCMinutes() / 60 + t.getUTCSeconds() / 3600; let lo = -15 * (h - 12 + eot / 60); lo = ((lo + 540) % 360) - 180; return [lo, -23.44 * Math.cos(2 * Math.PI / 365 * (N + 10))];
}
const YUZEY = /* glsl */`
precision highp float;varying vec3 vN;varying vec3 vW;varying vec3 vNW;
uniform sampler2D uDoku;uniform vec3 uGunes;uniform float uT,uD,uKrizT,uBas,uAydin;uniform vec4 uKriz[10];uniform vec4 uSec;
uniform vec3 cDeniz,cKara,cGun,cKiyi,cIsik,cKriz;
${GURULTU}${CIZGI}
vec2 uvAl(vec3 m){float lo=atan(-m.z,m.x)/6.2831853+.5,la=asin(clamp(m.y,-1.,1.))/3.14159265+.5;return vec2(lo,la);}
void main(){
 vec3 n=normalize(vN),m=n;float dal=0.;
 for(int i=0;i<10;i++){vec4 k=uKriz[i];if(k.w<.001)continue;float a=acos(clamp(dot(n,k.xyz),-1.,1.));float e=exp(-a*a*42.)*k.w;float s=sin(a*95.-uT*4.2);m+=normalize(n-k.xyz*dot(n,k.xyz)+1e-5)*s*e*.016;dal+=e*(.5+.5*s);}
 m=normalize(m);
 vec2 u=uvAl(m);float f2=fract(u.x+.5)-.5;vec2 gx=dFdx(u),gy=dFdy(u);if(abs(gx.x)+abs(gy.x)>.5){gx.x=dFdx(f2);gy.x=dFdy(f2);}
 vec4 t=textureGrad(uDoku,u,gx,gy);
 float r=t.r*2.-1.,mes=sign(r)*r*r*9.;float rw=max(fwidth(r),1e-4);
 float kara=smoothstep(-rw*.6,rw*.6,r);
 vec3 v=normalize(cameraPosition-vW);float on=max(dot(normalize(vNW),v),0.),kiy=1.-on;
 float g=dot(n,uGunes),gun=smoothstep(-.10,.32,g),alaca=exp(-pow((g-.02)*7.,2.));
 float px=4.7*uD;
 // kara: enlem çizgileri, kabartmayla titreyen
 float kab=fbm(n*vec3(9.,13.,9.)+3.);float sirt=1.-abs(fbm(n*vec3(17.,21.,17.)+1.)*2.-1.);sirt=smoothstep(.55,.95,sirt);
 float s=asin(clamp(m.y,-1.,1.))+(kab-.5)*.026+sirt*.004;
 float tonK=mix(.10+.26*kab+.16*sirt,.30+.40*kab+.18*sirt,gun)*(.50+.50*on)+dal*.35;
 float cK=cizgi(s,px,tonK);
 // sınırlar
 float sn=t.g*t.g*4.,sw=max(fwidth(sn),1e-4);float cS=(1.-smoothstep(sw*.4,sw*1.3,sn))*.55;
 // deniz: kıyıya paralel dalga çizgileri + seyrek guilloché
 float dz=max(-mes,0.),ph=sqrt(dz)*3.1-uT*.10,pw=max(fwidth(ph),1e-4);
 float cD=(1.-smoothstep(.35*pw,1.5*pw,abs(fract(ph)-.5)))*exp(-dz*.52)*.85*step(pw,.32);
 float lo=u.x*6.2831853;float s2=asin(clamp(m.y,-1.,1.))+.012*sin(lo*22.+s*30.+uT*.12)+.007*sin(lo*37.-uT*.17);
 float par=pow(max(dot(reflect(-uGunes,n),normalize(v)),0.),6.)*gun;
 float cO=cizgi(s2,px*1.55,mix(.10,.22,gun)+.10*fbm(n*5.+uT*.02)+par*.4+dal*.5);
 vec3 kc=mix(cKara,cGun,gun);kc=mix(kc,cKriz,clamp(dal*1.2,0.,.9));
 vec3 zK=mix(cDeniz*1.35,cDeniz*2.0+vec3(.05,.01,.03),gun);
 vec3 kr=mix(zK,kc,max(cK,cS));
 vec3 oc=mix(cDeniz,cDeniz*1.7+vec3(.012,.018,.035),gun);
 vec3 od=mix(oc,mix(cKiyi*.42,cKiyi*.95,gun),max(cD,cO*.8));od=mix(od,cKriz,clamp(dal*.9,0.,.8)*max(cO,.15));
 vec3 c=mix(od,kr,kara);
 float kn=1.-smoothstep(rw*.45*uD*.8,rw*.45*uD*.8+rw,abs(r));c=mix(c,mix(cKara*1.25,vec3(1.,.96,.92),gun),kn*mix(.72,.9,gun)*(.35+.65*on));
 // gece: şehir ışıkları
 float is=t.b*(1.-smoothstep(-.02,.16,g));is*=.72+.5*gur(vec3(u*vec2(900.,450.),uT*.9));is=pow(is,1.1)*2.1;
 c=mix(c,cIsik*1.08,clamp(is,0.,1.)*uAydin);
 // alacakaranlık kuşağı
 c+=vec3(1.,.42,.26)*alaca*(.10+.22*max(cK*kara,cO));
 // kenar ışığı
 float fr=pow(kiy,3.2);c+=mix(vec3(.34,.13,.27),vec3(.50,.70,.74),gun)*fr*.5;
 if(uSec.w>.001){float a=acos(clamp(dot(n,uSec.xyz),-1.,1.));float hw=max(fwidth(a),1e-5);float p=fract(uT*.42);float R=.012+p*.075;c+=vec3(.79,.97,.87)*(1.-smoothstep(hw,hw*2.6,abs(a-R)))*(1.-p)*uSec.w;}
 float bas=smoothstep(0.,.25,uBas*1.3-(.5-.5*n.y)*1.05);c=mix(cDeniz*.4,c,bas);
 gl_FragColor=vec4(c,clamp(is*.42*uAydin+dal*.28+fr*.06+gun*par*.15,0.,1.)*bas);}`;

let _doku; const dokuAl = () => { if (!_doku) { _doku = new THREE.TextureLoader().load(dunyaURL); _doku.wrapS = THREE.RepeatWrapping; _doku.minFilter = THREE.LinearMipmapLinearFilter; _doku.anisotropy = 8; _doku.colorSpace = THREE.NoColorSpace; } return _doku; };
export const dunyaMalzeme = (kriz = Array.from({length: 10}, () => new THREE.Vector4(0, 1, 0, 0))) => new THREE.ShaderMaterial({blending: THREE.NoBlending, vertexShader: 'varying vec3 vN;varying vec3 vW;varying vec3 vNW;void main(){vN=normalize(position);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vNW=normalize(mat3(modelMatrix)*vN);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: YUZEY,
  uniforms: {uDoku: {value: dokuAl()}, uGunes: {value: new THREE.Vector3(1, 0, 0)}, uT: ortak.uT, uD: ortak.uD, uKrizT: {value: 0}, uBas: {value: 1}, uAydin: {value: 1}, uKriz: {value: kriz}, uSec: {value: new THREE.Vector4(0, 1, 0, 0)},
    cDeniz: {value: renk('#0a0817')}, cKara: {value: renk('#a8567a')}, cGun: {value: renk('#fbe4d2')}, cKiyi: {value: renk('#6d95b4')}, cIsik: {value: renk('#ffc987')}, cKriz: {value: renk('#ff8a5c')}}});
export const DURUM = {kapali: 0, bekler: 1, yanik: 2, soluk: 3, kriz: 4};
export function kureKur(motor) {
  const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(30, 1, .05, 200), rig = new Rig(kamera, {p: [0, 0, 5.1], b: [0, 0, 0], fov: 30, sal: .1, par: .5});
  const kure = new THREE.Group(); sahne.add(kure);
  const uk = Array.from({length: 10}, () => new THREE.Vector4(0, 1, 0, 0));
  const yuz = dunyaMalzeme(uk);
  const govde = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 120), yuz); kure.add(govde);
  // vShader'da uGunes nesne uzayında; atmosfer dünya uzayında
  const atm = new THREE.Mesh(new THREE.SphereGeometry(1.16, 96, 72), new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: {uG: {value: new THREE.Vector3(1, 0, 0)}, uGuc: {value: 1}},
    vertexShader: 'varying vec3 vN;varying vec3 vV;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'precision highp float;varying vec3 vN;varying vec3 vV;uniform vec3 uG;uniform float uGuc;void main(){float d=max(dot(-vN,vV),0.);float a=smoothstep(0.,.56,d);a=pow(a,5.5);float g=dot(vN,uG);vec3 c=mix(vec3(.30,.11,.27),vec3(.44,.66,.74),smoothstep(-.25,.45,g));c+=vec3(.95,.42,.25)*exp(-pow(g*4.5,2.))*.45;gl_FragColor=vec4(c*a*.95*uGuc,a*.10*uGuc);}'})); sahne.add(atm);
  // arka plan: bordodan geceye, belli belirsiz eşmerkezli kazıma
  const ark = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({depthWrite: false, depthTest: false, blending: THREE.NoBlending, uniforms: {uCoz: ortak.uCoz, uD: ortak.uD, uT: ortak.uT, r1: {value: renk('#2a0d22')}, r2: {value: renk('#07060f')}, r3: {value: renk('#0d1730')}}, vertexShader: 'void main(){gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: 'precision highp float;uniform vec2 uCoz;uniform float uD,uT;uniform vec3 r1,r2,r3;void main(){vec2 p=(gl_FragCoord.xy-.5*uCoz)/uCoz.y;float d=length(p),t=atan(p.y,p.x);vec3 c=mix(r1,r2,smoothstep(.15,.95,d));c=mix(c,r3,smoothstep(.2,1.1,length(p-vec2(-.7,-.5)))*0.+.35*smoothstep(.9,.0,length(p-vec2(.75,.42))));float s=d+.010*sin(t*12.+uT*.05)+.006*sin(t*29.-uT*.04);float w=fwidth(s)*uD;float l=1.-smoothstep(.4,1.2,abs(fract(s*46.)-.5)/(fwidth(s)*46.));c+=vec3(.55,.22,.36)*l*.075*smoothstep(.38,.7,d);gl_FragColor=vec4(c,0.);}'})); ark.frustumCulled = false; ark.renderOrder = -10; sahne.add(ark);
  // yıldızlar
  { const n = 2600, p = new Float32Array(n * 3), h = new Float32Array(n); for (let i = 0; i < n; i++) { const z = Math.random() * 2 - 1, a = Math.random() * 6.283, q = Math.sqrt(1 - z * z); p.set([70 * q * Math.cos(a), 70 * z, 70 * q * Math.sin(a)], i * 3); h[i] = Math.random(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('h', new THREE.BufferAttribute(h, 1));
    var yildiz = new THREE.Points(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {uT: ortak.uT, uD: ortak.uD}, vertexShader: 'attribute float h;varying float vH;uniform float uT,uD;void main(){vH=(.35+.65*pow(h,6.))*(.75+.25*sin(uT*(.4+h*1.8)+h*90.));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=(1.1+2.4*pow(h,12.))*uD;}', fragmentShader: 'varying float vH;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.88,.92)*vH*smoothstep(.5,.1,d),vH*.15);}'})); sahne.add(yildiz); }
  // guilloché halkası: pasaporttaki desenle aynı kural
  const hal = {a: {value: .055}, b: {value: 24}, k: {value: .42}, f: {value: 0}, R: {value: 1.62}, o: {value: .5}, i1: {value: 1}};
  { const L = 18, N = 900, q = new Float32Array(L * N * 2 * 2); let j = 0; for (let i = 0; i < L; i++) for (let t = 0; t < N; t++) { q[j++] = t / N; q[j++] = i; q[j++] = (t + 1) / N; q[j++] = i; }
    const g = new THREE.BufferGeometry(); g.setAttribute('q', new THREE.BufferAttribute(q, 2)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(L * N * 2 * 3), 3));
    var halka = new THREE.LineSegments(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, uniforms: {uT: ortak.uT, ...hal, r1: {value: renk('#e58fb0')}, r2: {value: renk('#c9f7df')}},
      vertexShader: 'attribute vec2 q;varying float vA;varying float vI;uniform float uT,a,b,k,f,R,i1;void main(){float t=q.x*6.2831853*i1,i=q.y;vI=i/18.;float r=R*(1.+a*sin(b*t+k*i+uT*.25+f)*(.7+.3*cos(3.*t+i*.2))+i*.0022);vec3 p=vec3(r*cos(t),.012*sin(b*t*.5+i+uT*.3),r*sin(t));vec4 w=modelMatrix*vec4(p,1.);vA=.45+.55*smoothstep(-1.6,1.6,w.z);gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: 'varying float vA;varying float vI;uniform float o;uniform vec3 r1,r2;void main(){gl_FragColor=vec4(mix(r1,r2,vI*vI*.6),vA*o*.62);}'})); halka.frustumCulled = false; halka.rotation.set(.42, 0, .34); sahne.add(halka); }
  // şehir ışıkları
  const N = SEHIRLER.length, yp = SEHIRLER.map(s => yer(s.lon, s.lat)), dr = new Float32Array(N), gu = new Float32Array(N).fill(1), sc = new Float32Array(N);
  const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.BufferAttribute(new Float32Array(yp.flatMap(p => [p.x * 1.004, p.y * 1.004, p.z * 1.004])), 3)); for (const [k, v] of [['dr', dr], ['gu', gu], ['sc', sc]]) ng.setAttribute(k, new THREE.BufferAttribute(v, 1).setUsage(THREE.DynamicDrawUsage));
  const isikM = new THREE.ShaderMaterial({transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, uniforms: {uT: ortak.uT, uD: ortak.uD, uGor: {value: 1}},
    vertexShader: `attribute float dr,gu,sc;varying float vD,vG,vS,vA;uniform float uT,uD;void main(){vD=dr;vG=gu;vS=sc;vec4 w=modelMatrix*vec4(position,1.);vec3 n=normalize(mat3(modelMatrix)*position);vA=smoothstep(.02,.22,dot(n,normalize(cameraPosition-w.xyz)));vec4 v=viewMatrix*w;gl_Position=projectionMatrix*v;gl_PointSize=(dr<.5?7.:dr<1.5?17.:19.)*(1.+sc*.7)*uD*clamp(4.2/-v.z,.6,2.4);}`,
    fragmentShader: `varying float vD,vG,vS,vA;uniform float uT,uGor;void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p),w=fwidth(d);vec3 c;float a;
     float kor=exp(-d*d*26.),hal=exp(-d*d*5.);float ny=.5+.5*sin(uT*3.4);
     if(vD<.5){c=vec3(.95,.70,.80);a=exp(-d*d*9.)*.55;}
     else if(vD<1.5){c=vec3(1.,.86,.58);a=kor*(.45+.2*ny)+(1.-smoothstep(w*.5,w*1.6,abs(d-.66)))*.34;}
     else if(vD<3.5){c=mix(vec3(.93,.55,.70),vec3(.72,1.,.86),smoothstep(.25,.9,vG));a=(kor*1.1+hal*.16)*(.35+.65*vG);}
     else{c=vec3(1.,.50,.28);float q=fract(uT*.8);a=kor*1.2+hal*(.2+.25*ny)+(1.-smoothstep(w,w*2.4,abs(d-q)))*(1.-q)*.9;}
     a+=vS*(1.-smoothstep(w,w*2.,abs(d-.82)))*.3;a*=vA*uGor*(1.-smoothstep(.92,1.,d));gl_FragColor=vec4(c,clamp(a,0.,1.));}`});
  const isiklar = new THREE.Points(ng, isikM); isiklar.frustumCulled = false; isiklar.renderOrder = 5; kure.add(isiklar);
  // ışık sütunları
  const sut = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0016, .0042, 1, 8, 1, true).translate(0, .5, 0), isima({r: '#c9f7df', frag: 'a=pow(1.-vUv.y,1.6)*.85;'}), N); { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); yp.forEach((p, i) => { q.setFromUnitVectors(Y, p); m.compose(p, q, new THREE.Vector3(1, .0001, 1)); sut.setMatrixAt(i, m); }); } sut.frustumCulled = false; kure.add(sut);
  // rotalar
  const rota = new THREE.Group(); kure.add(rota);
  function yay(a, b, {r = '#c9f7df', kalin = .0015, yuk = .16, g = .6} = {}) {
    const w = a.angleTo(b), n = 72, c = []; for (let i = 0; i <= n; i++) { const f = i / n, p = a.clone().multiplyScalar(Math.sin((1 - f) * w) / Math.sin(w)).addScaledVector(b, Math.sin(f * w) / Math.sin(w)); c.push(p.normalize().multiplyScalar(1.003 + yuk * Math.min(1, w * 1.1) * Math.sin(Math.PI * f))); }
    const m = isima({r, g, uniforms: {uYol: {value: 0}, uCek: {value: 0}}, frag: 'float x=vUv.x;float git=step(x,uYol);float kuy=exp(-(uYol-x)*9.)*step(x,uYol);float cz=step(.45,fract(x*26.-uT*.35));a=git*(.16+.34*cz)+kuy*.9*step(uYol,.999);a+=git*exp(-pow((fract(x-uT*.11)-.5)*24.,2.))*.9;a*=step(uCek,x);'});
    return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 90, kalin, 6, false), m);
  }
  const bak = {lo: 24, la: 26}, hiz = {lo: 0, la: 0}; let tut = null, sec = -1, bos = 0, kilit = false, zoom = {v: 5.1};
  const guncelBakis = () => { kure.rotation.set(bak.la * D, 0, 0); kure.rotation.order = 'XYZ'; govde.parent.rotation.set(bak.la * D, (-90 - bak.lo) * D, 0, 'XYZ'); };
  const gv = new THREE.Vector3(), tersQ = new THREE.Quaternion();
  const api = {sahne, kamera, rig, kure, halka, hal, yuz, atm, SEHIR: SEHIRLER, zemin: 0x07050f, bak, zoom, yp, sut, isikM,
    gunesSabit: null, donus: true,
    durum(liste) { liste.forEach((x, i) => { dr[i] = DURUM[x.tur] ?? 0; gu[i] = x.guc ?? 1; }); ng.attributes.dr.needsUpdate = ng.attributes.gu.needsUpdate = true; const kz = liste.map((x, i) => x.tur === 'kriz' ? i : -1).filter(i => i >= 0).slice(0, 10); uk.forEach((v, j) => { const i = kz[j]; if (i == null) { gsap.to(v, {w: 0, duration: .8}); } else { v.x = yp[i].x; v.y = yp[i].y; v.z = yp[i].z; gsap.to(v, {w: 1, duration: 1.4}); } });
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); liste.forEach((x, i) => { q.setFromUnitVectors(Y, yp[i]); const b = x.tur === 'yanik' ? .05 + .10 * (x.guc ?? 1) : x.tur === 'bekler' ? .05 : x.tur === 'soluk' ? .035 : .0001; m.compose(yp[i], q, new THREE.Vector3(1, b, 1)); sut.setMatrixAt(i, m); }); sut.instanceMatrix.needsUpdate = true; },
    sec(i) { if (sec === i) return; if (sec >= 0) sc[sec] = 0; sec = i; const S = yuz.uniforms.uSec.value; if (i >= 0) { sc[i] = 1; S.x = yp[i].x; S.y = yp[i].y; S.z = yp[i].z; S.w = 1; } else S.w = 0; ng.attributes.sc.needsUpdate = true; },
    don(lo, la, sure = 1.6, ease = 'power3.inOut') { gsap.killTweensOf(bak); hiz.lo = hiz.la = 0; let h = ((lo - bak.lo + 540) % 360) - 180; return gsap.to(bak, {lo: bak.lo + h, la: Math.max(-70, Math.min(70, la)), duration: sure, ease}); },
    sehreDon(i, sure) { return api.don(SEHIRLER[i].lon, SEHIRLER[i].lat, sure); },
    yakin(z, sure = 1.6, ease = 'power3.inOut') { gsap.killTweensOf(zoom); return gsap.to(zoom, {v: z, duration: sure, ease}); },
    kilitle(v) { kilit = v; },
    rotaCiz(ciftler, {anim = true, r = '#c9f7df'} = {}) { rota.children.slice().forEach(c => { c.geometry.dispose(); rota.remove(c); }); ciftler.forEach(([a, b], j) => { const m = yay(yp[a], yp[b], {r}); rota.add(m); if (anim) gsap.to(m.material.uniforms.uYol, {value: 1, duration: 1.6, delay: j * .16, ease: 'power2.inOut'}); else m.material.uniforms.uYol.value = 1; }); },
    izler: new Set(),
    /** Havadaki izleri çabucak toplar */
    izTopla(h = 5) { for (const t of api.izler) t.timeScale(h); },
    /** Kuyruklu yıldız a’dan b’ye gider; indikten kal saniye sonra izi geri sarılıp silinir */
    ucus(a, b, sure = 2.2, r = '#c9f7df', kal = 1.2, g = .6) { if (a === b) return gsap.timeline(); const m = yay(yp[a], yp[b], {r, g, kalin: .0036, yuk: .3}), u = m.material.uniforms; rota.add(m); const z = gsap.timeline({onComplete() { rota.remove(m); m.geometry.dispose(); api.izler.delete(z); }}); api.izler.add(z); return z.to(u.uYol, {value: 1, duration: sure, ease: 'power2.inOut'}).to(u.uCek, {value: 1, duration: .9, ease: 'power2.in'}, '+=' + kal); },
    /** ekrandaki noktaya en yakın görünen şehir */
    vur(x, y, esik = 26) { let en = -1, eu = esik; const v = gv; yp.forEach((p, i) => { v.copy(p).applyMatrix4(kure.matrixWorld); const n = v.clone().normalize(); if (n.dot(kamera.position.clone().sub(v).normalize()) < .08) return; v.project(kamera); const X = (v.x * .5 + .5) * innerWidth, Y = (.5 - v.y * .5) * innerHeight, u = Math.hypot(X - x, Y - y) - (dr[i] > .5 ? 6 : 0); if (u < eu) { eu = u; en = i; } }); return en; },
    ekran(i) { const v = yp[i].clone().applyMatrix4(kure.matrixWorld).project(kamera); return [v.x * .5 + .5, .5 - v.y * .5]; },
    onde: v => { const n = gv.copy(v).normalize(), c = kamera.position.clone().sub(v).normalize(); return Math.max(0, Math.min(1, (n.dot(c) - .05) / .15)); },
    basla(e) { if (kilit) return; tut = {x: e.clientX, y: e.clientY, lo: bak.lo, la: bak.la, t: performance.now(), yol: 0}; hiz.lo = hiz.la = 0; gsap.killTweensOf(bak); bos = 0; },
    surukle(e) { if (!tut) return; const k = 57.3 * (zoom.v - 1) / innerHeight * .56, dx = e.clientX - tut.x, dy = e.clientY - tut.y; tut.yol += Math.abs(dx - (tut.dx || 0)) + Math.abs(dy - (tut.dy || 0)); const n = performance.now(), dt = Math.max(1, n - tut.t); const lo = tut.lo - dx * k, la = Math.max(-75, Math.min(75, tut.la + dy * k)); hiz.lo = .7 * hiz.lo + .3 * (lo - bak.lo) / dt * 1000; hiz.la = .7 * hiz.la + .3 * (la - bak.la) / dt * 1000; bak.lo = lo; bak.la = la; tut.t = n; tut.dx = dx; tut.dy = dy; },
    birak() { const y = tut ? tut.yol : 0; tut = null; return y; },
    teker(dy) { if (kilit) return; gsap.killTweensOf(zoom); zoom.v = Math.max(2.1, Math.min(6.4, zoom.v * Math.exp(dy * .0012))); bos = 0; },
    guncel(dt) {
      if (!tut) { bak.lo += hiz.lo * dt; { const us = api.kutup ? 90 : 75; bak.la = Math.max(-us, Math.min(us, bak.la + hiz.la * dt)); } const f = Math.exp(-dt * 2.6); hiz.lo *= f; hiz.la *= f; bos += dt; if (api.donus && !kilit && bos > 5 && !gsap.isTweening(bak)) bak.lo += dt * Math.min(1, (bos - 5) / 4) * 1.5; }
      rig.p.set(0, 0, zoom.v); kure.rotation.set(bak.la * D, (-90 - bak.lo) * D, 0, 'XYZ'); kure.updateMatrixWorld();
      const [lo, la] = api.gunesSabit || gunesYeri(); yuz.uniforms.uGunes.value.copy(yer(lo, la)); atm.material.uniforms.uG.value.copy(yer(lo, la)).applyQuaternion(kure.quaternion);
      yildiz.rotation.y = (-bak.lo * D) * .25; yildiz.rotation.x = bak.la * D * .15; halka.rotation.y += dt * .012; }};
  api.api = api; // film oynatıcısı bütün sahnelere aynı yoldan ulaşır
  return api;
}
