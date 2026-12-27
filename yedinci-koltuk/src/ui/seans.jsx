// Masa seansı: "Başla" düğmesinin açtığı oturum. Sıradaki kişi neyi soracaksa kamera ona döner.
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence, gsap, Evrak, Ana, Dg, Damga, Akan, useTus} from './parca.jsx';
import {Metin} from './tex.jsx';
import {KartSor, HizSor} from './ogeler.jsx';
import {SinavKagidi} from './vaka.jsx';
import {TelgrafCoz} from './telgraf.jsx';
import {VarPozisyon} from './var.jsx';
import {motor, sahneye, git, kaydir, sars} from './yonetmen.js';
import {akisKur, konuAkis, hizBecerisi} from '../veri/akis.js';
import {KOLTUK} from '../veri/koltuklar.js';
import {SEHIR} from '../veri/sehirler.js';
import {soz, KAPANIS} from '../veri/soz.js';
import {BY_ID, kartKoltuk} from '../veri/kartlar.js';
import {VAKALAR} from '../veri/vakalar.js';
import {siradaki} from './kure-ekran.jsx';
import {SKILL, nextDrill} from '../formup/lib/drills.js';
import {rng} from '../formup/lib/util.js';
import {depo, tohumAl, say, hemenKaydet, gelenKartlar, bugun} from '../depo.js';
import {raporMetni, panoya} from '../rapor.js';
import {radar} from '../radar.js';
import {dolapYaz} from '../sinav.js';
import {ses, muzik} from '../ses.js';

