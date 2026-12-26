// Zaman kapsülü: mektup üçe katlanır, zarfa girer, mum damlar, mühür basılır. Kasım 2027’ye kadar açılmaz.
import {useEffect, useRef} from 'react';
import {motion, gsap, giyos} from './parca.jsx';
import {svgUrl} from './belge.jsx';
import {motor, sars} from './yonetmen.js';
import {ses} from '../ses.js';
import {kalanGun} from '../radar.js';

const MUM = 'M60 6C74 2 84 10 95 13C108 17 113 29 114 42C115 53 119 62 113 74C108 85 104 97 92 104C81 111 70 113 58 114C45 115 33 110 23 101C13 92 7 80 6 66C5 52 3 41 11 29C18 17 28 14 39 10C46 7 52 8 60 6Z';
/** Mum mühür. basili: üstünde amblem kabartması */
export const Mum = ({w = 92, basili = true, r = '#8d1433', kok}) => <svg ref={kok} width={w} height={w} viewBox="0 0 120 120" aria-hidden="true" style={{overflow: 'visible', filter: 'drop-shadow(0 3px 4px rgba(40,0,10,.5))'}}><defs><radialGradient id="mumg" cx=".34" cy=".28" r=".95"><stop offset="0" stopColor="#d2496a" /><stop offset=".42" stopColor={r} /><stop offset="1" stopColor="#4d0519" /></radialGradient></defs><path d={MUM} fill="url(#mumg)" /><g className="mbs" style={{opacity: basili ? 1 : 0}}><circle cx="60" cy="60" r="39" fill="#7a0e2a" stroke="#4d0519" strokeWidth="2" /><circle cx="60" cy="60" r="39" fill="none" stroke="#e27a92" strokeWidth="1" strokeDasharray="70 200" transform="rotate(170 60 60)" />{Array.from({length: 7}, (_, i) => { const a = i / 7 * Math.PI * 2 - Math.PI / 2; return <circle key={i} cx={60 + 31 * Math.cos(a)} cy={60 + 31 * Math.sin(a)} r="2.7" fill="#4d0519" stroke="#d2607c" strokeWidth=".7" />; })}<text x="60.9" y="77.6" textAnchor="middle" style={{font: '700 49px var(--bas)', fontVariantNumeric: 'lining-nums'}} fill="#e58aa0">7</text><text x="60" y="76.4" textAnchor="middle" style={{font: '700 49px var(--bas)', fontVariantNumeric: 'lining-nums'}} fill="#4d0519">7</text></g><path d="M22 34C30 20 46 13 60 14" fill="none" stroke="#ffc3d0" strokeOpacity=".65" strokeWidth="3.4" strokeLinecap="round" /></svg>;
const HAVA = svgUrl(Array.from({length: 26}, (_, i) => `<path d='M${i * 28} 0l12 0l-9 9l-12 0z' fill='${i % 2 ? '#8d1433' : '#2b4a73'}'/>`).join(''), 728, 9);
/** Kapalı zarf, arka yüz */
export function Zarf({w = 330, muhur = true, stil, children}) { const h = w * .64; return <div className="zrf" style={{width: w, height: h, ...stil}}><svg viewBox="0 0 330 211" width={w} height={h} aria-hidden="true"><rect x="1" y="1" width="328" height="209" fill="#efe0c4" stroke="#b59a74" /><path d="M1 210L132 104Q165 82 198 104L329 210Z" fill="#f3e6cd" stroke="#c0a680" /><path d="M1 1L133 113Q165 138 197 113L329 1Z" fill="#f7ecd8" stroke="#b59a74" /></svg>{muhur && <div className="zmu"><Mum w={w * .24} /></div>}{children}</div>; }

