// Kasa: beş parçalı bir Section B sorusu. Plan → film → soru → kapı → ganimet
import {useEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence, Evrak, Ana, Dg, Damga, Alty, useTus} from './parca.jsx';
import {Satir, useLambaTusu, KIS} from './satir.jsx';
import {Film} from './vaka.jsx';
import {motor, sahneye, git, kaydir, sars, bildir} from './yonetmen.js';
import {KASA} from '../veri/kasa.js';
import {SEZON} from '../veri/sezon.js';
import {SEHIR} from '../veri/sehirler.js';
import {depo, tohumAl, bugun, hemenKaydet, kasaAl, kasaYaz} from '../depo.js';
import {trSayi} from '../mat/ifade.js';
import {ses, muzik} from '../ses.js';

const kisa = k => SEHIR[k].ad.replace(/, .*/, '');
/** Hangi halkaların vizesi var? */
export const halkalar = (d, s = d.sezon || 0) => (KASA[s]?.vize || []).map(k => !!d.vaka[k]?.bitti);
const FILM = (K, tam) => [
  {f: a => a.bak('yan', 5), s: K.giris, sure: 2.6 + K.giris.length * .04},
  {f: a => a.bak('yakin', 4.5), s: tam ? 'Kapıda beş halka var. Her halka, bir hesabın cevabını bekliyor.' : 'Kapıda beş halka var. Bu gece yalnız ilk üçünü deneyeceksin.', sure: 4.8},
  {f: a => a.bak('genel', 3), s: 'Yanlış cevap alarmı çaldırmaz, halkayı zorlar. Acele etme, satır satır aç.', sure: 4.8, ses: 'disli'},
];
const KAPI = K => [[1400, 'Beş halka da yerine oturdu.'], [4300, K.kapi], [7900, 'Şimdi evlerine dönüyorlar.']];

