// Tekrar kullanılan soru öğeleri: masaya dağıtılan formül kartları, bantlı hız sorusu, tek kutulu cevap
import {useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence, gsap, Evrak, Ana, Dg, Damga, giyos, useTus, useSigdir, sicrat} from './parca.jsx';
import {Tex, Metin} from './tex.jsx';
import {BY_ID, benzer, sorusu, kitapta, BOLUM} from '../veri/kartlar.js';
import {logosTex, HATA} from '../formup/lib/drills.js';
import {bosPar} from '../mat/yazim.js';
import {isCorrect, parseAnswer} from '../formup/lib/answer.js';
import {rng, shuffle} from '../formup/lib/util.js';
import {depo, kartNotu, drillNotu, tohumAl} from '../depo.js';
import {ses, muzik} from '../ses.js';
import {sars} from './yonetmen.js';

/** "~" ile başlayan düz yazı, gerisi TeX */
export const Yazi = ({t, d}) => !t ? null : t[0] === '~' ? <span style={{whiteSpace: 'normal'}}><Metin t={t.slice(1)} /></span> : <Tex t={t} d={d} />;
export const Formul = ({c, r = c.r, l = c.l}) => { const duz = [l, r].some(x => x?.[0] === '~'); return duz ? <span className="fduz"><Yazi t={l} /> {c.o && <Tex t={c.o === ':' ? '\\colon' : c.o} />} <Yazi t={r} /></span> : <Tex t={`${l || ''}${c.o === ':' ? '\\colon\\ ' : (c.o || '') + ' '}${r || ''}`} d />; };
export const kitapYeri = c => kitapta(c) ? (c.bk && c.bk !== '0.0' ? `Kitapçıkta, bölüm ${c.bk}` : 'Kitapçığın ilk sayfasında') : c.track === 'temel' ? 'Temel bilgi, kitapçıkta yok' : 'Kitapçıkta yok, akılda duracak';

