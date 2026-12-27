// Haritanın ilk açılışı: beş koltuk sırayla kendi şehirlerini yakar, sonra harita sana kalır.
import {useEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence} from './parca.jsx';
import {Film} from './vaka.jsx';
import {motor, sahneye, kaydir} from './yonetmen.js';
import {SEHIR, SEHIRLER} from '../veri/sehirler.js';
import {KOLTUK} from '../veri/koltuklar.js';
import {SEZON} from '../veri/sezon.js';
import {depo, bugun, hemenKaydet, kasaAl} from '../depo.js';
import {ses, muzik} from '../ses.js';
import {etiketDuzeni} from './etiket.js';

const SAYI = {8: 'Sekiz', 9: 'Dokuz', 11: 'On bir', 12: 'On iki'}, EKSIK = ['eksi kayıp', 'parantez açık', 'derece halkası sökülmüş', 'payda silinmiş', 'küçük bir işaret eksik'], D = Math.PI / 180;
/** Bir koltuğun şehirlerinin ortası, kasanın şehrine biraz yakın: [boylam, enlem] */
const orta = j => { const v = [0, 0, 0], z = SEZON[j]; for (const s of SEHIRLER) if (s.alan === j) { const w = s.kod === z.kasa ? 2 : 1, c = Math.cos(s.lat * D) * w; v[0] += c * Math.cos(s.lon * D); v[1] += Math.sin(s.lat * D) * w; v[2] += c * Math.sin(s.lon * D); } return [Math.atan2(v[2], v[0]) / D, Math.asin(v[1] / Math.hypot(...v)) / D]; };
const biten = (d, j) => SEZON[j].kodlar.filter(k => d.vaka[k]?.bitti).length;

/** Koltuğun adı ve çalınan işareti. İşaret belirir, sonra kapılıp götürülür; yeri boş kalır */
function Tanis({j, d}) {
  const K = KOLTUK[j], Z = SEZON[j], n = Z.kodlar.length, b = biten(d, j), evde = kasaAl(d, j).acildi || b === n;
  return <div className="isb tan" style={{color: K.r}}>
    <div className="tanI" aria-hidden="true"><motion.i className="bos" initial={{opacity: 0}} animate={{opacity: evde ? 0 : .55, transition: {delay: evde ? 0 : 1.15, duration: .4}}}>{Z.yazi}</motion.i>
      <motion.i initial={{opacity: 0, scale: .4, rotate: -14}} animate={evde ? {opacity: 1, scale: 1, rotate: 0} : {opacity: [0, 1, 1, 0], scale: [.4, 1, 1.04, .5], rotate: [-14, 0, 2, 64], x: ['0vw', '0vw', '0vw', '38vw'], y: ['0vh', '0vh', '0vh', '-46vh']}} transition={evde ? {type: 'spring', stiffness: 210, damping: 15, delay: .1} : {duration: 1.95, times: [0, .16, .62, 1], ease: ['backOut', 'linear', 'easeIn']}}>{Z.yazi}</motion.i></div>
    <motion.b style={{color: K.r}} initial={{opacity: 0, x: -34, clipPath: 'inset(0 100% 0 0)'}} animate={{opacity: 1, x: 0, clipPath: 'inset(0 0% 0 0)'}} transition={{duration: .55, delay: .12, ease: [.2, .8, .2, 1]}}>{K.ad}</motion.b>
    <motion.span initial={{opacity: 0, y: 8}} animate={{opacity: 1, y: 0, transition: {delay: .42}}}>{K.dosya}. {b === n ? `${SAYI[n]} vizenin hepsi sende.` : b ? `${b} vize sende, ${n - b} şehir bekliyor.` : `${SAYI[n]} şehirde ${EKSIK[j]}.`}</motion.span></div>;
}

export function Tanitim({Etiket, durumlar, bitti}) {
  const d = useMemo(() => depo.al(), []), [ac, setAc] = useState(true), [j, setJ] = useState(-1), kim = useRef(-1);
  const F = useMemo(() => {
    const A = motor.al('kure'), eski = SEZON.some(z => biten(d, z.i) > 0), g = durumlar(d);
    const sira = q => { kim.current = q; setJ(q); }, sonra = (q, ms, f) => setTimeout(() => { if (kim.current === q && motor.sahne === A) f(); }, ms); // geçilen kareden kalan hareket sonrakine karışmaz
    const yak = q => A.durum(SEHIRLER.map((x, i) => x.alan === q ? (g[i].tur === 'yanik' ? g[i] : {tur: 'bekler'}) : x.alan < q ? (g[i].tur === 'kapali' ? {tur: 'soluk', guc: .5} : g[i]) : {tur: 'kapali'}));
    return [
      {s: eski ? 'Sen yokken dört koltuk daha doldu.' : 'Masada beş koltuk dolu. Her birinin şehirlerinden bir işaret çalınmış.', sure: eski ? 3.8 : 4.8, f() { sira(-1); yak(-1); A.don(38, 24, 5, 'power2.out'); A.yakin(3.9, 4.4, 'power2.out'); muzik.basla(4, 0); }},
      ...SEZON.map(z => ({s: ' ', ust: <Tanis j={z.i} d={d} />, sure: 3.5, f() {
        const [lo, la] = orta(z.i), k0 = SEHIR[z.kasa].i, L = z.kodlar.filter(k => k !== z.kasa); sira(z.i); yak(z.i); A.don(lo - 9, la * .86, 1.25); A.yakin(3.45, 1.25); A.rig.git({x: -.09}, 1.6); sonra(z.i, 1300, () => A.don(lo + 7, la * .78, 2.6, 'sine.inOut')); muzik.katman(z.i + 1); ses.ucus(1.7);
        L.forEach((k, q) => sonra(z.i, 380 + q * 115, () => { A.ucus(k0, SEHIR[k].i, 1.25, KOLTUK[z.i].r, .5, .4); ses.tik(.7 + q * .09); })); }})),
      {s: 'Elli bir şehir, beş koltuk. Hangisinden başlayacağın sana kalmış.', sure: 4.4, f() { sira(-2); A.durum(g); A.don(17, 40, 3.6, 'sine.inOut'); A.yakin(3.1, 3.6, 'sine.inOut'); A.rig.git({x: 0}, 3, 'sine.inOut'); ses.zil(); }}];
  }, []);
  const son = () => { kim.current = -9; motor.al('kure').rig.git({x: 0}, .75, 'power2.out'); motor.al('kure').izTopla(); if (!depo.al().tanitim) { depo.yaz({tanitim: bugun()}); hemenKaydet(); } setAc(false); };
  useEffect(() => {
    const A = motor.al('kure'); sahneye('kure', {sure: 1.5, nokta: [.5, .5], murekkep: '#ffd9e6'}); kaydir(false, .01); A.kilitle(true); A.donus = false; A.sec(-1); A.zoom.v = 5.4; A.bak.lo = 88; A.bak.la = 12;
    const z = setInterval(etiketDuzeni, 240), g = e => { if (e.key === 'Escape') son(); }; addEventListener('keydown', g);
    return () => { clearInterval(z); removeEventListener('keydown', g); A.donus = true; A.kilitle(false); };
  }, []);
  return <><AnimatePresence onExitComplete={bitti}>{ac && <Film key="tanitim" kare={F} bitti={son} />}</AnimatePresence>
    {ac && j >= 0 && <motion.div key={j} initial={{opacity: 0}} animate={{opacity: 1, transition: {delay: 1.15, duration: .5}}}>{SEZON[j].kodlar.map(k => <Etiket key={k} i={SEHIR[k].i} />)}</motion.div>}</>;
}