export function SoygunEkran() {
  const d = depo.kullan(), A = motor.al('kasa').api, sz = useRef(depo.al().sezon || 0).current, K = KASA[sz], Z = SEZON[sz], KY = kasaAl(d, sz), VIZE = K.vize, viz = halkalar(d, sz), tam = useRef(viz.every(Boolean)).current, prova = viz[0] && viz[2], n = tam ? 5 : 3;
  const [as, setAs] = useState('plan'), [tohum, setTohum] = useState(0), [i, setI] = useState(0), [r, setR] = useState(null), [l, setL] = useState(0), [yazi, setYazi] = useState(null), cik = useRef(0), z = useRef([]);
  const sonra = (ms, f) => z.current.push(setTimeout(f, ms));
  const soru = useMemo(() => { if (!tohum) return null; const q = K.soru(tohum), p = q.parca.slice(0, n).map((x, i) => ({...x, konu: x.konu || VIZE[i]})); return {...q, parca: p, puanTop: p.reduce((a, x) => a + x.puan.length, 0)}; }, [tohum]);
  useEffect(() => { A.tur(sz); A.sifirla(); A.kilit = k => { ses.gurle(.9); ses.disli(); }; sahneye('kasa', {murekkep: '#ffd98a', nokta: [.9, .7]}); A.bak('genel', .01); kaydir(true, 1.2, 530); muzik.basla(2, 1); return () => { z.current.forEach(clearTimeout); muzik.dur(); A.kilit = null; kaydir(false, .8); hemenKaydet(); }; }, []);
  useEffect(() => { const g = e => { if (e.key !== 'Escape') return; if (as === 'soru' && performance.now() - cik.current > 3500) { cik.current = performance.now(); bildir('Çıkarsan halkalar başa döner. Çıkmak için Esc’e bir daha bas.'); } else git('kure'); }; addEventListener('keydown', g); return () => removeEventListener('keydown', g); }, [as]);
  useLambaTusu(setL);
  const basla = () => { kaydir(false, 1.2); setAs('film'); };
  const soruyaGec = () => { setTohum(tohumAl()); setI(0); A.bak('genel', 1.6); kaydir(true, 1.4, 760); setAs('soru'); muzik.katman(2); };
  const halka = (k, x) => { setI(k + 1); A.bak('yakin', 1.1); sonra(550, () => { A.katman(k); muzik.katman(Math.min(5, 2 + k)); }); if (k + 1 < n) sonra(2900, () => A.bak('genel', 1.6)); };
  const bitir = x => { setR(x); kasaYaz(sz, v => ({[tam ? 'acildi' : 'prova']: bugun(), en: tam ? Math.max(v.en || 0, x.al) : v.en, son: {al: x.al, top: x.top, sn: Math.round(x.sn), t: Date.now()}})); sonra(3100, () => { if (!tam) { ses.duduk(); sars(.6, .5); A.sifirla(); A.bak('yan', 1.6); kaydir(true, 1.4, 530); setAs('son'); return; } setAs('kapi'); kaydir(false, 1.8); sonra(900, () => { ses.gurle(2.2); ses.zafer(); A.ac(); muzik.katman(5); }); KAPI(K).forEach(([t, s]) => sonra(t, () => setYazi(s))); sonra(11800, () => { setYazi(null); kaydir(true, 1.8, 530); setAs('son'); }); }); };
  return <><div className="sahne3"><AnimatePresence mode="popLayout">
    {as === 'plan' && <Evrak key="plan" sinif="plan"><div className="bant"><span><b>Kasanın planı</b></span><span>Kesit A–A</span></div><h2>{tam ? 'Beş halka, tek kapı' : prova ? 'İlk üç halka hazır' : 'Kasa seni bekliyor'}</h2>
      <p>{tam ? 'Gerçek bir uzun soru gibi: beş parça, 12 puan. Her doğru parça bir halkayı döndürür.' : prova ? 'Bu gece prova var. Kapı açılmaz ama ilk üç halkayı döndürebilirsin.' : 'Her halka, bir şehrin vizesini istiyor. Eksik şehirleri bitirince plan tamamlanır.'}</p>
      <div className="ak" style={{overflow: 'visible'}}><Plan viz={viz} K={K} /></div>
      <div className="dip">{prova ? <Ana onClick={basla}>{tam ? (KY.acildi ? 'Yeni sayılarla soy' : 'Soyguna başla') : 'Provaya başla'}</Ana> : <Ana onClick={() => git({ad: 'vaka', kod: VIZE.find((k, j) => !viz[j])})}>{kisa(VIZE.find((k, j) => !viz[j]))} vakasına git</Ana>}{KY.en != null && <span className="kck soluk">En iyi sonucun {KY.en} / 12</span>}</div></Evrak>}
    {as === 'soru' && soru && <Evrak key="soru" genis sinif="kgt"><div className="bant"><span><b>{tam ? 'Soygun' : 'Prova'}</b></span><span>Paper {soru.hm ? 2 : 1}, Section B</span></div>
      <div style={{display: 'flex', gap: 14, alignItems: 'baseline', marginBottom: 6}}><b>[Maximum mark: {soru.puanTop}]</b><span style={{flex: 1}} /><button className="bag" onClick={() => { ses.tik(1.6); setL(l === 1 ? 0 : 1); }}>{l === 1 ? 'Lambayı kapat' : 'Türkçe lambası'} <kbd>{KIS}L</kbd></button><button className="bag" onClick={() => setL(l === 2 ? 0 : 2)}>{l === 2 ? 'İngilizcesi' : 'Hepsi Türkçe'}</button></div>
      <div className="ak"><Satir soru={soru} sinav konu={VIZE[2]} kimlik={{kasa: tohum, sz}} lamba={l} hatali={k => { A.zorla(k); ses.disli(); }} parcaBitti={halka} bitti={bitir} /></div></Evrak>}
    {as === 'son' && r && <Son key="son" r={r} tam={tam} d={d} K={K} Z={Z} tekrar={() => { A.sifirla(); setR(null); setAs('film'); kaydir(false, 1); }} />}
  </AnimatePresence></div>
    <AnimatePresence>{as === 'film' && <Film key="film" kare={FILM(K, tam)} bitti={soruyaGec} />}</AnimatePresence>
    <AnimatePresence>{as === 'soru' && <motion.div className="hlk" initial={{opacity: 0, x: 40}} animate={{opacity: 1, x: 0, transition: {delay: .9}}} exit={{opacity: 0}}>{K.halka.slice(0, n).map(([ad, ne], k) => <div key={ad} className={k < i ? 'v' : k === i ? 's' : ''}><i /><span><b>{ad}</b>{k === i && <small>{ne}</small>}</span></div>)}</motion.div>}</AnimatePresence>
    {as === 'kapi' && yazi && <i className="agk" />}{as === 'kapi' && yazi && <div className="alty" key={yazi}><Alty s={yazi} /></div>}
    {as !== 'film' && as !== 'kapi' && <div className="vkc"><button className="bag2" onClick={() => git('kure')}>{as === 'soru' ? 'Kasadan çık' : 'Haritaya dön'} <kbd>Esc</kbd></button></div>}</>;
}
/** Ozalit plan: hazır halkalar dolu, eksikler kesik çizgi */
function Plan({viz, K}) { const HALKA = K.halka, VIZE = K.vize, R = [116, 96, 77, 59, 41], T = [-62, -30, 0, 30, 62], cx = 124, cy = 148;
  return <svg viewBox="0 0 416 304" className="planC" role="img" aria-label={HALKA.map((h, i) => `${h[0]}: ${viz[i] ? 'hazır' : 'vize eksik'}`).join(', ')}>
    <g stroke="#bfe9ee" fill="none"><path d={`M${cx - 122} ${cy}H${cx + 122}M${cx} ${cy - 122}V${cy + 122}`} strokeOpacity=".35" strokeDasharray="12 4 2 4" strokeWidth=".8" /><rect x={cx - 122} y={cy - 122} width="244" height="244" strokeOpacity=".28" strokeWidth=".8" />
      {R.map((q, i) => viz[i] ? <g key={i}><motion.circle cx={cx} cy={cy} r={q} stroke="#ffd98a" strokeWidth="2" initial={{pathLength: 0}} animate={{pathLength: 1}} transition={{duration: 1.3, delay: .35 + i * .16, ease: 'easeInOut'}} /><motion.circle cx={cx} cy={cy} r={q - 7} stroke="#ffd98a" strokeOpacity=".65" strokeWidth="7" strokeDasharray="1.2 5" initial={{opacity: 0, rotate: -40}} animate={{opacity: 1, rotate: 0}} transition={{duration: 1.6, delay: .6 + i * .16}} style={{transformOrigin: `${cx}px ${cy}px`}} /></g> : <motion.circle key={i} cx={cx} cy={cy} r={q} strokeOpacity=".7" strokeWidth="1.2" strokeDasharray="5 5" initial={{opacity: 0}} animate={{opacity: 1}} transition={{delay: .5 + i * .16}} />)}
      <circle cx={cx} cy={cy} r="17" strokeWidth="1.4" />{[0, 72, 144, 216, 288].map(a => <path key={a} d={`M${cx} ${cy - 5}V${cy - 28}`} transform={`rotate(${a} ${cx} ${cy})`} strokeWidth="2.4" />)}
      {T.map((t, i) => { const a = t * Math.PI / 180, y = 34 + i * 58; return <motion.path key={i} d={`M${cx + R[i] * Math.cos(a)} ${cy + R[i] * Math.sin(a)}L262 ${y}H270`} strokeOpacity=".75" strokeWidth=".9" initial={{pathLength: 0}} animate={{pathLength: 1}} transition={{delay: .8 + i * .14, duration: .5}} />; })}
      <path d={`M${cx - 116} 290H${cx + 116}M${cx - 116} 284v12M${cx + 116} 284v12`} strokeOpacity=".6" strokeWidth=".9" /></g>
    <text x={cx} y="286" className="pk" textAnchor="middle">çap 4,76 m</text>
    {HALKA.map(([ad], i) => <motion.g key={ad} initial={{opacity: 0, x: 10}} animate={{opacity: 1, x: 0}} transition={{delay: 1.1 + i * .14}}><text x="276" y={32 + i * 58} className="pb" fill={viz[i] ? '#ffd98a' : '#d9f3f6'}>{ad}</text><text x="276" y={49 + i * 58} className="pk">{kisa(VIZE[i])}: {viz[i] ? 'hazır' : 'vize eksik'}</text></motion.g>)}</svg>; }
