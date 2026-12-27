// Karalama kâğıdı: sınav kâğıdının yanında duran kareli sayfa. Kalem, fare ya da izleme dörtgeniyle yazılır; puanlanmaz, saklanmaz.
import {useCallback, useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {motion, AnimatePresence} from './parca.jsx';
import {murekkep} from './belge.jsx';
import {ses} from '../ses.js';

export function Karalama({acik, kapat, sinif = ''}) {
  const [C, setC] = useState([]), [sil, setSil] = useState(false), s = useRef(), P = useRef(null), c = useRef(), son = useRef(0);
  const nok = e => { const r = s.current.getBoundingClientRect(), k = s.current.clientWidth / r.width || 1; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  const silAt = useCallback(p => setC(L => { const y = L.filter(q => !q.P.some(a => Math.hypot(a[0] - p[0], a[1] - p[1]) < 14)); if (y.length !== L.length) ses.kagit(); return y.length === L.length ? L : y; }), []);
  const bas = e => { if (e.button > 0) return; e.currentTarget.setPointerCapture(e.pointerId); P.current = [nok(e)]; if (sil) silAt(P.current[0]); else ses.kalem(); };
  const cek = e => { if (!P.current) return; if (sil) return silAt(nok(e)); const E = e.nativeEvent.getCoalescedEvents?.() || []; for (const q of E.length ? E : [e]) P.current.push(nok(q)); c.current.setAttribute('d', murekkep(P.current).d); if (performance.now() - son.current > 260) { son.current = performance.now(); ses.kalem(); } };
  const birak = () => { const p = P.current; P.current = null; if (!p || sil) return; c.current.setAttribute('d', ''); setC(L => [...L, {d: murekkep(p).d, P: p.filter((_, i) => i % 3 === 0), k: Date.now() + Math.random()}].slice(-500)); };
  useEffect(() => { if (!acik) return; const g = e => { if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.target.closest?.('math-field,input,textarea')) { e.preventDefault(); setC(L => L.slice(0, -1)); } }; addEventListener('keydown', g); return () => removeEventListener('keydown', g); }, [acik]);
  return createPortal(<AnimatePresence>{acik && <motion.aside className={'krpad pe ' + sinif} initial={{x: '110%', rotate: 7}} animate={{x: 0, rotate: .7}} exit={{x: '112%', rotate: 9, transition: {duration: .35, ease: [.6, 0, .8, .4]}}} transition={{type: 'spring', stiffness: 120, damping: 18}}>
    <header><b>Karalama</b><button className="bag" onClick={() => setC(L => L.slice(0, -1))} disabled={!C.length}>Geri al</button><button className={'bag ' + (sil ? 'kln' : '')} aria-pressed={sil} onClick={() => { ses.tik(); setSil(!sil); }}>Silgi</button><button className="bag" onClick={() => { ses.kagit(); setC([]); }} disabled={!C.length}>Yeni sayfa</button><span style={{flex: 1}} /><button className="bag" onClick={kapat}>Kaldır</button></header>
    <svg ref={s} onPointerDown={bas} onPointerMove={cek} onPointerUp={birak} onPointerCancel={birak} style={{cursor: sil ? 'cell' : 'crosshair'}} aria-label="Karalama alanı" role="img">{C.map(q => <path key={q.k} d={q.d} />)}<path ref={c} /></svg></motion.aside>}</AnimatePresence>, document.querySelector('#kok'));
}
