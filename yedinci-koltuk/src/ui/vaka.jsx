// Vaka oynatıcı: film, keşif, belge, itiraz, ad, çözüm, imza, sınav ve vize
import {useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence, gsap, Evrak, Dg, Ana, Surgu, Anahtar, Damga, Alty, Akan, useTus, useIsPresent, sicrat, giyos, useSigdir} from './parca.jsx';
import {Tex, Metin, Morf, texHtml} from './tex.jsx';
import {Karalama} from './karalama.jsx';
import {Satir, useLambaTusu, KIS} from './satir.jsx';
import {VAKA, VAKALAR, yuvaTex} from '../veri/vakalar.js';
import {SEHIR} from '../veri/sehirler.js';
import {SEZON} from '../veri/sezon.js';
import {soruUret, SORULAR} from '../veri/sorular.js';
import {sayiTex, trSayi} from '../mat/ifade.js';
import {motor, sahneye, api, kaydir, sars, onHazir, git, ekran, yerAdi} from './yonetmen.js';
import {depo, kartAc, tohumAl, say, kanitEkle, hemenKaydet} from '../depo.js';
import {ses, muzik} from '../ses.js';

const cagir = (f, ...a) => { try { const x = api(); if (x && f) return f(x, ...a); } catch (e) { console.error('sahne', e); } };
/** Belge başlığı: şehir, tarih ve adım çizgileri */
const Bant = ({v, i, n, sag}) => <div className="bant"><span><b>{v.yer}</b>{v.tarih ? ', ' + v.tarih : ''}</span>{sag || <span className="adimlar" role="img" aria-label={`Adım ${i} / ${n}`}>{Array.from({length: n}, (_, k) => <i key={k} className={k < i ? 'gec' : k === i ? 'bu' : ''} />)}</span>}</div>;