function Son({r, tam, d, tekrar, K, Z}) { const dk = r.sn / 60, h = r.top * 1.125;
  return <Evrak><div className="bant"><span><b>{tam ? `${Z.sira} sezonun finali` : 'Prova tutanağı'}</b></span><span>{trSayi(dk, 1)} dakika</span></div>
    <div className="son2" style={{position: 'relative'}}><span className="bs2">{r.al}<small style={{fontSize: 34}}> / {r.top}</small></span><Damga yazi={tam ? 'Açıldı' : 'Prova'} alt={tam ? 'beş halka' : 'üç halka'} w={172} don={-8} gecik={.7} stil={{right: -2, top: -12}} sar={() => sars(.7, .4)} /></div>
    <div className="ak" style={{position: 'relative', marginTop: 24}}>{tam ? <><p>Bir uzun soruyu baştan sona tek başına çözdün. Sınavda her kâğıtta böyle üç soru var ve kâğıdın yarısı onlardan geliyor.</p><p style={{marginTop: 10}} className="kck soluk">{r.top} puana sınavda aşağı yukarı {trSayi(h, 1)} dakika düşer. Sen {trSayi(dk, 1)} dakikada bitirdin.</p><p className="el" style={{color: 'var(--bordo)', marginTop: 22, maxWidth: 300}}>{K.mektup}</p></>
      : <><p>Üç halka döndü, kapı kıpırdadı. Alarm çalmadan çıktın.</p><p style={{marginTop: 10}}>{K.eksik} {K.vize.slice(3).filter(k => !d.vaka[k]?.bitti).map(kisa).join(' ve ') || 'İkisi de'} vizesini alınca kapıyı gerçekten açacaksın.</p></>}</div>
    <div className="dip"><Ana onClick={() => git({ad: 'kure', final: tam})}>{tam ? K.yolcu : 'Haritaya dön'}</Ana><button className="bag" onClick={tekrar}>Yeni sayılarla tekrar</button></div></Evrak>; }
