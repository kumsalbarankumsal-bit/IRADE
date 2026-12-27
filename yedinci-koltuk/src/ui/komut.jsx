// Sınavın dili: çalışma kipinde sorudaki komutların altı noktalıdır; üstüne gelince ne istediğini söyler. Sınavda kapalı.
import {useEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {motion, AnimatePresence} from 'motion/react';
import {ISLEM, komutBol} from '../veri/komut.js';

/** Altı noktalı tek komut ve açıklama fişi */
function Komut({k}) {
  const [r, setR] = useState(null), e = useRef(), ac = () => setR(e.current.getBoundingClientRect()), kapa = () => setR(null);
  useEffect(() => { if (!r) return; addEventListener('scroll', kapa, true); return () => removeEventListener('scroll', kapa, true); }, [r]);
  const alt = r && r.bottom + 170 < innerHeight;
  return <><span ref={e} className={'kmt ' + (r ? 's' : '')} tabIndex={0} role="button" aria-label={`${k.yaz}: ${k.tr}. ${k.ne}`} onPointerEnter={ac} onPointerLeave={kapa} onFocus={ac} onBlur={kapa}>{k.yaz}</span>
    {createPortal(<AnimatePresence>{r && <motion.div className="kmb" key="b" aria-hidden="true" style={{left: Math.max(14, Math.min(innerWidth - 324, r.left - 16)), ...(alt ? {top: r.bottom + 9} : {bottom: innerHeight - r.top + 9})}} initial={{opacity: 0, y: alt ? -8 : 8, rotate: -1.6}} animate={{opacity: 1, y: 0, rotate: -.5}} exit={{opacity: 0, transition: {duration: .1}}} transition={{type: 'spring', stiffness: 420, damping: 26}}><b>{k.tr}</b><p>{k.ne.replace(/\$/g, '')}</p>{k.is && <small>{ISLEM[k.is]}</small>}</motion.div>}</AnimatePresence>, document.querySelector('#kok') || document.body)}</>;
}
export function Komutlu({t}) { const p = useMemo(() => komutBol(t), [t]); return p ? p.map((x, i) => typeof x === 'string' ? x : <Komut key={i} k={x} />) : t; }