/* ---------- film ---------- */
export function Film({kare, bitti, gecilir = true, otomatik = true}) {
  const [i, setI] = useState(0), k = kare[i], cz = useRef(), sayac = useRef(), burada = useIsPresent(), acikMi = useRef(true); acikMi.current = burada;
  // ekran değişirken film bir süre daha ekranda durur: artık sahneye karışmasın
  const yol = useRef(ekran.al().rota), bitik = () => !acikMi.current || yerAdi(ekran.al().rota) !== yerAdi(yol.current);
  useEffect(() => { if (!burada) sayac.current?.kill(); }, [burada]);
  const ir = useRef(0); ir.current = i; const ileri = useCallback(() => { if (bitik()) return; ses.tik(1.3); if (ir.current + 1 >= kare.length) bitti(); else setI(ir.current + 1); }, [kare, bitti]);
  useEffect(() => { if (bitik()) return; cagir(k.f); k.ses && ses[k.ses]?.(); const sure = k.sure || 2.6 + k.s.length * .062 + (k.evrak ? 1.8 : 0); if (otomatik) { sayac.current = gsap.fromTo(cz.current, {scaleX: 0}, {scaleX: 1, duration: sure, ease: 'none', onComplete: ileri}); } return () => sayac.current?.kill(); }, [i]);
  useTus(ileri, ['Enter', ' ', 'ArrowRight']); useTus(() => i > 0 && setI(i - 1), ['ArrowLeft']);
  return <motion.div className={burada ? 'pe' : 'pe gider'} style={{position: 'fixed', inset: 0, zIndex: 3, cursor: 'pointer'}} onClick={ileri} initial={{opacity: 1}} exit={{opacity: 0, transition: {duration: .3}}}>
    <motion.div className="bant3 u" initial={{y: '-100%'}} animate={{y: 0}} exit={{y: '-100%'}} transition={{duration: .8, ease: [.3, .7, .2, 1]}} /><motion.div className="bant3 a" initial={{y: '100%'}} animate={{y: 0}} exit={{y: '100%'}} transition={{duration: .8, ease: [.3, .7, .2, 1]}} />
    <AnimatePresence>{k.evrak && <motion.div className="pusula" key="p" initial={{y: -260, x: '-50%', rotate: -14, opacity: 0}} animate={{y: 0, x: '-50%', rotate: -2.2, opacity: 1}} exit={{y: -120, x: '-50%', rotate: 9, opacity: 0}} transition={{type: 'spring', stiffness: 150, damping: 15}}><Morf t={k.evrak} /></motion.div>}</AnimatePresence>
    <AnimatePresence mode="wait">{k.ust && <motion.div className="fust" key={'u' + i} exit={{opacity: 0, transition: {duration: .25}}}>{k.ust}</motion.div>}</AnimatePresence>
    <div className="alty" key={i} aria-live="polite"><Alty s={k.s} /></div>
    <div className="devam"><span>{i + 1} / {kare.length}</span><span className="cz"><i ref={cz} style={{transform: 'scaleX(0)'}} /></span><span>Devam için tıkla</span></div>
    {gecilir && <button className="atla" onClick={e => { e.stopPropagation(); if (!bitik()) bitti(); }}>Filmi geç</button>}</motion.div>;
}
/* ---------- keşif ---------- */
function Kesif({a, bitti, bant}) {
  const [d, setD] = useState(() => a.denge.map(x => x.ilk)), iz = useRef(new Set([a.denge[0].ilk])), [ol, setOl] = useState(false), son = useRef(d); son.current = d;
  const degis = useCallback((i, v) => { const n = [...son.current]; n[i] = v; a.denge.forEach((x, j) => { if (x.sinir) n[j] = Math.min(n[j], x.sinir(n)); }); son.current = n; iz.current.add(n[0]); setD(n); cagir(a.uygula, n, i); if (a.hedef(n, iz.current.size)) setOl(o => { if (!o) { ses.dogru(2); muzik.ekle(); } return true; }); }, [a]);
  useEffect(() => { cagir(a.basla); cagir(a.uygula, d, undefined); }, []);
  // tuvali sürükleyerek de değişir
  useEffect(() => { const s = a.surukle; if (s == null) return; const c = motor.tuval; let t = null; const x = a.denge[s], ar = x.max - x.min; const b = e => { t = {x: e.clientX, v: son.current[s]}; c.setPointerCapture?.(e.pointerId); }, m = e => { if (!t) return; const f = (e.clientX - t.x) / innerWidth * 1.5 * ar * (x.ters ? -1 : 1); const v = +Math.min(x.max, Math.max(x.min, Math.round((t.v + f) / x.adim) * x.adim)).toFixed(6); if (v !== son.current[s]) { if (x.adim >= 1) ses.tik(); degis(s, v); } }, u = () => { t = null; }, w = e => { e.preventDefault(); const v = +Math.min(x.max, Math.max(x.min, son.current[s] + Math.sign(e.deltaY) * (x.ters ? -1 : 1) * Math.max(x.adim, ar / 90))).toFixed(6), q = +(Math.round(v / x.adim) * x.adim).toFixed(6); if (q !== son.current[s]) degis(s, q); }; c.style.cursor = 'ew-resize'; c.addEventListener('pointerdown', b); addEventListener('pointermove', m); addEventListener('pointerup', u); c.addEventListener('wheel', w, {passive: false}); return () => { c.style.cursor = ''; c.removeEventListener('pointerdown', b); removeEventListener('pointermove', m); removeEventListener('pointerup', u); c.removeEventListener('wheel', w); }; }, [a, degis]);
  const dur = a.durak?.reduce((e, x) => Math.abs(x[0] - d[0]) < Math.abs(e[0] - d[0]) ? x : e);
  return <><Evrak>{bant}<h2 className="bs">{a.baslik}</h2><p className="bs" style={{'--i': 1}}><Metin t={a.metin} /></p>
    <div className="ak"><div className="bs" style={{'--i': 2}}>{a.denge.map((x, i) => x.anahtar ? <Anahtar key={i} ad={x.ad} acik={d[i]} degis={v => degis(i, v)} /> : <Surgu key={i} ad={x.ad} min={x.min} max={x.sinir ? Math.max(x.min + x.adim, x.sinir(d)) : x.max} adim={x.adim} deger={d[i]} goster={x.goster} ters={x.ters} degis={v => degis(i, v)} />)}</div>
      <div className="oku bs" style={{'--i': 3}}>{a.okuma(d).map((o, i) => <div key={o.ad}><span>{o.ad}</span><span className={'dg2 ' + (o.kucuk ? 'kucuk' : '')}>{o.tex ? <Morf t={o.tex} sure={.45} /> : o.metin}</span></div>)}</div>
      {!ol && <div className="hdf"><Metin t={a.hedefMetin} /></div>}
      <AnimatePresence>{ol && <motion.div initial={{opacity: 0, height: 0}} animate={{opacity: 1, height: 'auto'}} style={{overflow: 'hidden'}}><div className="hdf ol">Buldun</div><p className="el" style={{marginTop: 9, color: 'var(--bordo)'}}><Metin t={a.sonra} /></p></motion.div>}</AnimatePresence></div>
    <div className="dip"><Ana disabled={!ol} onClick={bitti}>Devam</Ana>{!ol && a.surukle != null && <span className="kck soluk">Sahneyi sürükleyerek de olur.</span>}</div></Evrak>
    {dur && <AnimatePresence mode="popLayout"><motion.div className="duraklar" key={dur[1]} initial={{opacity: 0, y: 34, filter: 'blur(9px)'}} animate={{opacity: Math.abs(dur[0] - d[0]) < 1.1 ? 1 : .24, y: 0, filter: 'blur(0px)'}} exit={{opacity: 0, y: -34, filter: 'blur(9px)'}}>{dur[1]}</motion.div></AnimatePresence>}</>;
}
/* ---------- tahmin ---------- */
function Tahmin({a, bitti, bant, kod}) {
  const [s, setS] = useState([]), ok = a.serbest ? s.length > 0 : s.some(i => a.secenek[i].ok); useEffect(() => { cagir(a.f); }, []);
  const bas = (i, e) => { if (ok || s.includes(i)) return; const x = a.secenek[i]; setS([...s, i]); cagir(x.f); if (a.serbest) { ses.kalem(); depo.yaz(d => ({vaka: {...d.vaka, [kod]: {...d.vaka[kod], tahmin: i}}})); } else if (x.ok) { ses.dogru(1); kanitEkle(kod, s.length ? .3 : 1, s.length ? .7 : 0, .2); const r = e.currentTarget.getBoundingClientRect(); sicrat(r.left + 30, r.top + 24, '#1d6b4f', 12); } else ses.yanlis(); };
  return <Evrak>{bant}<h3 className="bs" style={{fontSize: 27, marginBottom: 14, color: 'var(--bordo)'}}><Metin t={a.soru} /></h3><div className="ak">{a.secenek.map((x, i) => { const g = s.includes(i); return <button key={i} disabled={ok && !g} aria-pressed={g} className={`sec bs ${g ? (a.serbest ? '' : x.ok ? 'd' : 'y') : ''} ${ok && !g ? 'sn' : ''}`} style={{'--i': i + 1}} onClick={e => bas(i, e)}><Metin t={x.t} />{g && !a.serbest && <motion.small initial={{opacity: 0, y: -4}} animate={{opacity: 1, y: 0}}><Metin t={x.n} /></motion.small>}</button>; })}{a.serbest && ok && <p className="el" style={{marginTop: 18, color: 'var(--bordo)'}}>Yazdım. Doğru olup olmadığını kendin göreceksin.</p>}</div><div className="dip"><Ana disabled={!ok} onClick={bitti}>{a.serbest ? 'Görelim' : 'Devam'}</Ana></div></Evrak>;
}
/* ---------- belge: eksiyi yerine koy ---------- */
function Belge({a, bitti, bant, v}) {
  const eksi = useRef(), [ol, setOl] = useState(false), kap = useSigdir(ol), [msg, setMsg] = useState(null), [yakin, setYakin] = useState(-1), n = useRef(0); useEffect(() => { cagir(a.f); }, []);
  const mh = {...SEZON[v.sezon].muhur, ...a.muhur}, t = yuvaTex(a.tex, i => ol ? (i === a.dogru ? `\\htmlClass{hata}{${mh.tex}}` : a.dolgu || '') : `\\htmlClass{yv}{${a.dolgu ? '\\boxed{\\,\\pm\\,}' : `\\boxed{${mh.bos}}`}}`);
  const enYakin = (x, y) => { let e = -1, u = 74; kap.current.querySelectorAll('[data-yuva]').forEach(q => { const r = q.getBoundingClientRect(), f = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2); if (f < u) { u = f; e = +q.dataset.yuva; } }); return e; };
  const koy = i => { if (ol || i < 0) return; if (i === a.dogru) { const r = kap.current.querySelector(`[data-yuva="${i}"]`).getBoundingClientRect(); setOl(true); setMsg(null); ses.damga(); sars(.7, .4); sicrat(r.left + r.width / 2, r.top + r.height / 2, '#5a0f27', 24); cagir(a.oldu); muzik.ekle(); kanitEkle(v.kod, n.current ? .3 : 1, n.current ? .7 : 0, .2); } else { n.current++; setMsg(a.hata[i]); cagir(a.dene?.[i]); ses.yanlis(); gsap.fromTo(kap.current, {x: 0}, {keyframes: {x: [0, -9, 8, -5, 3, 0]}, duration: .42}); } setYakin(-1); };
  return <Evrak>{bant}<h2 className="bs">{a.baslik}</h2><p className="bs" style={{'--i': 1}}><Metin t={a.metin} /></p>
    <div className={'blg bs ' + (yakin >= 0 ? 'yakn' : '')} style={{'--i': 2}} ref={kap} onClick={e => { const q = e.target.closest('[data-yuva]'); if (q) koy(+q.dataset.yuva); else koy(enYakin(e.clientX, e.clientY)); }}><style>{yakin >= 0 ? `.blg [data-yuva="${yakin}"]{color:#c8371b;filter:drop-shadow(0 0 6px rgba(200,55,27,.6))}` : ''}</style>{ol ? <Morf t={t} /> : <Tex t={t} />}</div>
    {!ol && <div className="tepsi"><motion.div ref={eksi} className={'eksi ' + (mh.yazi === '−' ? '' : 'yz')} data-y={mh.yazi} style={{'--yb': mh.yazi.length > 6 ? '13.5px' : mh.yazi.length > 4 ? '17px' : mh.yazi.length > 2 ? '22px' : mh.yazi.length > 1 ? '29px' : '42px'}} role="button" tabIndex={0} aria-label={`${mh.ad} mührü. Bir boşluğa sürükle ya da boşluğa tıkla.`} drag dragSnapToOrigin dragElastic={1} whileDrag={{scale: 1.16, rotate: -5, zIndex: 20}} whileHover={{scale: 1.05}} onDrag={(e, i) => setYakin(enYakin(i.point.x - scrollX, i.point.y - scrollY))} onDragEnd={(e, i) => koy(enYakin(i.point.x - scrollX, i.point.y - scrollY))} /><span className="kck soluk">{mh.i} doğru boşluğa sürükle. Boşluğa tıklasan da olur.</span></div>}
    <AnimatePresence mode="wait">{msg && <motion.p key={msg} className="el" style={{color: 'var(--kalem)', marginTop: 8}} initial={{opacity: 0, y: 8}} animate={{opacity: 1, y: 0}} exit={{opacity: 0}}><Metin t={msg} /></motion.p>}{ol && <motion.div key="s" className="blgs" initial={{opacity: 0, y: 8}} animate={{opacity: 1, y: 0, transition: {delay: .3}}}><p><Metin t={a.sonra} /></p><Damga yazi="Düzeltildi" w={138} don={-8} gecik={.35} stil={{position: 'static', flex: 'none'}} /></motion.div>}</AnimatePresence>
    <div className="dip"><Ana disabled={!ol} onClick={bitti}>Devam</Ana></div></Evrak>;
}
/* ---------- TI‑84 finans ekranı ---------- */
function Tvm({a, bitti, bant}) {
  const [z, setZ] = useState({...a.alan}), [msg, setMsg] = useState(null), ol = z[a.dogru] === -a.alan[a.dogru], [n, setN] = useState(null);
  const coz = f => { const i = f['I%'] / 100 / f['C/Y']; return Math.log(-f.FV / f.PV) / Math.log(1 + i) / f['P/Y'] * f['P/Y']; };
  const bas = k => { if (ol) return; if (k === a.coz) return; if (k === a.dogru) { setZ({...z, [k]: -z[k]}); ses.dogru(1); muzik.ekle(); cagir(a.oldu); setMsg(null); setTimeout(() => setN(coz({...z, [k]: -z[k]})), 550); } else { ses.yanlis(); setMsg(a.hata[k] || 'Bu satır doğru. Paranın yönüne bak: hangisi senden çıkıyor?'); } };
  return <Evrak>{bant}<h2 className="bs">{a.baslik}</h2><p className="bs" style={{'--i': 1}}><Metin t={a.metin} /></p><div className="ak"><div className="lcd bs" style={{'--i': 2}}>{Object.entries(z).map(([k, d]) => <button key={k} onClick={() => bas(k)} className={k === a.dogru && ol ? 'sc' : ''}><span>{k === a.coz && ol ? '▪' : '\u00a0'}{k}=</span><span>{d == null ? (n ? n.toFixed(6) : '0') : d < 0 ? '⁻' + -d : d}</span></button>)}<div style={{padding: '0 4px'}}>PMT:<span style={{background: '#1b2414', color: '#b9c7a2', padding: '0 4px'}}>END</span> BEGIN</div>
      {!ol && <motion.div style={{position: 'absolute', right: 14, top: 14, background: '#1b2414', color: '#b9c7a2', padding: '5px 10px'}} animate={{opacity: [1, 1, .15, 1]}} transition={{duration: 1.6, repeat: Infinity, times: [0, .6, .8, 1]}}>ERR: NO SIGN CHG</motion.div>}</div>
      {msg && <p className="el" style={{color: 'var(--kalem)'}}><Metin t={msg} /></p>}{ol && <motion.div initial={{opacity: 0}} animate={{opacity: 1, transition: {delay: .8}}}><p><Metin t={a.sonra} /></p>{n && <p style={{marginTop: 10, fontWeight: 600}}>N ≈ {trSayi(n, 1)}. Tam yıl istenirse 10. yılda 2000’i geçmiş olur.</p>}</motion.div>}</div><div className="dip"><Ana disabled={!ol} onClick={bitti}>Devam</Ana>{!ol && <span className="kck soluk">Yanlış satıra tıkla, işaretini değiştir.</span>}</div></Evrak>;
}
/* ---------- itiraz ---------- */
function Itiraz({a, bitti, bant}) {
  const [i, setI] = useState(-1), [ol, setOl] = useState(false), [msg, setMsg] = useState(null), t = useRef(), L = a.satirlar; useEffect(() => { cagir(a.f); return () => clearTimeout(t.current); }, []);
  const oku = k => { setI(k); if (k >= L.length) { setMsg(a.gec); ses.yanlis(); setI(-1); return; } ses.kagit(); t.current = setTimeout(() => oku(k + 1), k === 0 ? 2600 : 4200); };
  const bas = useCallback(() => { if (ol || i < 0) return; clearTimeout(t.current); cagir(x => x.tokmak(1)); ses.damga(); if (i === a.yanlis) { setOl(true); muzik.ekle(); } else { setMsg(i < a.yanlis ? a.erken : a.gec); setI(-1); } }, [i, ol]); useTus(bas, [' ']);
  return <Evrak>{bant}<h2 className="bs">{a.baslik}</h2><p className="bs" style={{'--i': 1}}><Metin t={a.metin} /></p><div className="ak"><div className="itr">{L.slice(0, (ol ? a.yanlis : i) + 1).map((s, k) => <motion.div key={k + (ol ? 'o' : '')} initial={{opacity: 0, clipPath: 'inset(0 100% 0 0)'}} animate={{opacity: 1, clipPath: 'inset(0 0% 0 0)'}} transition={{duration: ol ? 0 : 1.1}} style={{color: ol && k === a.yanlis ? 'var(--kalem)' : ''}}><Tex t={(k ? '=' : '') + s} /></motion.div>)}</div>{msg && !ol && <p className="el" style={{color: 'var(--kalem)'}}><Metin t={msg} /></p>}{ol && <p><Metin t={a.sonra} /></p>}</div>
    <div className="dip" style={{paddingBottom: 6}}>{ol ? <Ana onClick={bitti}>Satırı düzelt</Ana> : i < 0 ? <Ana onClick={() => { setMsg(null); oku(0); }}>{msg ? 'Baştan okut' : 'Avukatı dinle'}</Ana> : <button className="itrz" onClick={bas}>İtiraz!</button>}</div></Evrak>;
}
/* ---------- kavramın adı ---------- */
function Ad({a, bitti, bant}) { const kut = useSigdir(a.tex); useEffect(() => { cagir(a.f); if (a.kart) kartAc([a.kart]); }, []);
  return <Evrak>{bant}<div className="kck soluk bs">Az önce keşfettiğin şeyin adı</div><h2 className="bs" style={{'--i': 1, marginBottom: 2}}>{a.tr}</h2><div className="bs" style={{'--i': 2, fontFamily: 'var(--bas)', fontStyle: 'italic', fontSize: 20, color: 'var(--mur2)'}}>{a.en}</div>
    <div className="ak"><div className="adk" ref={kut}>{a.tex.split('\\qquad').map((t, i) => <motion.span key={i} initial={{opacity: 0, scale: 1.25, filter: 'blur(8px)'}} animate={{opacity: 1, scale: 1, filter: 'blur(0px)'}} transition={{delay: .45 + i * .2, type: 'spring', stiffness: 160, damping: 17}}><Tex t={t} d /></motion.span>)}{a.kosul && <span style={{fontSize: 16}} className="soluk"><Tex t={a.kosul} /></span>}</div>
      {a.parca.map((p, i) => <div className="prc bs" style={{'--i': i + 5}} key={i}><Tex t={p.tex} /><span><Metin t={p.m} /></span></div>)}
      <p className="kck bs" style={{'--i': 9, marginTop: 14}}>{a.kitap ? <><b>Kitapçıkta var.</b> Bölüm {a.kitap}. Sınavda sayfayı açman yeter; ne zaman kullanacağını bilmek sende.</> : <Metin t={a.not || 'Kitapçıkta yok.'} />}</p></div>
    <div className="dip"><Ana onClick={bitti}>Devam</Ana>{a.kart && <span className="kck soluk">Kitapçık destene eklendi.</span>}</div></Evrak>;
}
/* ---------- çözülmüş örnek ---------- */
function Cozum({a, bitti, bant}) { const [i, setI] = useState(0), s = a.satirlar[i], son = i === a.satirlar.length - 1, kut = useSigdir(i); useEffect(() => { if (i === 0) cagir(a.f); cagir(s.f); ses.kalem(); }, [i]);
  return <Evrak>{bant}<div className="kck soluk">Önce izle</div><p style={{fontSize: 17.5, marginTop: 4}}><Metin t={a.soru} /></p><div className="ak"><div className="czl"><div style={{minHeight: 8}}>{a.satirlar.slice(0, i).map((x, k) => <motion.div className="es" key={k} initial={{opacity: 0, y: 26}} animate={{opacity: .52, y: 0}}><Tex t={x.t} /></motion.div>)}</div><div className="yn" ref={kut}><Morf t={s.t} sure={1} /></div><AnimatePresence mode="wait"><motion.div className="nd" key={i} initial={{opacity: 0, x: -12}} animate={{opacity: 1, x: 0, transition: {delay: .4}}} exit={{opacity: 0}}><Metin t={s.n} /></motion.div></AnimatePresence></div></div>
    <div className="dip"><Ana onClick={() => son ? bitti() : setI(i + 1)}>{son ? 'Sıra bende' : 'Sonraki satır'}</Ana>{i > 0 && <button className="bag" onClick={() => setI(i - 1)}>Bir satır geri</button>}</div></Evrak>;
}
/* ---------- imza: rehberli ---------- */
function Imza({a, bitti, bant, v}) { const [r, setR] = useState(null); useEffect(() => { cagir(a.f); }, []);
  return <Evrak>{bant}<div className="kck soluk" style={{marginBottom: 4}}>Şimdi sen. Her satırı yaz, Enter’a bas.</div><div className="ak"><Satir soru={a.soru} konu={v.kod} kimlik={{vaka: v.kod}} tepki={(i, p) => cagir(a.tepki, i, p)} bitti={setR} />{r && <motion.div initial={{opacity: 0, y: 14}} animate={{opacity: 1, y: 0}} style={{marginTop: 18, position: 'relative', minHeight: 118}}>{a.kapanis && <p><Metin t={a.kapanis} /></p>}<p className="soluk" style={{marginTop: 6, maxWidth: 260}}>{r.goster ? 'Takıldığın satırı açtın, sorun değil. Birazdan benzerini yalnız çözeceksin.' : r.yanlis ? 'Hatayı kendin düzelttin. Aynı hata yedi gün sonra bir kez daha sorulacak.' : 'Hiç yanlış satır yazmadın.'}</p><Damga yazi="İmzalandı" w={140} stil={{right: 2, bottom: 12}} /></motion.div>}</div>{r && <div className="dip"><Ana onClick={() => bitti(r)}>Sınav sorusuna geç</Ana></div>}</Evrak>;
}
/* ---------- sınav sorusu ---------- */
export function SinavKagidi({id, tohum, bitti, bant, dugme = 'Devam', kimlik, genis = true}) {
  const q = useMemo(() => soruUret(id, tohum), [id, tohum]), [l, setL] = useState(0), [r, setR] = useState(null), [kr, setKr] = useState(!!depo.al().kur?.kalem); const top = q.puanTop;
  useLambaTusu(setL);
  return <Evrak genis={genis} sinif="kgt">{bant || <div className="bant"><span><b>{SEHIR[q.konu]?.konu}</b></span><span>Paper {q.hm ? 2 : 1}</span></div>}
    <div style={{display: 'flex', gap: 14, alignItems: 'baseline', marginBottom: 6}}><b>[Maximum mark: {top}]</b><span style={{flex: 1}} /><button className="bag" onClick={() => { ses.tik(1.6); setL(l === 1 ? 0 : 1); }}>{l === 1 ? 'Lambayı kapat' : 'Türkçe lambası'} <kbd>{KIS}L</kbd></button><button className="bag" onClick={() => setL(l === 2 ? 0 : 2)}>{l === 2 ? 'İngilizcesi' : 'Hepsi Türkçe'}</button>{innerWidth > 1120 && <button className="bag" aria-pressed={kr} onClick={() => { ses.kagit(); setKr(!kr); }}>Karalama</button>}</div><Karalama acik={kr} kapat={() => setKr(false)} />
    <div className="ak"><Satir soru={q} sinav konu={q.konu} kimlik={{soruId: id, tohum, ...kimlik}} lamba={l} bitti={setR} />
      {r && <Karne r={r} q={q} />}</div>{r && <div className="dip"><Ana onClick={() => bitti(r, q)}>{dugme}</Ana></div>}</Evrak>;
}
function Karne({r, q}) { const dk = r.sn / 60, hedef = q.puanTop * 1.125, k = useRef(); useEffect(() => { const t = setTimeout(() => { const a = k.current?.closest('.ak'); a?.scrollTo({top: a.scrollHeight, behavior: 'smooth'}); }, 340); return () => clearTimeout(t); }, []); return <motion.div ref={k} initial={{opacity: 0, y: 18}} animate={{opacity: 1, y: 0}} style={{margin: '22px 0 6px', padding: '16px 0 4px', borderTop: '1.5px solid var(--mur)', position: 'relative', minHeight: 112}}><div style={{font: '600 44px/1 var(--bas)', color: 'var(--bordo)'}}>{r.al}<span style={{fontSize: 24}}> / {r.top}</span></div><p style={{marginTop: 8, maxWidth: 430}}>{r.al === r.top ? 'Bütün puanlar senin.' : r.al > r.top / 2 ? 'Kalan puanın nereden kaçtığı VAR odasında kayıtlı.' : 'Kaçan puanlar kayıtlı. Aynı sorunun başka sayılısı geri gelecek.'} <span className="soluk">{trSayi(dk, 1)} dakikada çözdün; sınavda buna {trSayi(hedef, 1)} dakikan var.</span></p><Damga tur="daire" w={104} yazi={`${r.al}/${r.top}`} alt="puan" stil={{right: 4, top: 10}} gecik={.3} r={r.al === r.top ? 'var(--yesil)' : 'var(--bordo)'} /></motion.div>; }
function Sinav({v, bitti, bant}) { const ks = useMemo(() => { const l = SORULAR.filter(s => s.konu === v.kod), k = l.filter(x => x.zorluk === 1), z = l.filter(x => x.zorluk > 1), n = depo.al().tohum; return [k[n % Math.max(1, k.length)] || l[0], z[n % Math.max(1, z.length)] || l.at(-1)].map(x => ({id: x.id, tohum: tohumAl()})); }, []), [i, setI] = useState(0), R = useRef([]); useEffect(() => { muzik.katman(1); }, [i]);
  return <SinavKagidi key={i} {...ks[i]} kimlik={{vaka: v.kod}} dugme={i ? 'Vizeyi al' : 'İkinci soru'} bant={<Bant v={v} sag={<span>Sınav kâğıdı, soru {i + 1} / 2</span>} />} bitti={r => { if (R.current.length > i) return; R.current.push(r); i ? bitti(R.current) : setI(1); }} />;
}
/* ---------- vize ---------- */
function Vize({v, sonuc, cik}) {
  const al = sonuc.reduce((a, r) => a + r.al, 0), top = sonuc.reduce((a, r) => a + r.top, 0), Z = SEZON[v.sezon], SL = VAKALAR.filter(x => x.sezon === v.sezon), k = SL.findIndex(x => x.kod === v.kod), sr = SL.slice(k + 1).concat(SL).find(x => !depo.al().vaka[x.kod]?.bitti), kap = useRef();
  useEffect(() => { ses.zafer(); cagir(x => 0); }, []);
  return <Evrak genis stil={{width: 'min(660px,calc(100vw - 60px))'}}><Bant v={v} sag={<span>Vize</span>} /><div className="ak" ref={kap} style={{position: 'relative'}}><div className="viz"><svg viewBox="0 0 560 300" aria-hidden="true"><path d={giyos({R: 230, a: .19, b: 28 + k * 2, k: 1, cx: 400, cy: 150, kat: 16})} fill="none" stroke="#8a3b4c" strokeOpacity=".28" strokeWidth=".8" /></svg><div><div className="kck soluk">Bu şehirde</div><h2 style={{fontSize: 48, margin: '4px 0 10px'}}>{v.yer}</h2><p style={{maxWidth: 330}}>{v.calinan || Z.muhur.ad}, {v.eksi} çalınmıştı. Yerine koydun.</p><div style={{fontSize: 32, margin: '14px 0 0', color: 'var(--bordo)'}}><Tex t={v.eksiTex} /></div></div><Damga yazi={v.yer} alt={new Date().toLocaleDateString('tr-TR', {day: 'numeric', month: 'long', year: 'numeric'})} w={250} don={-8} gecik={.7} stil={{right: 6, bottom: 12}} sar={() => { sars(1, .5); gsap.fromTo(kap.current, {y: 6}, {y: 0, duration: .5, ease: 'elastic.out(1.4,.4)'}); }} /></div>
    <div className="oku"><div><span>Sınav puanı</span><span className="dg2"><Akan v={al} /> / {top}</span></div><div><span>Yanlış yazılan satır</span><span className="dg2">{sonuc.reduce((a, r) => a + r.yanlis, 0)}</span></div><div><span>{Z.geri}</span><span className="dg2">{SL.filter(x => depo.al().vaka[x.kod]?.bitti).length} / {Z.kodlar.length}</span></div></div>{v.dip && <p className="kck soluk" style={{marginTop: 12}}><Metin t={v.dip} /></p>}</div>
    <div className="dip"><Ana onClick={() => cik(sr?.kod)}>Haritaya dön</Ana>{sr && <span className="kck soluk">Sıradaki şehir: {sr.yer}</span>}</div></Evrak>;
}
/* ---------- oynatıcı ---------- */
/** Keşif adımının hedefe ulaşmış düğme değerleri: ilk iki düğme bütünüyle, üçüncü en çok 25 adım taranır */
const cozuk = q => { const Z = q.denge, ilk = Z.map(z => z.ilk), V = [0, 1, 2].map(j => Z[j] ? Array.from({length: Math.min(j === 2 ? 25 : 401, Math.round((Z[j].max - Z[j].min) / Z[j].adim) + 1)}, (_, k) => +(Z[j].min + k * Z[j].adim).toFixed(6)) : [0]); let say = 0; if (q.hedef(ilk, 9)) return ilk; for (const x of V[0]) for (const y of V[1]) for (const z of V[2]) { if (++say > 3e4) return ilk; const d = [x, y, z].slice(0, Z.length).concat(ilk.slice(3)); if (q.hedef(d, 9)) return d; } return ilk; };
/** Önceki adımların sahnesini sırayla kur: yarıdan açılan ya da geri dönülen vaka eksik görünmesin */
const sar = (v, n) => { const x = api(); if (!x?.D || n < 1) return; for (const q of v.adimlar.slice(0, n)) { if (q.tur === 'film') q.kare.forEach(k => cagir(k.f)); else if (q.tur === 'kesif') { cagir(q.basla); cagir(q.uygula, q.denge.map(z => z.ilk), undefined); cagir(q.uygula, cozuk(q), 0); } else { cagir(q.f); if (q.tur === 'belge') cagir(q.oldu); if (q.tur === 'cozum') q.satirlar.forEach(l => cagir(l.f)); } gsap.getTweensOf(x.D).forEach(t => t.progress(1)); } };
const TUR = {kesif: Kesif, tahmin: Tahmin, belge: Belge, tvm: Tvm, itiraz: Itiraz, ad: Ad, cozum: Cozum, imza: Imza};
export function VakaEkran({kod, bastan}) {
  const v = VAKA[kod], n = v.adimlar.length, ilk = bastan || depo.al().vaka[kod]?.bitti ? 0 : Math.min(n - 1, depo.al().vaka[kod]?.adim || 0), [i, setI] = useState(ilk), [sonuc, setSonuc] = useState(null), [hazir, setHazir] = useState(false), a = v.adimlar[i], t0 = useRef(performance.now());
  useEffect(() => { let c = false; muzik.basla(VAKALAR.indexOf(v), 0); const r = ekran.al().rota; sahneye(kod, {nokta: r.nokta, murekkep: v.m, sure: r.nokta ? 1.8 : 1.4}).then(() => {}); sar(v, ilk); setHazir(true); return () => { c = true; muzik.dur(); say({sn: Math.min(3600, Math.round((performance.now() - t0.current) / 1000))}); hemenKaydet(); }; }, [kod]);
  useEffect(() => { if (!hazir) return; kaydir(a.tur !== 'film' && !sonuc || !!sonuc, 1.2, sonuc ? 690 : a.tur === 'sinav' ? Math.min(790, innerWidth) : 530, a.tur === 'film' && !sonuc ? v.filmY ?? .055 : 0, a.tur === 'film' && !sonuc && v.sezon ? v.film || {x: .04, z: 1.12, y: .07} : null); depo.yaz(d => ({vaka: {...d.vaka, [kod]: {...d.vaka[kod], adim: d.vaka[kod]?.bitti ? 0 : i}}})); }, [i, hazir, sonuc]);
  const ileri = k => setI(x => x === k ? Math.min(n - 1, x + 1) : x); // her adım yalnız kendi sırasından ilerler
  useEffect(() => { const g = e => { if (e.key === 'Escape') git({ad: 'kure', gelen: kod}); }; addEventListener('keydown', g); return () => removeEventListener('keydown', g); }, []);
  if (!hazir) return null; const bant = <Bant v={v} i={i} n={n} />, X = TUR[a.tur];
  const bitir = r => { const al = r.reduce((q, x) => q + x.al, 0), top = r.reduce((q, x) => q + x.top, 0); depo.yaz(d => ({vaka: {...d.vaka, [kod]: {...d.vaka[kod], bitti: d.vaka[kod]?.bitti || Date.now(), puan: al / top, adim: 0}}})); setSonuc(r); };
  return <><div className="sahne3"><AnimatePresence>{sonuc ? <Vize key="vize" v={v} sonuc={sonuc} cik={k => git({ad: 'kure', gelen: kod, sonraki: k, yeni: true})} /> : a.tur === 'film' ? null : a.tur === 'sinav' ? <Sinav key="sinav" v={v} bitti={bitir} /> : <X key={i} a={a} v={v} kod={kod} bitti={() => ileri(i)} bant={bant} />}</AnimatePresence></div>
    <AnimatePresence>{a.tur === 'film' && !sonuc && <Film key={'f' + i} kare={a.kare} bitti={() => ileri(i)} />}</AnimatePresence>
    {!sonuc && a.tur !== 'film' && <div className="vkc"><button className="bag2" onClick={() => git({ad: 'kure', gelen: kod})}>Haritaya dön <kbd>Esc</kbd></button>{i > 0 && a.tur !== 'sinav' && <button className="bag2" onClick={() => { sar(v, i - 1); setI(i - 1); }}>Önceki belge</button>}</div>}</>;
}
export {Bant, cagir};
