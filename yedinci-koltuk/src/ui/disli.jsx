// Dişli odası: temel beceriler birer dişli. Doğru cevap diş döver; zincir ilk eksik dişlide durur, tamamlanınca dünyayı çevirir.
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence, gsap, Evrak, Ana, Dg, Damga, sicrat} from './parca.jsx';
import {Tex} from './tex.jsx';
import {HizSor} from './ogeler.jsx';
import {ATOLYE} from './atolye.jsx';
import {motor, sahneye, git, kaydir, sars, bildir} from './yonetmen.js';
import {DISLI} from '../veri/disliler.js';
import {nextDrill} from '../formup/lib/drills.js';
import {rng} from '../formup/lib/util.js';
import {depo, tohumAl, say, hemenKaydet} from '../depo.js';
import {ses, muzik} from '../ses.js';

const DIS = 10, doluluk = (d, i) => Math.min(1, d.disli[i] || 0);
export const siradakiDisli = d => DISLI.findIndex((_, i) => doluluk(d, i) < 1);
export function DisliEkran({ac = -1}) {
  const d = depo.kullan(), [s, setS] = useState(-1), [q, setQ] = useState(null), [tam, setTam] = useState(false), seri = useRef(0), son = useRef([]), t0 = useRef(performance.now()), A = motor.al('disli').api, sr = siradakiDisli(d), bit = DISLI.filter((_, i) => doluluk(d, i) >= 1).length;
  useEffect(() => { DISLI.forEach((_, i) => A.dolulukAyar(i, doluluk(depo.al(), i), false)); motor.al('disli').rig.kes({p: [-9, 4, 12], b: [-2, 1, 0], fov: 40, x: 0, y: 0, z: 1}); sahneye('disli', {murekkep: '#ffd08a', nokta: [.9, .45]}); A.sec(-1); muzik.basla(4, 1); if (ac >= 0) setTimeout(() => sec(ac), 900); return () => { A.sec(-1); muzik.dur(); say({sn: Math.min(3600, Math.round((performance.now() - t0.current) / 1000))}); hemenKaydet(); }; }, []);
  const sec = useCallback(i => { ses.disli(); setTam(false); setQ(null); setS(i); A.sec(i); kaydir(i >= 0, 1.4, 540); }, []);
  useEffect(() => { const g = e => { if (e.key === 'Escape') { if (q) { setQ(null); kaydir(true, 1.2, 540); } else if (s >= 0) sec(-1); else git('kure'); } }; addEventListener('keydown', g); return () => removeEventListener('keydown', g); }, [s, q]);
  // dişliye tıklayınca aç
  useEffect(() => { if (s >= 0) return; const c = motor.tuval, bul = e => { let b = -1, en = 1e9; const S = motor.al('disli'); A.govde.forEach((g, i) => { const v = g.position.clone().project(S.kamera), u = g.position.clone().setX(g.position.x + A.R[i]).project(S.kamera), x = (v.x * .5 + .5) * innerWidth, y = (.5 - v.y * .5) * innerHeight, r = Math.abs(u.x - v.x) * .5 * innerWidth, f = Math.hypot(e.clientX - x, e.clientY - y); if (f < r + 6 && f < en) { en = f; b = i; } }); return b; }, m = e => { c.style.cursor = bul(e) >= 0 ? 'pointer' : ''; }, t = e => { const i = bul(e); if (i >= 0) sec(i); }; c.addEventListener('pointermove', m); c.addEventListener('click', t); return () => { c.style.cursor = ''; c.removeEventListener('pointermove', m); c.removeEventListener('click', t); }; }, [s]);
  const soru = i => { const x = nextDrill(depo.al(), rng(tohumAl()), DISLI[i].sk.length > 1 ? son.current.slice(-1) : [], k => DISLI[i].sk.includes(k.id)) || nextDrill(depo.al(), rng(tohumAl()), [], k => DISLI[i].sk.includes(k.id)); son.current.push(x.skill); return x; };
  const dov = () => { kaydir(false, 1.2, 0, .19); seri.current = 0; setQ({n: 0, x: soru(s)}); };
  const cevap = ok => { const eski = doluluk(depo.al(), s), yeni = Math.max(0, Math.min(1, +(eski + (ok ? 1 / DIS : -.5 / DIS)).toFixed(3))); depo.yaz(v => ({disli: {...v.disli, [s]: eski >= 1 ? 1 : yeni}})); if (ok) { seri.current++; muzik.katman(Math.min(5, 1 + Math.floor(seri.current / 2))); ses.disli(); A.vur(s); } else { seri.current = 0; muzik.katman(1); } if (eski < 1) A.dolulukAyar(s, yeni, true); };
  const ileri = () => { if (doluluk(depo.al(), s) >= 1 && !tam && q.bas < 1) { setQ(null); setTam(true); ses.zafer(); ses.gurle(1.4); sars(1, .7); kaydir(true, 1.4, 540); return; } setQ({n: q.n + 1, x: soru(s), bas: q.bas}); };
  const D = s >= 0 ? DISLI[s] : null, X = s >= 0 ? ATOLYE[s] : null, o = s >= 0 ? doluluk(d, s) : 0;
  return <>{s < 0 && <><motion.header className="ustsol" initial={{opacity: 0, x: -30}} animate={{opacity: 1, x: 0, transition: {delay: .6}}}><h1>Dişli odası</h1><p>{bit === 14 ? 'Zincir tamam. Dünya bu makineyle dönüyor.' : bit ? `${bit} dişli dönüyor. Zincir “${DISLI[sr].ad}” dişlisinde duruyor.` : 'Bu makine dünyayı çeviriyordu. Dişleri sökülmüş. Her doğru cevap bir diş dövüyor.'}</p>{sr >= 0 && <div style={{marginTop: 16}}><Dg bas onClick={() => sec(sr)}>{DISLI[sr].ad}</Dg></div>}</motion.header>{DISLI.map((x, i) => <Etiket key={i} i={i} ad={x.ad} o={doluluk(d, i)} sir={i === sr} A={A} bas={() => sec(i)} />)}</>}
    <div className="sahne3"><AnimatePresence mode="popLayout">{D && !q && <Evrak key={'d' + s + tam}><div className="bant"><span><b>{s + 1}. dişli</b></span><span className="disCiz" role="img" aria-label={`${Math.round(o * DIS)} / ${DIS} diş`}>{Array.from({length: DIS}, (_, i) => <i key={i} className={i < Math.round(o * DIS) ? 'v' : ''} />)}</span></div>
      <h2 style={{marginBottom: 6}}>{D.ad}</h2>{tam ? <div className="ak" style={{position: 'relative'}}><p>Bütün dişler yerinde. {sr === s + 1 ? 'Zincir bir sonraki dişliye uzandı.' : sr < 0 ? 'Son dişli de tamam. Makine dünyayı döndürüyor.' : `Zincirin dönmesi için “${DISLI[sr]?.ad}” dişlisi de gerek.`}</p><p className="el" style={{color: 'var(--bordo)', marginTop: 14}}>{D.akil}</p><div style={{height: 150, position: 'relative'}}><Damga yazi="Yerinde" alt={D.ad} w={230} don={-7} gecik={.4} stil={{left: 60, top: 26}} sar={() => { sars(.6, .4); }} /></div></div>
        : <><p>{D.neden}</p><div className="ak"><div className="atol"><X key={s} /></div><div className="orn">{D.or.map(([a, b], i) => <span key={i}><Tex t={a} /><i>→</i><b><Tex t={b} /></b></span>)}</div><p className="el" style={{color: 'var(--bordo)', marginTop: 10}}>{D.akil}</p></div></>}
      <div className="dip">{tam ? <><Ana onClick={() => sr >= 0 ? sec(sr) : sec(-1)}>{sr >= 0 ? `Sıradaki: ${DISLI[sr].ad}` : 'Makineyi izle'}</Ana><button className="bag" onClick={() => sec(-1)}>Bütün makine</button></> : <><Ana onClick={() => { dov(); setQ(x => ({...x, bas: o})); }}>{o >= 1 ? 'Dişleri parlat' : o > 0 ? 'Dövmeye devam' : 'Dişleri döv'}</Ana><span className="kck soluk">{o >= 1 ? 'Tamam, istersen hızını artır.' : `${DIS - Math.floor(o * DIS)} diş eksik. Yanlış cevap yarım diş götürür.`}</span></>}</div></Evrak>}</AnimatePresence></div>
    <AnimatePresence mode="popLayout">{q && <HizSor key={q.n} q={q.x} sira={seri.current} tepki={cevap} bitti={ileri} />}</AnimatePresence>
    {q && <div className="dsay"><b>{D.ad}</b><span className="disCiz">{Array.from({length: DIS}, (_, i) => <i key={i} className={i < Math.round(o * DIS) ? 'v' : ''} />)}</span></div>}
    <div className="vkc"><button className="bag2" onClick={() => q ? (setQ(null), kaydir(true, 1.2, 540)) : s >= 0 ? sec(-1) : git('kure')}>{q ? 'Atölyeye dön' : s >= 0 ? 'Bütün makine' : 'Haritaya dön'} <kbd>Esc</kbd></button></div></>;
}
function Etiket({i, ad, o, sir, A, bas}) { const r = useRef(); useEffect(() => { const S = motor.al('disli'), v = A.govde[i].position.clone(); v.z = .35; return motor.etiketle(r.current, v, {sahne: S}); }, [i]); return <button ref={r} className={'dsE ' + (o >= 1 ? 'v' : sir ? 's' : '')} style={{visibility: 'hidden'}} onClick={bas}><span>{ad}<small>{o >= 1 ? 'dönüyor' : o > 0 ? `${Math.round(o * DIS)}/${DIS}` : ''}</small></span></button>; }
