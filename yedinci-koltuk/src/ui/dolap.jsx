// Soru dolabı: IB biçimindeki bütün soru tipleri, konu konu. Bir çekmece aç, tek soru çöz; lamba, ipucu ve satır denetimi açık.
import {useEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence, Evrak, Ana} from './parca.jsx';
import {SinavKagidi} from './vaka.jsx';
import {motor, kaydir, bildir} from './yonetmen.js';
import {olcu, dolapYaz} from '../sinav.js';
import {IB} from '../veri/ib.js';
import {SEHIR, ALAN} from '../veri/sehirler.js';
import {depo, tohumAl} from '../depo.js';
import {ses} from '../ses.js';

/** Bir tipin yeri: puanın en çok geldiği konu alanı */
const YER = () => IB.map(s => ({s, o: olcu(s.id)}));
export function Dolap({alan, ilk, kapat}) {
  const T = useMemo(YER, []), D = depo.kullan(d => d.sinav.dolap || {}), A = motor.al('sinav').api, [al, setAl] = useState(alan ?? depo.al().sezon ?? 0), [kg, setKg] = useState(0), [bl, setBl] = useState(''), [ac, setAc] = useState(() => ilk ? {id: ilk, tohum: tohumAl()} : null);
  useEffect(() => { if (ilk) kaydir(true, 1.2, Math.min(790, innerWidth)); }, []);
  const L = T.filter(x => x.o.ana === al && (!kg || x.s.ib.kagit === kg) && (!bl || x.s.ib.bolum === bl)).sort((a, b) => a.s.ib.bolum.localeCompare(b.s.ib.bolum) || a.s.zorluk - b.s.zorluk || a.o.top - b.o.top);
  // Sancaklar: dolaptaki tiplerin ne kadarı denendi, en iyi sonuçla
  useEffect(() => { A.sancak(ALAN.map((_, i) => { const l = T.filter(x => x.o.ana === i); return {al: l.reduce((t, x) => t + (D[x.s.id]?.en || 0), 0), top: l.reduce((t, x) => t + x.o.top, 0)}; }), 1.2); }, [D]);
  const cik = useRef(0), don = () => { setAc(null); kaydir(true, 1.2, 760); };
  useEffect(() => { const g = e => { if (e.key !== 'Escape') return; if (!ac) return kapat(); if (performance.now() - cik.current > 3500) { cik.current = performance.now(); bildir('Bu sorudan çıkmak için Esc’e bir daha bas.'); } else don(); }; addEventListener('keydown', g); return () => removeEventListener('keydown', g); }, [ac]);
  const coz = s => { ses.kagit(); kaydir(true, 1.2, Math.min(790, innerWidth)); setAc({id: s.id, tohum: tohumAl()}); };
  const rast = () => { const l = L.length ? L : T, k = l.filter(x => !D[x.s.id]), h = k.length ? k : [...l].sort((a, b) => (D[a.s.id].al / D[a.s.id].top) - (D[b.s.id].al / D[b.s.id].top)).slice(0, 4); coz(h[Math.floor(Math.random() * h.length)].s); };
  return <><div className="sahne3"><AnimatePresence mode="popLayout">{ac ? <SinavKagidi key={ac.id + ac.tohum} id={ac.id} tohum={ac.tohum} kimlik={{}} dugme="Dolaba dön" bant={<Bant id={ac.id} />} bitti={r => { dolapYaz(ac.id, r); don(); }} />
    : <Evrak key="d" genis sinif="uz dlp"><div className="bant"><span><b>Soru dolabı</b></span><span>{Object.keys(D).length} / {IB.length} tip denendi</span></div>
      <div className="dls" role="tablist" aria-label="Konu">{ALAN.map((t, i) => <button key={i} role="tab" aria-selected={i === al} className={i === al ? 's' : ''} onClick={() => { ses.tik(1 + i * .1); setAl(i); }}>{t}</button>)}</div>
      <div className="dlf"><Suz l={[[0, 'İki kâğıt'], [1, 'Paper 1'], [2, 'Paper 2']]} v={kg} degis={setKg} /><Suz l={[['', 'Kısa ve uzun'], ['A', 'A: kısa'], ['B', 'B: uzun']]} v={bl} degis={setBl} /></div>
      <div className="ak" tabIndex={0} role="tabpanel"><AnimatePresence mode="popLayout" initial={false}>{L.map(({s, o}, i) => { const d = D[s.id], ko = Object.keys(o.ko).filter(k => SEHIR[k].alan === al).slice(0, 3); return <motion.button layout="position" key={s.id} className="dlr" initial={{opacity: 0, y: 14}} animate={{opacity: 1, y: 0, transition: {delay: Math.min(.3, i * .02)}}} exit={{opacity: 0, transition: {duration: .12}}} onClick={() => coz(s)}>
        <span className="dla"><b>{s.ib.ad}</b><small>{ko.map(k => SEHIR[k].konu).join(', ')}</small></span><span className="pkt" aria-label={d ? `En iyi ${d.en} / ${o.top}` : `${o.top} puan, denenmedi`}>{Array.from({length: o.top}, (_, z) => <i key={z} className={d && z < d.en ? 'd' : ''} />)}</span><span className="dlk">P{s.ib.kagit} {s.ib.bolum}</span></motion.button>; })}</AnimatePresence>{!L.length && <p className="el" style={{color: 'var(--bordo)', margin: '18px 0'}}>Bu süzgeçte soru yok. Kâğıdı ya da bölümü değiştir.</p>}</div>
      <div className="dip"><Ana onClick={rast}>{L.some(x => !D[x.s.id]) ? 'Denemediğimden getir' : 'En zayıfımdan getir'}</Ana><button className="bag" onClick={kapat}>Salona dön</button></div></Evrak>}</AnimatePresence></div>
    <div className="vkc"><button className="bag2" onClick={() => ac ? don() : kapat()}>{ac ? 'Dolaba dön' : 'Salona dön'} <kbd>Esc</kbd></button></div></>;
}
function Suz({l, v, degis}) { return <div className="suz" role="radiogroup">{l.map(([k, t]) => <button key={k} role="radio" aria-checked={v === k} className={v === k ? 's' : ''} onClick={() => { ses.tik(1.3); degis(k); }}>{t}</button>)}</div>; }
function Bant({id}) { const s = IB.find(x => x.id === id); return <div className="bant"><span><b>{s.ib.ad}</b></span><span>Paper {s.ib.kagit}, Section {s.ib.bolum}</span></div>; }