/* ---------- masaya dağıtılan kart ---------- */
const SIRT = giyos({R: 96, a: .22, b: 22, k: 1, cx: 150, cy: 75, kat: 14});
export function MKart({i, children, durum, sec, bas, uzun}) {
  const ic = useRef(), kut = useSigdir(uzun); const ok = durum === 'd', y = durum === 'y', g = durum === 'g', yon = i % 2 ? 1 : -1, eg = [-1.6, 1.1, 1.4, -.9][i % 4];
  const izle = e => { const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, z = (e.clientY - r.top) / r.height - .5; ic.current.style.setProperty('--ry', x * 13 + 'deg'); ic.current.style.setProperty('--rx', -z * 15 + 'deg'); ic.current.style.setProperty('--px', (x + .5) * 100 + '%'); ic.current.style.setProperty('--py', (z + .5) * 100 + '%'); }, birak = () => { ic.current?.style.setProperty('--ry', '0deg'); ic.current?.style.setProperty('--rx', '0deg'); };
  return <motion.button className={'mkart ' + (ok ? 'ok' : y ? 'yn' : '')} style={{zIndex: ok ? 5 : 1}} disabled={!!durum || !bas} onClick={bas} onPointerMove={izle} onPointerLeave={birak} aria-label={`Kart ${i + 1}`}
    initial={{y: -330, x: -yon * 130, rotate: yon * 38, rotateY: 180, opacity: 0, scale: .7}} exit={{y: 240, opacity: 0, rotate: yon * 16, transition: {duration: .38, delay: i * .03}}}
    animate={y ? {rotateY: 180, y: 46, x: yon * 260, rotate: yon * 28, opacity: 0, scale: .9, transition: {duration: .75, ease: [.5, 0, .7, .3]}} : g ? {y: 130, opacity: 0, rotate: yon * 9, rotateY: 0, transition: {duration: .5, delay: i * .04}} : ok ? {y: -10, x: 0, rotate: 0, rotateY: 0, scale: 1.055, opacity: 1, transition: {type: 'spring', stiffness: 260, damping: 17}} : {y: 0, x: 0, rotate: eg, rotateY: 0, opacity: 1, scale: 1, transition: {type: 'spring', stiffness: 95, damping: 14.5, delay: .12 + i * .085}}}>
    <span className="on" ref={ic}><i className="par" /><b className="no">{i + 1}</b><span className="fr" ref={kut}>{children}</span>{ok && <Damga yazi="Doğru" w={96} don={-10} stil={{right: 8, bottom: 6}} r="var(--yesil)" />}</span>
    <span className="arka"><svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><path d={SIRT} fill="none" stroke="#f3c9d2" strokeOpacity=".5" strokeWidth=".7" /></svg></span></motion.button>;
}
/** Tek kutuya yazılan cevap: iki hak, ikincisinden sonra çözüm */
export function Cevap({gen, bitti, ipucu, sinav, dugme = 'Dene'}) {
  const [v, setV] = useState(''), [hal, setHal] = useState(null), n = useRef(0), k = useRef(), t0 = useRef(performance.now()); useEffect(() => { const z = setTimeout(() => k.current?.focus(), 420); return () => clearTimeout(z); }, []);
  const dene = () => { if (hal === 'd' || hal === 'a') return; if (!Number.isFinite(parseAnswer(v))) { setHal('sayi'); ses.tik(.6); return; } n.current++; const sn = (performance.now() - t0.current) / 1000; if (isCorrect(v, gen)) { setHal('d'); ses.dogru(2); const r = k.current.getBoundingClientRect(); sicrat(r.left + 40, r.top + 20, '#1d6b4f', 14); bitti(n.current === 1, sn, n.current); } else if (n.current < 2) { setHal('y'); ses.yanlis(); gsap.fromTo(k.current, {x: 0}, {keyframes: {x: [0, -10, 8, -5, 3, 0]}, duration: .4}); k.current.select(); } else { setHal('a'); ses.yanlis(); bitti(false, sn, n.current); } };
  return <div className="cvp"><p style={{fontSize: 18, lineHeight: 1.5}}><Metin t={sinav ? gen.qe : gen.q} en={sinav} /></p>
    <div className={'kutu ' + (hal || '')}><input ref={k} value={v} inputMode="decimal" aria-label="Cevabın" placeholder="Cevap" disabled={hal === 'd' || hal === 'a'} onChange={e => { setV(e.target.value.replace(/[^\d.,/\-−+]/g, '')); if (hal === 'y' || hal === 'sayi') setHal(null); }} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); dene(); } }} />{gen.unit && <span>{gen.unit}</span>}{hal !== 'd' && hal !== 'a' && <button className="gn" onClick={dene}>{dugme} ↵</button>}</div>
    <AnimatePresence mode="wait">{hal && hal !== 'd' && <motion.p key={hal} className="el" style={{color: 'var(--kalem)', marginTop: 8}} initial={{opacity: 0, y: 6}} animate={{opacity: 1, y: 0}}>{hal === 'sayi' ? 'Bir sayı yaz. Kesir de olur: 3/4.' : hal === 'y' ? <>Henüz değil. {ipucu ? <Metin t={ipucu} /> : 'Bir kez daha bak.'}</> : <>Cevap <Tex t={gen.tex} />. Yarın başka sayılarla yine gelecek.</>}</motion.p>}</AnimatePresence></div>;
}
/* ---------- kart ---------- */
export function Ogret({c, bant, sor, dugme = 'Şimdi sor', yan}) { const k = useSigdir(c.id); return <Evrak>{bant}<h2 className="bs" style={{marginBottom: 3, fontSize: c.n.length > 30 ? 27 : 33}}><Metin t={c.n} /></h2><div className="bs" style={{'--i': 1, fontFamily: 'var(--bas)', fontStyle: 'italic', fontSize: 18, color: 'var(--mur2)'}}><Metin t={c.ne} en /></div>
  <div className="ak"><div className="adk bs" style={{'--i': 2, fontSize: 24, margin: '16px 0 14px'}} ref={k}><Formul c={c} /></div>
    <dl className="ogr"><div className="bs" style={{'--i': 3}}><dt>Ne zaman</dt><dd><Metin t={c.use} /></dd></div><div className="bs" style={{'--i': 4}}><dt>Neden</dt><dd><Metin t={c.w} /></dd></div><div className="bs" style={{'--i': 5}}><dt>Örnek</dt><dd><Metin t={c.e} /></dd></div>{c.k && <div className="bs" style={{'--i': 6}}><dt>Harfler</dt><dd><Metin t={c.k} /></dd></div>}</dl>
    {c.h && <p className="el bs" style={{'--i': 7, color: 'var(--bordo)', marginTop: 12}}><Metin t={c.h} /></p>}</div>
  <div className="dip"><Ana onClick={sor}>{dugme}</Ana>{yan || <span className="kck soluk">{kitapYeri(c)}</span>}</div></Evrak>; }