const AD = {2: 'Kısa oturum', 12: 'Günlük oturum', 50: 'Uzun masa'};
export function SeansEkran({dk = 12, ilk = 0, konu, kart}) {
  const Q = useMemo(() => kart ? [{tur: 'kart', id: kart, k: kartKoltuk(kart)}] : konu ? konuAkis(depo.al(), konu) : akisKur(depo.al(), dk), []), [i, setI] = useState(-1), L = useRef([]), t0 = useRef(performance.now()), [lafi, setLafi] = useState(null), seri = useRef(0), son = useRef(null), son2 = useRef([]), q = Q[i], bit = i >= Q.length, S = motor.al('salon'), not0 = useRef(radar(depo.al()).not).current;
  const drill = useMemo(() => { if (q?.tur !== 'hiz') return null; const b = hizBecerisi(depo.al()); const x = nextDrill(depo.al(), rng(tohumAl()), son2.current, k => b.has(k.id)) || nextDrill(depo.al(), rng(tohumAl()), son2.current, () => true); son2.current = [...son2.current, x.skill].slice(-4); return x; }, [i]);
  useEffect(() => { let c = true; sahneye('salon', {murekkep: '#ffd9a8', nokta: [.5, .85], sure: 1.5}); const A = S.api; A.D.kapi = 1; A.D.isik7 = 1; S.rig.kes({p: [0, 2.0, 11], b: [0, 1.9, 0], fov: 40, x: 0, y: 0, z: 1}); A.bak('masa', 2.6, 'power2.out'); muzik.basla(new Date().getDate() % 9, 1); const z = setTimeout(() => c && setI(ilk), dk <= 2 ? 1500 : 2300); const g = e => { if (e.key === 'Escape') git('kure'); }; addEventListener('keydown', g); return () => { c = false; clearTimeout(z); removeEventListener('keydown', g); muzik.dur(); say({sn: Math.min(5400, Math.round((performance.now() - t0.current) / 1000))}); hemenKaydet(); }; }, []);
  // sıradaki söze ve kameraya geç
  useEffect(() => {
    if (i < 0) return; const A = S.api; if (bit) { sahneye('salon', {sure: 1.1}); A.bak('koltuk', 2.6); kaydir(true, 1.4, 560); setLafi(null); ses.zafer(); return; }
    const sn = {telgraf: 'telgrafhane', var: 'saha'}[q.tur] || 'salon'; sahneye(sn, {sure: 1.2, nokta: [.5, .4]});
    if (sn === 'salon') { const yeni = son.current !== q.k || q.tur === 'sinav'; if (q.tur === 'kart' || q.tur === 'hiz') { if (yeni) A.yuz(q.k, 1.5); } else A.bak('masa', 1.6); kaydir(q.tur !== 'hiz', 1.2, q.tur === 'sinav' ? Math.min(790, innerWidth) : 540, q.tur === 'hiz' ? .17 : q.tur === 'kart' ? .13 : 0); if (yeni && q.tur !== 'sinav' && q.tur !== 'vaka') setLafi({k: q.k, t: soz(q.k, 'gel'), z: i}); else if (q.tur === 'sinav' || q.tur === 'vaka') setLafi(null); son.current = q.k; } else { kaydir(false, .01); setLafi(null); son.current = null; }
  }, [i]);
  const tepki = useCallback((ok, ara) => { const D = S.api.D; gsap.killTweensOf(D, 'bak7'); gsap.fromTo(D, {bak7: 0}, {keyframes: {bak7: ok ? [0, .26, .02, .20, 0] : [0, -.10, -.10, 0]}, duration: ok ? .95 : 1.3, ease: 'sine.inOut'}); setLafi(l => l && q ? {k: q.k, t: soz(q.k, ok ? 'dogru' : 'yanlis'), z: Math.random()} : l); if (ok) { seri.current++; muzik.katman(Math.min(5, 1 + Math.floor(seri.current / 2))); } else if (!ara) { seri.current = 0; muzik.katman(1); } }, [i]);
  const son3 = useRef(-1), al = r => { if (son3.current === i) return; son3.current = i; L.current.push(r); setI(i + 1); }; // her madde bir kez kaydedilir
  const kisi = lafi && KOLTUK[lafi.k];
  return <>{i < 0 && <motion.div className="konus orta" initial={{opacity: 0, y: 12}} animate={{opacity: 1, y: 0, transition: {delay: .5}}}><b>{AD[dk] || 'Oturum'}</b><span>{Q.length} madde, sırayla</span></motion.div>}
    <AnimatePresence mode="wait">{kisi && !bit && <motion.div className={'konus ' + (q?.tur === 'hiz' ? 'ust' : '')} key={lafi.k + (q?.tur === 'hiz' ? 'h' : 'k')} initial={{opacity: 0, x: 40}} animate={{opacity: 1, x: 0}} exit={{opacity: 0, x: 40, transition: {duration: .25}}}><b>{kisi.ad}</b><span>{kisi.yer}</span><AnimatePresence mode="wait"><motion.p key={lafi.z} initial={{opacity: 0, y: 8}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, transition: {duration: .15}}}>{lafi.t}</motion.p></AnimatePresence></motion.div>}</AnimatePresence>
    <div className="sahne3"><AnimatePresence mode="popLayout">
      {q?.tur === 'kart' && <motion.div key={i}><KartSor id={q.id} tepki={tepki} bant={<Bant i={i} n={Q.length} ad={KOLTUK[q.k].ad} />} bitti={r => al({tur: 'Kart', ad: BY_ID[q.id].n, bolum: q.k, ok: r.ok, ip: r.g === 2, sn: r.sn, kod: BY_ID[q.id].bk})} /></motion.div>}
      {q?.tur === 'sinav' && <SinavKagidi key={i} id={q.id} tohum={(depo.al().tohum + i) * 7919 % 99991 + 1} bant={<Bant i={i} n={Q.length} ad={q.ib ? 'Sınav salonundan' : 'Sınav sorusu'} />} bitti={(r, s) => { if (q.ib) dolapYaz(q.id, r); al({tur: 'Sınav', ad: SEHIR[s.konu]?.konu || s.konu, bolum: SEHIR[s.konu]?.alan || 0, ok: r.al >= r.top * .7, ip: r.ipucu > 0, sn: r.sn, kod: s.konu, puan: [r.al, r.top]}); }} />}
      {q?.tur === 'vaka' && <VakaTeklif key={i} gec={() => setI(i + 1)} />}
      {bit && <Tutanak key="son" L={L.current} dk={dk} sn={(performance.now() - t0.current) / 1000} not0={not0} />}</AnimatePresence></div>
    <AnimatePresence mode="popLayout">{q?.tur === 'hiz' && drill && <HizSor key={i} q={drill} sira={seri.current} tepki={tepki} bitti={(ok, ms) => al({tur: 'Hız', ad: SKILL[drill.skill]?.name || drill.skill, bolum: 5, ok, sn: ms / 1000})} />}{q?.tur === 'telgraf' && <TelgrafCoz key={i} bitti={r => al({tur: 'Telgraf', ad: 'Sabah telgrafı', bolum: 5, ok: !!r.ok, sn: 0})} />}{q?.tur === 'var' && <VarPozisyon key={i} id={q.h} arsiv={q.arsiv} bitti={r => al({tur: 'VAR', ad: r.ad || 'Eski hata', bolum: 0, ok: r.ok, sn: r.sn, kurtar: !!q.h && r.ok})} />}</AnimatePresence>
    {!bit && i >= 0 && <><div className="sayim" role="img" aria-label={`${i + 1}. madde, ${Q.length} madde var`}>{Q.map((_, j) => <i key={j} className={j < i ? (L.current[j]?.ok === false ? 'y' : 'd') : j === i ? 'b' : ''} />)}</div><div className="vkc"><button className="bag2" onClick={() => git('kure')}>Masadan kalk <kbd>Esc</kbd></button></div></>}</>;
}
const Bant = ({i, n, ad}) => <div className="bant"><span><b>{ad}</b></span><span>{i + 1} / {n}</span></div>;
function VakaTeklif({gec}) { const v = siradaki(depo.al()) || VAKALAR.find(x => !depo.al().vaka[x.kod]?.bitti); useEffect(() => { if (!v) gec(); }, []); if (!v) return null; const S = SEHIR[v.kod]; return <Evrak><div className="kck soluk">Masa hazır, vakit var</div><h2>{v.yer}</h2><p><b>{v.baslik}{/[?!.…]$/.test(v.baslik) ? '' : '.'}</b> {S.olay}</p><p className="soluk" style={{marginTop: 10}}>Vaka yaklaşık yarım saat sürer. İstediğin yerde bırakırsın, kaldığın yerden açılır.</p><div className="dip"><Ana onClick={() => git({ad: 'vaka', kod: v.kod})}>Vakayı aç</Ana><button className="bag" onClick={gec}>Bugünlük yeter</button></div></Evrak>; }
/** Oturum tutanağı */
function Tutanak({L, dk, sn, not0}) {
  const n = L.length, ok = L.filter(x => x.ok).length, o = n ? ok / n : 1, R = useMemo(() => radar(depo.al()), []), [kp, setKp] = useState(false), yn = useMemo(() => { const g = gelenKartlar(depo.al()).length; return g; }, []), zor = L.filter(x => !x.ok), KS = n === 1 ? (ok ? 'Bu kart cebinde. Sırası gelince bir daha sorulacak.' : 'Bu kart yarın yeniden gelecek.') : (KAPANIS.find(k => o >= k[0]) || KAPANIS.at(-1))[1], g = depo.al().gun[bugun()] || {};
  return <Evrak stil={{width: 'min(560px,calc(100vw - 60px))'}}><div className="bant"><span><b>Oturum tutanağı</b></span><span>{new Date().toLocaleDateString('tr-TR', {day: 'numeric', month: 'long'})}</span></div>
    <div className="ak"><div className="son2" style={{position: 'relative'}}><div className="bs2"><Akan v={ok} /><span style={{fontSize: 34}}> / {n}</span></div><p style={{maxWidth: 360, marginTop: 10, fontSize: 18}}>{KS}</p><Damga yazi="Kapandı" alt={AD[dk]} w={150} don={-10} gecik={.8} stil={{right: -6, top: 4}} sar={() => sars(.7, .4)} /></div>
      <div className="oku" style={{marginTop: 20}}><div><span>Süre</span><span className="dg2">{Math.max(1, Math.round(sn / 60))} dk</span></div><div><span>Bugün çözülen soru</span><span className="dg2"><Akan v={g.soru || 0} /></span></div><div><span>Yarına kalan kart</span><span className="dg2">{yn}</span></div>{R.not !== not0 && <div><span>Tahmini not</span><span className="dg2">{not0} → {R.not}</span></div>}</div>
      {zor.length > 0 && <div style={{marginTop: 16}}><div className="kck soluk" style={{marginBottom: 6}}>Geri gelecekler</div>{zor.slice(0, 5).map((x, i) => <div key={i} className="prc" style={{gridTemplateColumns: '74px 1fr'}}><span className="soluk">{x.tur}</span><span><Metin t={x.ad} /></span></div>)}</div>}</div>
    <div className="dip"><Ana onClick={() => git('kure')}>Haritaya dön</Ana><button className="bag" onClick={async () => { const t = await panoya(raporMetni({L, tur: AD[dk], sn, kurtarilan: L.filter(x => x.kurtar).length})); setKp(t ? 'Rapor panoda' : 'Kopyalanamadı'); ses.damga(); }}>{kp || 'Raporu kopyala'}</button></div></Evrak>;
}
