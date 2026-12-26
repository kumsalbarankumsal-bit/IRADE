// Sayfa çevirme motoru: her yaprak yedi şeride bölünür, şeritler birbirine menteşeli döner; kâğıt kıvrılarak çevrilir.
import {Fragment, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {motion, gsap} from './parca.jsx';
import {motor} from './yonetmen.js';
import {ses} from '../ses.js';

const N = 7, D = 180 / Math.PI;
/** Boş ara yaprak: hızlı atlarken içerik çizilmez */
const Bos = () => <div className="syf bosY"><svg viewBox="0 0 100 140" preserveAspectRatio="none">{Array.from({length: 22}, (_, i) => <path key={i} d={`M12 ${14 + i * 5.4}H${88 - (i * 37 % 26)}`} stroke="currentColor" strokeWidth=".5" opacity=".28" />)}</svg></div>;
function Yaprak({on, arka, w, h, kay, sert}) {
  const sw = w / N, S = useRef([]), G = useRef([]), K = useRef();
  useLayoutEffect(() => { kay.current = t => { if (!S.current[0]) return; const B = sert ? 0 : 66 * Math.sin(Math.PI * t), d = B / (N - 1), fi = -180 * t - (sert ? 0 : 14 * Math.sin(Math.PI * t)); let a = 0; for (let k = 0; k < N; k++) { const r = k ? d : fi; a += r; S.current[k].style.transform = `rotateY(${r.toFixed(3)}deg)`; const s = Math.abs(Math.sin(a / D)); G.current[k * 2].style.opacity = (.44 * s).toFixed(3); G.current[k * 2 + 1].style.opacity = (.30 * s).toFixed(3); } }; kay.kok = K.current; }, []);
  let ic = null; for (let k = N - 1; k >= 0; k--) { const x = ic, q = k; ic = <div className="ys" ref={e => { S.current[q] = e; }} style={{left: q ? sw : 0, width: sw, height: h}}><div className="yf"><div style={{position: 'absolute', left: -q * sw, top: 0, width: w, height: h}}>{on}</div><i ref={e => { G.current[q * 2] = e; }} /></div><div className="yf a"><div style={{position: 'absolute', left: -(N - 1 - q) * sw, top: 0, width: w, height: h}}>{arka}</div><i ref={e => { G.current[q * 2 + 1] = e; }} /></div>{x}</div>; }
  return <div className="yk" ref={K}>{ic}</div>;
}
/** sayfa[0] ön kapak, sayfa[1] kapak içi … son sayfa arka kapak. s: çevrilmiş yaprak sayısı */
export function Kitap({w, h, sayfa, s, sinif = '', kalin = 18, egim = 13, x = 0, y = 0, olcek = 1, dokun}) {
  const [cur, setCur] = useState(s), [fl, setFl] = useState(null), poz = useRef(s), tw = useRef(null), R = useRef([]), kutu = useRef(), gl = useRef(), gr = useRef(), n = sayfa.length / 2;
  const P = i => sayfa[i] || null;
  useEffect(() => { if (s === poz.current) return; tw.current?.progress(1); const a = poz.current, b = s, y1 = b > a, k = Math.min(5, Math.abs(b - a)); poz.current = b;
    const Y = Array.from({length: k}, (_, j) => y1 ? {on: j === 0 ? P(2 * a) : <Bos />, arka: j === k - 1 ? P(2 * b - 1) : <Bos />, sert: (j === 0 && a === 0) || (j === k - 1 && b === n)} : {arka: j === 0 ? P(2 * a - 1) : <Bos />, on: j === k - 1 ? P(2 * b) : <Bos />, sert: (j === 0 && a === n) || (j === k - 1 && b === 0)});
    R.current = Y.map(() => ({current: null})); setFl({a, b, y1, Y, z: Math.random()}); }, [s]);
  useLayoutEffect(() => { if (!fl) return; const k = fl.Y.length, t = gsap.timeline({onComplete: () => { tw.current = null; setCur(fl.b); setFl(null); }}); const yaz = (j, v) => { const r = R.current[j]; r.current?.(v); const zs = (k - j) * .7 + .4, zl = (j + 1) * .7 + .4, z = fl.y1 ? zs + (zl - zs) * v : (j + 1) * .7 + .4 + ((k - j) * .7 - (j + 1) * .7) * v; if (r.kok) r.kok.style.transform = `translateZ(${z.toFixed(2)}px)`; if (j === 0 || j === k - 1) { if (gr.current) gr.current.style.opacity = (.5 * (1 - v)).toFixed(3); if (gl.current) gl.current.style.opacity = (.5 * v * (v > .5 ? 1 : .2)).toFixed(3); } };
    fl.Y.forEach((_, j) => { const o = {v: fl.y1 ? 0 : 1}; yaz(j, o.v); t.to(o, {v: fl.y1 ? 1 : 0, duration: k > 1 ? .78 : .98, ease: 'power2.inOut', onUpdate: () => yaz(j, o.v), onStart: () => ses.kagit()}, j * .085); }); tw.current = t; return () => {}; }, [fl]);
  useEffect(() => () => { tw.current?.kill(); }, []);
  useEffect(() => () => tw.current?.kill(), []);
  // kitap fareyi izler
  useEffect(() => { const f = () => { const i = motor?.isaretY; if (kutu.current && i) kutu.current.style.transform = `rotateX(${(egim - i.y * 3.2).toFixed(2)}deg) rotateY(${(i.x * 3.6).toFixed(2)}deg)`; if (kutu.current && i) kutu.current.style.setProperty('--hx', i.x.toFixed(3)); }; motor?.dinle.add(f); return () => motor?.dinle.delete(f); }, [egim]);
  const sol = fl ? (fl.y1 ? 2 * fl.a - 1 : 2 * fl.b - 1) : 2 * cur - 1, sag = fl ? (fl.y1 ? 2 * fl.b : 2 * fl.a) : 2 * cur, son = fl ? fl.b : cur, kx = son === 0 ? -w / 2 : son === n ? w / 2 : 0, ol = kalin * son / n, or = kalin * (1 - son / n), ac = son > 0 && son < n;
  return <motion.div className={'kitapK ' + sinif} style={{'--kw': w + 'px', '--kh': h + 'px'}} initial={{y: innerHeight * .75, rotate: -9, scale: .8 * olcek, x: x + kx}} animate={{y, rotate: ac ? 0 : -3, scale: olcek, x: x + kx}} exit={{y: innerHeight * .8, rotate: 7, transition: {duration: .5, ease: [.6, 0, .8, .4]}}} transition={{type: 'spring', stiffness: 74, damping: 16.5}}>
    <div className="kitap" ref={kutu}><i className="kgol" style={{opacity: ac ? 1 : .8, left: son === 0 ? 0 : -w, width: ac ? w * 2 : w}} />
      {sol >= 0 && <><i className="ken sl" style={{width: ol, left: -w - ol}} /><div className="syS" style={{left: -w}} key={'l' + sol} onClick={() => dokun?.(-1)}>{P(sol)}<i className="glg" ref={gl} style={{background: 'linear-gradient(270deg,rgba(30,6,14,.6),transparent 70%)'}} /></div></>}
      {sag < sayfa.length && <><i className="ken sr" style={{width: or, left: w}} /><div className="syS" style={{left: 0}} key={'r' + sag} onClick={() => dokun?.(1)}>{P(sag)}<i className="glg" ref={gr} style={{background: 'linear-gradient(90deg,rgba(30,6,14,.6),transparent 70%)'}} /></div></>}
      {fl && <Fragment key={fl.z}>{fl.Y.map((q, j) => <Yaprak key={j} {...q} w={w} h={h} kay={R.current[j]} />)}</Fragment>}</div></motion.div>;
}