/** bitti({id, g, ok, sn, tip}) */
export function KartSor({id, bant, bitti, tepki, tip: zorla}) {
  const c = BY_ID[id], once = useRef(depo.al().kart[id]).current, [ogr, setOgr] = useState(!once), t0 = useRef(performance.now()), yan = useRef(0), [ip, setIp] = useState(false), [sec, setSec] = useState([]), [son, setSon] = useState(null);
  const q = useMemo(() => { const r = rng(tohumAl()), sy = (once?.reps || 0) >= 2 && r() < .45 ? sorusu(id, tohumAl(), Math.min(3, 1 + Math.floor((once?.reps || 0) / 3))) : null; const tip = zorla || (sy ? 'uygula' : r() < .5 ? 'hangi' : 'dogru'); if (tip === 'uygula') return {tip, gen: sy || sorusu(id, tohumAl())}; return tip === 'hangi' ? {tip, S: shuffle([c, ...benzer(id, r)], r).map(x => ({c: x, ok: x.id === id}))} : {tip, S: shuffle([{c, r: c.r, ok: true}, ...c.x.slice(0, 3).map(x => ({c, r: x}))], r)}; }, [id]);
  useEffect(() => { if (!ogr) t0.current = performance.now(); }, [ogr]);
  const kapat = (ok, sn) => { const n = !ok ? 1 : ip ? 2 : once && sn < 9 ? 4 : 3; setSon({ok, n, sn}); kartNotu(id, n); tepki?.(ok); };
  const bas = i => { if (son || sec.includes(i) || ogr || !q.S) return; const x = q.S[i]; setSec([...sec, i]); if (x.ok) { ses.damga(); sars(.35, .3); muzik.ekle(); kapat(!yan.current, (performance.now() - t0.current) / 1000); } else { yan.current++; ses.yanlis(); tepki?.(false, true); } };
  useTus(e => { const i = +e.key - 1; if (q.S && i < q.S.length) bas(i); }, ['1', '2', '3', '4']);
  if (ogr) return <Ogret c={c} bant={bant} sor={() => setOgr(false)} />;
  const ygn = sec.filter(i => q.S && !q.S[i].ok);
  return <><Evrak key="soru">{bant}
    <div className="kck soluk bs">{q.tip === 'hangi' ? 'Bu durumda hangi formül?' : q.tip === 'dogru' ? 'Kartlardan yalnız biri doğru' : 'Şimdi kullan'}</div>
    {q.tip === 'hangi' && !son ? <p className="bs" style={{'--i': 1, fontSize: 20, lineHeight: 1.42, marginTop: 8, fontWeight: 500}}><Metin t={c.q} /></p> : <><h2 className="bs" style={{'--i': 1, margin: '4px 0 3px', fontSize: c.n.length > 30 ? 27 : 33}}><Metin t={c.n} /></h2><div style={{fontFamily: 'var(--bas)', fontStyle: 'italic', fontSize: 18, color: 'var(--mur2)'}}><Metin t={c.ne} en /></div></>}
    <div className="ak">{q.tip === 'uygula' && <div style={{marginTop: 18}}><Cevap gen={q.gen} ipucu={c.h || c.use} bitti={(ok, sn) => kapat(ok, sn)} /></div>}
      {q.tip === 'dogru' && !son && <p style={{marginTop: 16}}><Metin t={c.use} /></p>}
      <AnimatePresence>{ip && !son && <motion.p className="ipk" initial={{opacity: 0, x: -10}} animate={{opacity: 1, x: 0}}><Metin t={c.h || c.use} /></motion.p>}
        {!son && ygn.length > 0 && <motion.p key={'y' + ygn.length} className="el" style={{color: 'var(--kalem)', marginTop: 14}} initial={{opacity: 0, y: 8}} animate={{opacity: 1, y: 0}}>{q.tip === 'hangi' ? <>O kart başka bir şey: <Metin t={q.S[ygn.at(-1)].c.n.toLocaleLowerCase('tr')} />.</> : 'O kart sahte. Birim ve işaretlere bak.'}</motion.p>}
        {son && <motion.dl className="ogr" initial={{opacity: 0, y: 12}} animate={{opacity: 1, y: 0, transition: {delay: .25}}}>{q.tip === 'uygula' && <div><dt>Formül</dt><dd><Formul c={c} /></dd></div>}<div><dt>Neden</dt><dd><Metin t={c.w} /></dd></div><div><dt>Örnek</dt><dd><Metin t={c.e} /></dd></div></motion.dl>}</AnimatePresence></div>
    <div className="dip">{son ? <><Ana onClick={() => bitti({id, g: son.n, ok: son.ok, sn: son.sn, tip: q.tip})}>Devam</Ana><span className="kck soluk">{donus(id)}</span></> : <><Dg mini onClick={() => setIp(true)} disabled={ip}>İpucu</Dg>{q.S && <span className="kck soluk">Kartı seç ya da 1–4’e bas.</span>}</>}</div></Evrak>
    {q.S && <div className="masa"><AnimatePresence>{q.S.map((x, i) => <MKart key={i} i={i} uzun={i + id} bas={() => bas(i)} durum={sec.includes(i) ? (x.ok ? 'd' : 'y') : son ? 'g' : null}>{q.tip === 'hangi' ? <Formul c={x.c} /> : <Formul c={c} r={x.r} />}</MKart>)}</AnimatePresence></div>}</>;
}
const donus = id => { const p = depo.al().kart[id]; if (!p) return ''; const g = Math.max(0, Math.round((p.due - Date.now()) / 864e5)); return g < 1 ? 'Bu kart yarın yine gelir.' : g < 14 ? `Bu kart ${g} gün sonra gelir.` : `Bu kart ${Math.round(g / 7)} hafta sonra gelir.`; };