/** Törenin tamamı. bitti() zarf yerine uçunca çağrılır. hedef: ekran noktası */
export function ZarfRitueli({metin, ad, bitti, hedef}) {
  const k = useRef(), son = useRef(bitti); son.current = bitti;
  useEffect(() => {
    const q = s => k.current.querySelectorAll(s), t = gsap.timeline({onComplete: () => son.current?.()}), bas = q('.zms')[0];
    gsap.set(q('.zp'), {y: innerHeight * .85}); gsap.set(q('.kpk2'), {rotateX: 180, transformPerspective: 900}); gsap.set(q('.zdm'), {scale: 0}); gsap.set(bas, {y: -innerHeight * .8, opacity: 1});
    t.fromTo(q('.mkt'), {y: innerHeight * .7, rotate: 5}, {y: -30, rotate: 0, duration: .8, ease: 'power3.out', onStart: () => ses.kagit()})
      .to({}, {duration: 1.5})
      .to(q('.kt.c'), {rotateX: 176, duration: .7, ease: 'power2.inOut', onStart: () => ses.kagit()}).to(q('.kt.a'), {rotateX: -172, duration: .7, ease: 'power2.inOut', onStart: () => ses.kagit()}, '-=.2')
      .to(q('.zp'), {y: 0, duration: .85, ease: 'power3.out'}, '-=.35').to(q('.mkt'), {y: -262, duration: .7, ease: 'power2.inOut'}, '<')
      .to(q('.mkt'), {y: 38, duration: .8, ease: 'power2.inOut', onStart: () => ses.kagit()}, '+=.1')
      .set(q('.mkt'), {opacity: 0}).to(q('.kpk2'), {rotateX: 0, duration: .75, ease: 'power2.inOut', onStart: () => ses.kagit()}).set(q('.kpk2'), {zIndex: 5}, '-=.4')
      .fromTo(q('.zdm'), {scale: 0, y: -60}, {scale: .5, y: 0, duration: .26, ease: 'power2.in'}).to(q('.zdm'), {scale: 1.04, duration: .9, ease: 'elastic.out(1,.55)'})
      .to(bas, {y: -26, duration: .55, ease: 'power3.in'}, '-=.35').add(() => { ses.damga(); sars(.9, .45); gsap.set(q('.zdm .mbs'), {opacity: 1}); gsap.fromTo(q('.zrA'), {scale: .985}, {scale: 1, duration: .5, ease: 'elastic.out(1.2,.4)'}); }).to({}, {duration: .32}).to(bas, {y: -innerHeight * .8, duration: .55, ease: 'power2.in'})
      .to({}, {duration: .55}).to(q('.zrA'), {x: hedef ? hedef[0] - innerWidth / 2 : 0, y: hedef ? hedef[1] - innerHeight / 2 : -innerHeight, scale: hedef ? .8 : .5, rotate: hedef ? -2 : 8, opacity: hedef ? 1 : 0, duration: .7, ease: 'power2.inOut', onStart: () => ses.ucus(.7)}).to(k.current, {opacity: 0, duration: .25});
    const g = e => { if (e.key === 'Enter' || e.key === 'Escape') { e.stopPropagation(); t.timeScale(5); } }; addEventListener('keydown', g, true); return () => { t.kill(); removeEventListener('keydown', g, true); };
  }, []);
  const ic = <div className="mic"><p>{metin}</p><b>{ad}</b></div>;
  return <div className="zrt" ref={k}><div className="zrA"><svg className="zar zp" viewBox="0 0 330 211"><rect x="1" y="1" width="328" height="209" fill="#e2cfab" stroke="#b59a74" /></svg>
      <div className="kpk2 zp"><svg viewBox="0 0 330 140"><path d="M1 1L133 113Q165 138 197 113L329 1Z" fill="#f7ecd8" stroke="#b59a74" /></svg></div>
      <div className="mkt"><div className="kt b"><div className="ky">{ic}</div></div><div className="kt c"><div className="ky">{ic}</div><i /></div><div className="kt a"><div className="ky">{ic}</div><i /></div></div>
      <svg className="zon zp" viewBox="0 0 330 211"><path d="M1 1L133 112Q165 137 197 112L329 1V210H1Z" fill="#efe0c4" stroke="#b59a74" /><path d="M1 210L132 104Q165 82 198 104L329 210Z" fill="#f3e6cd" stroke="#c0a680" /></svg>
      <div className="zdm"><Mum w={104} basili={false} /></div>
      <svg className="zms" viewBox="0 0 120 260" aria-hidden="true"><defs><linearGradient id="prn" x1="0" x2="1"><stop offset="0" stopColor="#6d4312" /><stop offset=".3" stopColor="#f3d489" /><stop offset=".55" stopColor="#b17a2a" /><stop offset="1" stopColor="#553209" /></linearGradient><linearGradient id="ahs" x1="0" x2="1"><stop offset="0" stopColor="#2a0b0f" /><stop offset=".35" stopColor="#8a3a34" /><stop offset="1" stopColor="#210608" /></linearGradient></defs><path d="M22 226h76v24q-38 12-76 0z" fill="url(#prn)" /><path d="M36 226Q60 178 84 226Z" fill="url(#prn)" /><rect x="50" y="172" width="20" height="26" fill="url(#prn)" /><path d="M46 172C30 130 34 40 60 8C86 40 90 130 74 172Z" fill="url(#ahs)" /></svg></div></div>;
}
export const kapsulAcilir = k => k && kalanGun() <= 0;
export {HAVA};
