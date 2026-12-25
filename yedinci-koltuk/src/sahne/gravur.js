// Gravür: her yüzeyi banknot kazıması gibi, kalınlığı ışığa göre değişen mürekkep çizgileriyle boyar.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;

export const renk = h => new THREE.Color(h);
/* Bütün sahnelerin paylaştığı değerler: motor her karede günceller */
export const ortak = {uT: {value: 0}, uPx: {value: 4.3}, uCoz: {value: new THREE.Vector2(1, 1)}, uD: {value: 1}};

export const GURULTU = /* glsl */`
float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float gur(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*gur(p);p=p*2.03+7.1;a*=.5;}return s;}
`;
/* cizgi(s, px, ton): s'nin eş değer eğrilerini, ekranda hep aynı sıklıkta (px) kalacak biçimde çizer.
   Yakınlaşınca araya yeni çizgiler doğar, uzaklaşınca erir. ton = kâğıdın ne kadarı mürekkep. */
export const CIZGI = /* glsl */`
float cizgi(float s,float px,float ton){
 float w=max(fwidth(s),1e-7),l=log2(w*px),n=floor(l),o=1.-smoothstep(.15,.95,l-n),p=exp2(n),per=p/w;
 float u=s/p,i=floor(u+.5),d=abs(u-i)*per,tek=mod(i,2.);
 float h=clamp(ton,0.,1.)*per/(1.+o)*mix(1.,o,tek);
 float k=min(h*2.,1.); h=max(h,.5);
 return clamp(h-d+.5,0.,1.)*k;}
`;
const VERT = /* glsl */`
#include <common>
varying vec3 vP;varying vec3 vN;varying vec3 vO;varying vec3 vV;varying float vI;
attribute float aIsik;
uniform float uT;
#ifdef BOZ
BOZ
#endif
void main(){
 vec3 p=position,n=normal;vI=0.;
 #ifdef USE_INSTANCING
  mat4 m=modelMatrix*instanceMatrix;
  #ifdef ISIKLI
   vI=aIsik;
  #endif
 #else
  mat4 m=modelMatrix;
 #endif
 #ifdef BOZ
  boz(p,n);
 #endif
 vO=p;vec4 w=m*vec4(p,1.);vP=w.xyz;vN=normalize(mat3(m)*n);vec4 v=viewMatrix*w;vV=v.xyz;gl_Position=projectionMatrix*v;}
`;
const FRAG = /* glsl */`
precision highp float;
varying vec3 vP;varying vec3 vN;varying vec3 vO;varying vec3 vV;varying float vI;
uniform vec3 uM,uM2,uZ,uV,uSis,uLr;uniform vec3 uG;uniform vec3 uYon;uniform vec4 uL[4];uniform float uAo;
uniform float uT,uPx,uD,uTers,uIsik,uSisY,uSisU,uBas,uDuz,uPar,uTon,uCapraz,uTitre,uVurgu,uSaydam;
${GURULTU}${CIZGI}
#ifdef EK
EK
#endif
void main(){
 vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
 vec3 v=normalize(cameraPosition-vP);
 vec3 g=normalize(uG);float nl=dot(n,g);
 float dif=max(nl*.72+.28,0.);dif=pow(dif,1.7);
 float hav=.5+.5*n.y,sp=pow(max(dot(reflect(-g,n),v),0.),24.)*uPar,fr=pow(1.-max(dot(n,v),0.),3.);
 float lam=0.;for(int i=0;i<4;i++){if(uL[i].w<=0.)continue;vec3 lv=uL[i].xyz-vP;float ld=length(lv);lam+=uL[i].w*max(dot(n,lv/ld)*.8+.2,0.)/(.08+ld*ld);}lam=min(lam,1.4);
 float isik=dif*.92+hav*.06+sp+fr*.34*uPar;isik*=uTon;
 float glow=uIsik+vI;vec3 murekkep=mix(uM2,uM,smoothstep(.10,.55,isik)),zemin=uZ;
 murekkep=mix(murekkep,uLr,clamp(lam*1.1,0.,1.));isik+=lam*.62;
 if(uAo>0.)isik*=mix(.38,1.,smoothstep(0.,uAo,vP.y));
 #ifdef EK
  ek(n,isik,glow,murekkep,zemin);
 #endif
 isik=clamp(isik+glow*.55,0.,1.);
 float sis=1.-exp(-max(length(vV)-uSisY,0.)*uSisU);
 float ton=mix(isik,1.-isik,uTers);ton=clamp(ton*.92+.03,.0,.97)*mix(1.,.45,sis);
 float bas=smoothstep(0.,.35,uBas*1.35-(.5+.5*sin(vP.x*.35+vP.z*.27))*.6-.0);ton*=bas;
 #ifdef YEREL
 vec3 kp=vO;
 #else
 vec3 kp=vP;
 #endif
 vec3 tit=kp+uTitre*(vec3(gur(kp*1.7),gur(kp*1.7+9.),gur(kp*1.7+21.))-.5);
 float s;
 #ifdef YUZ
  vec3 a=abs(n);s=a.y>.62?dot(tit,vec3(.62,.05,.55)):dot(tit,vec3(.06,1.,.09));
 #else
  s=dot(tit,uYon);
 #endif
 float px=uPx*uD;
 float c=cizgi(s,px,ton);
 if(uCapraz>.001){float t2=clamp((ton-.52)*1.9,0.,.8)*uCapraz;
  #ifdef YUZ
   float s2=a.y>.62?dot(tit,vec3(-.55,.05,.62)):dot(tit,vec3(.68,.4,.61));
  #else
   float s2=dot(tit,normalize(uYon.yzx+uYon.zxy*.4));
  #endif
  c=max(c,cizgi(s2,px*1.35,t2));}
 c=mix(c,ton,uDuz);
 vec3 col=mix(zemin,murekkep,c);
 col=mix(col,uV,clamp(uVurgu*c,0.,1.));
 col+=murekkep*glow*.35*(.4+.6*c);
 col=mix(col,uSis,sis);
 gl_FragColor=vec4(col,clamp((glow*(.25+.75*c)+smoothstep(.75,1.15,isik)*c*.10)*(1.-sis)*bas,0.,1.));
 #ifdef SAYDAM
  gl_FragColor.a*=1.;
 #endif
}
`;
/** Gravür malzemesi. m mürekkep, z zemin, v vurgu. yuz: düz yüzlü yapılar için yüz yönüne göre çizgi. */
export function gravur({m = '#e58fb0', z = '#1a0410', v = '#c9f7df', sis = '#1a0410', sisY = 40, sisU = .02, isik = 0, gunes = [.5, .8, .4], yon = [.12, 1, .08], yuz = false, ters = 0, ton = 1, par = .5, capraz = .8, titre = .04, duz = 0, px = null, boz = '', ek = '', uniforms = {}, cift = false, isikli = false, yerel = false, m2 = null, ao = 0, lamba = null, lr = null} = {}) {
  const defines = {}; if (yuz) defines.YUZ = 1; if (yerel) defines.YEREL = 1; if (isikli) defines.ISIKLI = 1;
  const vs = boz ? VERT.replace('#ifdef BOZ\nBOZ\n#endif', boz).replace('#ifdef BOZ\n  boz(p,n);\n #endif', 'boz(p,n);') : VERT.replace('#ifdef BOZ\nBOZ\n#endif', '').replace('#ifdef BOZ\n  boz(p,n);\n #endif', '');
  const fs = ek ? FRAG.replace('#ifdef EK\nEK\n#endif', ek).replace('#ifdef EK\n  ek(n,isik,glow,murekkep,zemin);\n #endif', 'ek(n,isik,glow,murekkep,zemin);') : FRAG.replace('#ifdef EK\nEK\n#endif', '').replace('#ifdef EK\n  ek(n,isik,glow,murekkep,zemin);\n #endif', '');
  const g = new THREE.Vector3(...gunes);
  return new THREE.ShaderMaterial({defines, vertexShader: vs, fragmentShader: fs, side: cift ? THREE.DoubleSide : THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, blending: THREE.NoBlending,
    uniforms: {uM: {value: renk(m)}, uZ: {value: renk(z)}, uV: {value: renk(v)}, uSis: {value: renk(sis)}, uG: {value: g}, uYon: {value: new THREE.Vector3(...yon).normalize()}, uM2: {value: renk(m2 || m).multiplyScalar(m2 ? 1 : .62)}, uL: lamba || {value: Array.from({length: 4}, () => new THREE.Vector4(0, 0, 0, 0))}, uLr: {value: renk(lr || v)}, uAo: {value: ao},
      uT: ortak.uT, uPx: px ? {value: px} : ortak.uPx, uD: ortak.uD, uTers: {value: ters}, uIsik: {value: isik}, uSisY: {value: sisY}, uSisU: {value: sisU}, uBas: {value: 1}, uDuz: {value: duz}, uPar: {value: par}, uTon: {value: ton}, uCapraz: {value: capraz}, uTitre: {value: titre}, uVurgu: {value: 0}, uSaydam: {value: 1}, ...uniforms}});
}
/** Kenar çizgileri: mimariye keskinlik verir */
export function kenar(geo, r = '#ffd9e6', aci = 28, a = .9) {
  return new THREE.LineSegments(new THREE.EdgesGeometry(geo, aci), new THREE.LineBasicMaterial({color: r, transparent: true, opacity: a}));
}
/** Işıyan (toplamalı) malzeme: huzme, ışık, iz */
export function isima({r = '#c9f7df', g = 1, vert = '', frag = '', uniforms = {}, cift = true, derinlik = true} = {}) {
  return new THREE.ShaderMaterial({transparent: true, depthWrite: false, depthTest: derinlik, side: cift ? THREE.DoubleSide : THREE.FrontSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    uniforms: {uR: {value: renk(r)}, uGuc: {value: g}, uT: ortak.uT, uD: ortak.uD, ...uniforms},
    vertexShader: `varying vec2 vUv;varying vec3 vO;varying vec3 vNN;varying vec3 vVV;uniform float uT;${vert.includes('void on') ? vert : ''}void main(){vUv=uv;vec3 p=position;vec3 n=normal;${vert.includes('void on') ? 'on(p,n);' : vert}vO=p;
#ifdef USE_INSTANCING
vec4 w=modelViewMatrix*instanceMatrix*vec4(p,1.);
#else
vec4 w=modelViewMatrix*vec4(p,1.);
#endif
vNN=normalize(normalMatrix*n);vVV=w.xyz;gl_Position=projectionMatrix*w;}`,
    fragmentShader: `precision highp float;varying vec2 vUv;varying vec3 vO;varying vec3 vNN;varying vec3 vVV;uniform vec3 uR;uniform float uGuc,uT,uD;${Object.entries(uniforms).map(([k, u]) => 'uniform ' + (typeof u.value === 'number' ? 'float' : u.value.isVector2 ? 'vec2' : u.value.isVector4 ? 'vec4' : u.value.isTexture ? 'sampler2D' : 'vec3') + ' ' + k + ';').join('')}${GURULTU}${CIZGI}void main(){vec3 c=uR;float a=1.;${frag}a*=uGuc;gl_FragColor=vec4(c,clamp(a,0.,1.));}`});
}