/* ---------- bantlı hız sorusu ---------- */
const UST = {'²': '^{2}', '³': '^{3}', '₁': '_{1}', '₂': '_{2}', 'ₙ': '_{n}', '₃': '_{3}'};
const duzTex = s => String(s).replace(/−/g, '-').replace(/×/g, '\\times ').replace(/÷/g, '\\div ').replace(/·/g, '\\cdot ').replace(/⟹/g, '\\ \\Rightarrow\\ ').replace(/√\(([^)]*)\)/g, '\\sqrt{$1}').replace(/√(\d+)/g, '\\sqrt{$1}').replace(/π/g, '\\pi ').replace(/°/g, '^{\\circ}').replace(/≤/g, '\\le ').replace(/≥/g, '\\ge ').replace(/[²³₁₂₃ₙ]/g, h => UST[h]).replace(/\b(sin|cos|tan|log)(?=[(\s]|$)/g, '\\$1 ').replace(/(\d),(\d)/g, '$1{,}$2').replace(/([A-Za-zçğıöşüÇĞİÖŞÜ]{2,})/g, (m, _, i, t) => t[i - 1] === '\\' || /^(times|div|cdot|Rightarrow|sqrt|pi|circ|le|ge|sin|cos|tan|log)$/.test(m) ? m : `\\text{ ${m} }`).replace(/\?/g, '\\,?');
const onar = t => t.replace(/\\log\s*\{\}\^\{\}(\d+)\(/g, '\\log_{$1}(').replace(/(^|[=+\-(\s])1(?=\{x\}|x)/g, '$1').replace(/\ba_/g, 'u_').replace(/(\\Rightarrow\\\s*)a(\d+)/g, '$1u_{$2}');
export function parcaTex(p) { let ilk = true; const ic = p => { if (p == null) return ''; if (Array.isArray(p)) return p.map(ic).join(''); const bas = ilk; ilk = false; if (typeof p !== 'object') { const s = bosPar(String(p), bas); return s.includes('\n') ? `\\begin{cases}${s.split('\n').map(duzTex).join('\\\\')}\\end{cases}` : duzTex(s); } if (p.k === 'kesir') return `\\dfrac{${ic(p.p)}}{${ic(p.q)}}`; if (p.k === 'us') return `${/^\s*$/.test(p.t) ? '{}' : `{${ic(p.t)}}`}^{${ic(p.u)}}`; if (p.k === 'kok') return `\\sqrt{${ic(p.i)}}`; return ''; }; return onar(ic(p)); }
const uDizi = s => s.replace(/a(?=[₁₂₃ₙ])/g, 'u');
/** Çözüm satırı: "sonuç:" önekini ayır, uzun cümleleri düz yazı bırak */
export const Satirim = ({t, buyuk}) => { let s = bosPar(uDizi(String(t))), on = ''; const m = s.match(/^sonuç:\s*(.*)$/i); if (m) { on = 'Sonuç: '; s = m[1]; } const kel = (s.match(/[a-zçğıöşü]{3,}/gi) || []).filter(k => !/^(sin|cos|tan|log|sqrt|ebob|ekok)$/i.test(k)).length; if (kel > 1) return <span>{on}{s.replace(/\*/g, '·').replace(/-/g, '−')}</span>; const x = kel || /ebob|ekok/i.test(s) ? duzTex(s) : logosTex(s); return <span>{on}<Tex t={buyuk ? x.replace(/\\frac/g, '\\dfrac') : x} /></span>; };
/** bitti(ok, ms). Doğruysa kendiliğinden ilerler. */
export function HizSor({q, bitti, sira, tepki}) {
  const avi = q.task === 'hataAvi', S = useMemo(() => avi ? q.L.satirlar.map((x, i) => ({t: x, ok: i === q.L.bozukIdx})) : q.src === 'speed' ? q.opts : q.L.secenekler.map(o => ({m: o.metin, ok: o.dogru, tur: o.tur})), [q]);
  const [s, setS] = useState(null), t0 = useRef(performance.now()), bnt = useRef(), sr = useRef(), kut = useSigdir(q.hash || q.key); const bek = useRef();
  useEffect(() => { ses.daktilo(); const t = gsap.fromTo(bnt.current, {'--kal': 1}, {'--kal': 0, duration: q.sec, ease: 'none', delay: .5}); sr.current = t; const g = setInterval(() => { if (!t.paused() && t.progress() > .75 && t.progress() < 1) ses.tik(.5); }, 1000); return () => { t.kill(); clearInterval(g); clearTimeout(bek.current); }; }, []);
  const bas = i => { if (s) return; const ms = performance.now() - t0.current, ok = !!S[i].ok; sr.current?.pause(); setS({i, ok, ms}); drillNotu(q, ok, ms); tepki?.(ok); if (ok) { ses.dogru(Math.min(4, sira || 0)); bek.current = setTimeout(() => bitti(true, ms), 980); } else ses.yanlis(); };
  useTus(e => { const i = +e.key - 1; if (i < S.length) bas(i); }, ['1', '2', '3', '4', '5', '6']);
  const dog = S.findIndex(x => x.ok), acik = s && !s.ok && (q.src === 'speed' ? S[s.i].why : avi ? null : HATA[S[s.i].tur]?.aciklama);
  return <motion.div className="hiz" exit={{opacity: 0, transition: {duration: .25}}}>
    <motion.div className="bnt" ref={bnt} initial={{x: '105%'}} animate={{x: '0%'}} exit={{x: '-110%', transition: {duration: .38, ease: [.6, 0, .9, .4]}}} transition={{type: 'spring', stiffness: 90, damping: 17}}><div className="kagit"><div className="ic2">{(q.src === 'logos' ? q.L.talimat : q.q.replace(/\$[^$]*\$/g, '').trim()) && <span className="tal">{q.src === 'logos' ? (avi ? 'Bu çözümde bir satır bozuk. Hangisi?' : q.L.talimat) : null}</span>}<div className="srx" ref={kut}>{q.src === 'speed' ? <Metin t={q.q.replace(/\$([^$]+)\$/g, (_, m) => '$\\displaystyle ' + m + '$')} /> : <Tex t={parcaTex(q.L.parcalar)} d />}</div></div></div><div className="yirtik" /></motion.div>
    <div className={'biletler ' + (avi ? 'avi' : '')}>{S.map((x, i) => <motion.button key={i} className={'bilet ' + (s ? (x.ok ? 'd' : i === s.i ? 'y' : 'sn') : '')} disabled={!!s} onClick={() => bas(i)} initial={{y: 90, opacity: 0, rotate: i % 2 ? 4 : -4}} animate={{y: 0, opacity: 1, rotate: 0}} exit={{y: 60, opacity: 0}} transition={{delay: .16 + i * .05, type: 'spring', stiffness: 210, damping: 19}}><kbd>{i + 1}</kbd><span>{avi ? <Satirim t={x.t.i} /> : x.t ? <Tex t={x.t} /> : <Tex t={logosTex(x.m)} />}</span></motion.button>)}</div>
    <AnimatePresence>{s && !s.ok && <motion.div className="hacik" initial={{y: 60, opacity: 0}} animate={{y: 0, opacity: 1}} transition={{type: 'spring', stiffness: 170, damping: 20, delay: .15}}><div><p>{acik ? <Metin t={/[.?!]$/.test(acik) ? acik : acik + '.'} /> : avi ? <>Bozuk satır {dog + 1}. satırdı. Doğrusu: <Satirim t={q.L.adimlar[Math.min(dog, q.L.adimlar.length - 1)]?.i || ''} /></> : q.yol?.length ? 'Yol şöyle:' : 'Adımları yan yana koy: kayma tek yerde.'}</p>{q.yol?.length > 0 && <ol className="adm">{q.yol.slice(0, 5).map(([t, a], i) => <motion.li key={i} initial={{opacity: 0, x: -14}} animate={{opacity: 1, x: 0, transition: {delay: .4 + i * .32}}}><span><Tex t={t.replace(/\\frac/g, '\\dfrac')} /></span><small>{a || '\u00a0'}</small></motion.li>)}</ol>}{q.L?.adimlar && !avi && <ol className="adm">{q.L.adimlar.slice(0, 4).map((x, i) => <motion.li key={i} initial={{opacity: 0, x: -14}} animate={{opacity: 1, x: 0, transition: {delay: .4 + i * .32}}}><Satirim t={x.i} buyuk /><small>{x.a || '\u00a0'}</small></motion.li>)}</ol>}</div><Ana onClick={() => bitti(false, s.ms)}>Devam</Ana></motion.div>}</AnimatePresence>
    {s?.ok && <motion.div className="hsn" initial={{scale: 2, opacity: 0, rotate: 8}} animate={{scale: 1, opacity: 1, rotate: -6}} transition={{type: 'spring', stiffness: 300, damping: 16}}>{(s.ms / 1000).toLocaleString('tr-TR', {maximumFractionDigits: 1})} sn</motion.div>}
  </motion.div>;
}
