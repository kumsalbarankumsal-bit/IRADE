// Formül turu: bir şehrin konusuna kısa uğrama. Önce sezgi, sonra o konunun dört formülü.
import {useEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence, Evrak, Ana, Surgu, Damga, gsap} from './parca.jsx';
import {Metin} from './tex.jsx';
import {Formul, KartSor} from './ogeler.jsx';
import {motor, sahneye, kaydir, git, sars} from './yonetmen.js';
import {SEHIR, SEHIRLER} from '../veri/sehirler.js';
import {KOLTUK} from '../veri/koltuklar.js';
import {KONU_KART, BY_ID} from '../veri/kartlar.js';
import {ONSEZI} from '../veri/onsezi.js';
import {trSayi} from '../mat/ifade.js';
import {depo, say, hemenKaydet} from '../depo.js';
import {ses, muzik} from '../ses.js';

/** Kaydırıcı cevabın yanından başlamasın */
const basYeri = q => { const ad = q.adim || 1, y = o => +(Math.round((q.min + (q.max - q.min) * o) / ad) * ad).toFixed(2); return [.5, .2, .8].map(y).find(v => Math.abs(v - q.d) > 2.5 * q.t) ?? y(.1); };
/** 50’de, 40’ta, 6’da: sayının okunuşuna göre ek */
const deEk = n => { const b = n % 10, o = n % 100, e = b ? 'de de te te te da de de da'.split(' ')[b - 1] : o ? 'da de da ta de ta te de da'.split(' ')[o / 10 - 1] : 'de'; return n + '’' + e + ' biri'; };
const N = 4, bas = a => String(a).split('.')[1]?.length || 0;
/** Bu oturumun kartları: hiç açılmamışlar önce, sonra zamanı gelenler */
const secim = (d, kod) => (KONU_KART[kod] || []).filter(id => BY_ID[id]).map((id, i) => ({id, i, due: d.kart[id]?.due ?? 0})).sort((a, b) => a.due - b.due || a.i - b.i).slice(0, N).map(x => x.id);

