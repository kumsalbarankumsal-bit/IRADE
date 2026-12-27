// Kapanış: beş kasa da açılınca salona dönülür. Çalınanlar dünyaya iner, altı delege yedinci koltuğa bakar.
import {useCallback, useEffect, useMemo, useState} from 'react';
import {motion, gsap, Ana, Alty} from './parca.jsx';
import {Film} from './vaka.jsx';
import {motor, sahneye, git} from './yonetmen.js';
import {KOLTUK} from '../veri/koltuklar.js';
import {SEZON} from '../veri/sezon.js';
import {depo, bugun, hemenKaydet} from '../depo.js';
import {kalanGun} from '../radar.js';
import {ses, muzik} from '../ses.js';

const SAYI = {8: 'Sekiz', 9: 'Dokuz', 11: 'On bir', 12: 'On iki'}, NE = ['eksi', 'parantez', 'derece halkası', 'payda', 'küçük işaret'];
const HEPSI = SEZON.reduce((a, z) => a + z.kodlar.length, 0);
const Kim = ({i}) => <div className="isb"><motion.b initial={{opacity: 0, x: -34, clipPath: 'inset(0 100% 0 0)'}} animate={{opacity: 1, x: 0, clipPath: 'inset(0 0% 0 0)'}} transition={{duration: .5, ease: [.2, .8, .2, 1]}}>{KOLTUK[i].ad}</motion.b><motion.span initial={{opacity: 0}} animate={{opacity: 1, transition: {delay: .28}}}>{i < 5 ? `${SAYI[SEZON[i].kodlar.length]} ${NE[i]} yerinde` : `Vizeleri saydı: ${HEPSI}`}</motion.span></div>;
const FILM = (ad, kapsul) => [
  {f: a => { a.D.kapi = 0; a.D.isik7 = 0; a.D.don = 0; a.D.donus = 0; a.mektup(false); a.ad(ad); a.bak('disari', .01); motor.karart(1, .01); motor.karart(0, 2.2); setTimeout(() => a.bak('esik', 5.5, 'power1.inOut'), 60); muzik.basla(4, 0); }, s: 'Beş kasa açıldı. Kapının arkasındaki masa aynı masa.', sure: 4.8},
  {f: a => { a.kapi(1, 2.6); a.bak('dunya', 4.2); ses.gurle(2); muzik.katman(1); setTimeout(() => { a.donus(8.4); ses.ucus(3); }, 1700); for (let i = 0; i < 9; i++) setTimeout(() => ses.tik(.7 + i * .08), 4200 + i * 520); }, s: 'Çalınanlar eve dönüyor: eksiler, parantezler, halkalar, paydalar, küçücük işaretler.', sure: 10.4},
  ...[0, 1, 2, 3, 4, 5].map(i => ({f: a => { a.D.donus = 1; a.yuz(i, i ? .95 : 1.5, 'power3.inOut'); ses.kagit(); if (i === 1) muzik.katman(2); if (i === 4) muzik.katman(3); if (i === 5) ses.zil(); }, s: ' ', ust: <Kim i={i} />, sure: i === 5 ? 2.6 : i ? 2 : 2.6})),
  {f: a => { a.isik7(1, 1.4); a.D.don = 0; a.otur(6.4); ses.disli(); muzik.katman(4); }, s: 'İsimlikte adın ilk geceden beri yazılı. Koltuk ilk kez dolu.', sure: 7.2},
  {f: a => { a.isik7(1, .3); a.bak('yedinci', .6); gsap.to(a.D, {don: 1, duration: 1.6, delay: .5, ease: 'power2.inOut'}); setTimeout(() => ses.kagit(), 700); muzik.katman(5); }, s: 'Altısı da sana bakıyor. Söz sende.', sure: 5},
  {f: a => { a.D.don = 1; a.mektup(true); a.bak('zarf', 3.2); setTimeout(() => ses.damga(), 1500); }, s: kapsul ? 'Kendine yazdığın mektup önünde, mührü yerinde. Kasım 2027’yi bekliyor.' : 'Önünde kapalı bir zarf var. İçinde yalnız bir tarih yazıyor: Kasım 2027.', sure: 6.4},
];
export function KapanisEkran() {
  const [as, setAs] = useState('hazirlik'), son = as === 'son', d = depo.al(), ad = (d.kur?.ad || '').trim(), F = useMemo(() => FILM(ad, !!d.kapsul), []), gun = Math.max(0, kalanGun());
  useEffect(() => { sahneye('salon', {murekkep: '#ffd9a8', nokta: [.5, .5]}); const A = motor.al('salon'); A.rig.kes({x: 0, y: 0, z: 1}); motor.karart(1, .01); setAs('film'); return () => { muzik.dur(); motor.karart(0, .8); const a = A.api; gsap.killTweensOf(a.D); a.D.donus = 0; a.mektup(false); }; }, []);
  useEffect(() => { const g = e => { if (e.key === 'Escape') { if (son) git('kure'); else bitti(); } }; addEventListener('keydown', g); return () => removeEventListener('keydown', g); }, [son]);
  const bitti = useCallback(() => { const a = motor.al('salon').api; a.D.donus = 1; a.isik7(1, .3); a.D.don = 1; a.mektup(true); a.bak('zarf', 1); if (!depo.al().kapanis) { depo.yaz({kapanis: bugun()}); hemenKaydet(); } ses.zafer(); setAs('son'); }, []);
  return <motion.div exit={{opacity: 0, transition: {duration: .5}}}>{as === 'film' && <Film kare={F} bitti={bitti} />}
    {son && <><i className="agk yks" /><div className="alty yks"><Alty s={gun ? `Sınava ${gun} gün var. Masa her gece açık.` : 'Sınav günü geldi. Masa seninle.'} /></div>
      <motion.div className="akd alt2" initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0, transition: {delay: 1.2}}}><Ana onClick={() => { ses.damga(); git({ad: 'seans', dk: 50}); }}>Masaya otur</Ana><button className="bag2" onClick={() => git('kure')}>Haritaya dön <kbd>Esc</kbd></button></motion.div></>}</motion.div>;
}
