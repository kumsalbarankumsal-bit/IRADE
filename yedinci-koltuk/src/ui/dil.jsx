// Sınavın dili: soru komutları, kalıplar ve puanlama anahtarındaki harfler. Örnekler kendi soru dolabımızdan gelir.
import {useEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence, Evrak, Ana, useIsPresent} from './parca.jsx';
import {Tex, Metin} from './tex.jsx';
import {KOMUT, KALIP, PUANDILI, ISLEM} from '../veri/komut.js';
import {IB} from '../veri/ib.js';
import {soruUret} from '../veri/sorular.js';
import {ses} from '../ses.js';

const BB = new Map();
/** Dolapta bu komutla sorulan en kısa şık */
function ornekBul(re) { const k = re.source; if (!BB.has(k)) { let en = null; for (const s of IB) { const q = soruUret(s.id, 5), j = q.parca.findIndex(p => re.test(p.en)); if (j < 0) continue; const p = q.parca[j], b = p.en.length + (p.cozum.length < 2 ? 30 : 0); if (!en || b < en.b) en = {b, id: s.id, ad: s.ib.ad, kagit: s.ib.kagit, bolum: s.ib.bolum, p, q}; } BB.set(k, en); } return BB.get(k); }
const SAYFA = [['Komutlar', KOMUT], ['Kalıplar', KALIP], ['Puan harfleri', PUANDILI]];

export function SinavDili({kapat, ac}) {
  const [b, setB] = useState(0), [i, setI] = useState(0), L = SAYFA[b][1], k = L[i], ls = useRef(), burada = useIsPresent(), o = useMemo(() => b === 0 ? ornekBul(k[4]) : b === 1 ? ornekBul(k[3]) : null, [b, i]), kendi = b === 0 && !o ? k[5] : null;
  const sec = n => { const y = Math.max(0, Math.min(L.length - 1, n)); if (y === i) return; ses.tik(1 + (y % 6) * .07); setI(y); };
  useEffect(() => { const g = e => { if (!burada) return; const d = {ArrowDown: 1, ArrowUp: -1}[e.key]; if (d) { e.preventDefault(); sec(i + d); } }; addEventListener('keydown', g); return () => removeEventListener('keydown', g); });
  useEffect(() => { ls.current?.querySelector('.s')?.scrollIntoView({block: 'nearest', behavior: 'smooth'}); }, [i, b]);
  return <Evrak genis sinif="uz"><div className="bant"><span><b>Sınavın dili</b></span><span>Çalışırken sorularda altı noktalıdır</span></div>
    <div className="dls" role="tablist" aria-label="Bölüm">{SAYFA.map(([t], j) => <button key={t} role="tab" aria-selected={b === j} className={b === j ? 's' : ''} onClick={() => { ses.kagit(); setB(j); setI(0); }}>{t}</button>)}</div>
    <div className="dil2"><div className="dll" ref={ls} role="listbox" aria-label={SAYFA[b][0]}>{L.map((x, j) => <button key={x[0]} role="option" aria-selected={j === i} className={j === i ? 's' : ''} onClick={() => sec(j)} onMouseEnter={() => sec(j)}>{x[0]}</button>)}</div>
      <div className="dlt"><AnimatePresence mode="popLayout" initial={false}><motion.div key={b + '.' + i} initial={{opacity: 0, y: 18}} animate={{opacity: 1, y: 0, transition: {duration: .28, ease: [.2, .8, .2, 1]}}} exit={{opacity: 0, transition: {duration: .08}}}>
        <h2 lang="en">{k[0]}</h2><p className="el dle">{k[1]}</p><p>{b === 1 ? <Metin t={k[2]} en /> : k[2]}</p>{b === 0 && <p className={'dli ' + k[3]}>{ISLEM[k[3]]}</p>}
        {(o || kendi || b === 2) && <div className="dlo"><span className="kck soluk">{b === 2 ? 'Örnek' : 'Sınavda böyle geçer'}</span>
          {b === 2 ? <><div className="dls2"><Tex t={k[3]} /></div>{k[4].map(([t, m]) => <div className="dlz" key={t}><Tex t={t} /><b className={m === '✕' ? 'x' : m === 'AG' ? 'g' : ''}>{m}</b></div>)}</>
            : o ? <><p lang="en"><Metin t={o.p.en} en komut={false} /> <b>[{o.p.puan.length}]</b></p>{o.p.cozum.slice(0, 4).map((c, j) => <div className="dlz" key={j}><Tex t={c.t} en /></div>)}<button className="bag" onClick={() => { ses.kagit(); ac(o.id); }}>Bu soruyu dolapta aç</button><span className="kck soluk" style={{marginLeft: 12}}>{o.ad}, Paper {o.kagit}</span></> : <p lang="en"><Metin t={kendi} en komut={false} /></p>}</div>}</motion.div></AnimatePresence></div></div>
    <div className="dip"><Ana onClick={kapat}>Salona dön</Ana><span className="kck soluk">↑ ↓ ile gez</span></div></Evrak>;
}