export function DosyaEkran({kod}) {
  const s = SEHIR[kod], q = ONSEZI[kod], ad = q?.adim || 1, [asama, setA] = useState(q ? 'sezgi' : 'kart'), [v, setV] = useState(() => q ? basYeri(q) : 0), [kilit, setK] = useState(false), L = useMemo(() => secim(depo.al(), kod), [kod]), [i, setI] = useState(0), R = useRef([]), t0 = useRef(performance.now()), top = (KONU_KART[kod] || []).filter(id => BY_ID[id]).length;
  useEffect(() => { sahneye('kure', {murekkep: KOLTUK[s.koltuk].r, nokta: [.7, .5]}); const A = motor.al('kure'); A.kilitle(true); A.donus = false; A.sec(s.i); A.sehreDon(s.i, 1.3); A.yakin(1.66, 1.9, 'power2.inOut'); kaydir(true, 1.4); muzik.basla(s.koltuk, 0); return () => { A.donus = true; A.kilitle(false); muzik.dur(); say({sn: Math.min(3600, Math.round((performance.now() - t0.current) / 1000))}); hemenKaydet(); }; }, [kod]);
  useEffect(() => { const g = e => { if (e.key === 'Escape') git({ad: 'kure', gelen: kod}); }; addEventListener('keydown', g); return () => removeEventListener('keydown', g); }, [kod]);
  const bant = <div className="bant"><span><b>Formül turu, {kod}</b></span><span>{s.ad}</span></div>, fark = q ? Math.abs(v - q.d) : 0, yakin = q && fark <= q.t + 1e-9, yaz = x => q.b === 'de biri' ? deEk(x) : trSayi(x, bas(ad)) + (q.b ? (q.b[0] === '.' || q.b === '°' ? '' : ' ') + q.b : ''), yuz = x => q.b === '%' ? 'yüzde ' + trSayi(x, bas(ad)) : yaz(x);
  const kilitle = () => { setK(true); depo.yaz(d => ({dosya: {...d.dosya, [kod]: {...d.dosya?.[kod], tahmin: v}}})); if (yakin) { ses.damga(); ses.dogru(2); sars(.4, .35); } else ses.kagit(); };
  const kartBitti = r => { R.current.push(r); muzik.ekle(); if (i + 1 < L.length) setI(i + 1); else { depo.yaz(d => ({dosya: {...d.dosya, [kod]: {...d.dosya?.[kod], bitti: Date.now()}}})); ses.zafer(); setA('son'); } };
  const gunBasi = new Date().setHours(0, 0, 0, 0), sonraki = SEHIRLER.find(x => x.alan === s.alan && depo.al().vaka[x.kod]?.bitti && !(depo.al().dosya?.[x.kod]?.bitti >= gunBasi) && x.kod !== kod), acilan = (KONU_KART[kod] || []).filter(id => depo.al().kart[id]).length;
  return <motion.div initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0, transition: {duration: .3}}}>
    <div className="sahne3"><AnimatePresence>
      {asama === 'sezgi' && <Evrak key="s">{bant}<div className="kck soluk bs">{KOLTUK[s.koltuk].ad} masaya bir dosya bırakıyor</div><h2 className="bs" style={{'--i': 1, margin: '4px 0 8px'}}>{s.konu}</h2><p className="bs" style={{'--i': 2, fontSize: 17}}>{s.olay}</p>
        <div className="ak"><p className="bs ons" style={{'--i': 3}}><Metin t={q.s} /></p><div className={'onc ' + (kilit ? 'kl' : '')}><Surgu ad="Tahminin" min={q.min} max={q.max} adim={ad} deger={v} degis={kilit ? () => {} : setV} goster={yuz} />{kilit && <motion.div className="ond" initial={{opacity: 0, y: -46, x: '-50%'}} animate={{opacity: 1, y: 0, x: '-50%'}} transition={{type: 'spring', stiffness: 260, damping: 15, delay: .15}} style={{left: (q.d - q.min) / (q.max - q.min) * 100 + '%'}}><i /><b>{yuz(q.d)}</b></motion.div>}</div>
          <AnimatePresence>{kilit && <motion.div key="a" style={{marginTop: 40}} initial={{opacity: 0, y: 14}} animate={{opacity: 1, y: 0, transition: {delay: .5}}}><p className="el" style={{color: yakin ? 'var(--yesil)' : 'var(--bordo)', marginBottom: 6}}>{fark < ad / 2 ? 'Tam üstüne bastın.' : yakin ? 'Çok yakın.' : 'Sezgi bugün başka yeri gösterdi. Cevap şu:'}</p><p style={{fontSize: 16.5}}><Metin t={q.a} /></p></motion.div>}</AnimatePresence></div>
        <div className="dip">{kilit ? <><Ana key="b" onClick={() => { ses.kagit(); setA('kart'); }}>Formülleri aç</Ana><span className="kck soluk">Dosyada {top} formül var</span></> : <Ana key="a" onClick={kilitle}>Tahmini kilitle</Ana>}</div></Evrak>}
      {asama === 'kart' && L[i] && <KartSor key={L[i]} id={L[i]} bant={<div className="bant"><span><b>Formül turu, {kod}</b></span><span className="adimlar" aria-label={`${i + 1}. formül, ${L.length} formülden`}>{L.map((_, j) => <i key={j} className={j < i ? 'gec' : j === i ? 'bu' : ''} />)}</span></div>} bitti={kartBitti} />}
      {asama === 'son' && <Evrak key="son">{bant}<h2>Tur bitti</h2><div style={{position: 'relative', height: 116}}><Damga yazi="Görüldü" alt={new Date().toLocaleDateString('tr-TR', {day: 'numeric', month: 'long', year: 'numeric'})} w={230} don={-7} gecik={.5} stil={{left: 60, top: 0}} sar={() => sars(.7, .4)} /></div>
        <div className="ak"><dl className="ogr">{R.current.map(r => <div key={r.id}><dt>{r.ok ? 'Tamam' : 'Yarın yine'}</dt><dd><Metin t={BY_ID[r.id].n} /> <span className="soluk"><Formul c={BY_ID[r.id]} /></span></dd></div>)}</dl><p className="kck soluk" style={{marginTop: 12}}>{acilan < top ? `Bu konunun ${top} formülünden ${acilan} tanesi açıldı.` : 'Bu konunun bütün formülleri açıldı.'} Unutmaya yüz tuttukları gün masada karşına çıkarlar.</p></div>
        <div className="dip"><Ana onClick={() => git({ad: 'kure', gelen: kod})}>Haritaya dön</Ana>{sonraki && <button className="bag" onClick={() => { const A = motor.al('kure'); ses.ucus(1.6); A.ucus(s.i, sonraki.i, 1.6); setTimeout(() => git({ad: 'dosya', kod: sonraki.kod}), 500); }}>Sıradaki tur: {sonraki.ad.replace(/, .*/, '')}</button>}</div></Evrak>}
    </AnimatePresence></div>
    <div className="vkc"><button className="bag2" onClick={() => git({ad: 'kure', gelen: kod})}>Haritaya dön <kbd>Esc</kbd></button></div>
  </motion.div>;
}
