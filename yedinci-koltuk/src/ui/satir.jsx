// Satır Satır: öğrencinin yazdığı her satır denetlenir, puanlanır, yanlışın yeri kalemle çizilir.
import {useEffect, useMemo, useRef, useState, useCallback} from 'react';
import {MathfieldElement} from 'mathlive';
import {AnimatePresence, motion, Dg, Ana, Cember, gsap, sicrat} from './parca.jsx';
import {Tex, Metin} from './tex.jsx';
import {denetle, HATA_TUR} from '../mat/denetim.js';
import {oku, tex as yazTex, hesap, trSayi} from '../mat/ifade.js';
import {nokta} from '../veri/sorular.js';
import {ses, muzik} from '../ses.js';
import {hataYaz, kanitEkle, say} from '../depo.js';
MathfieldElement.fontsDirectory = 'v/mathlive'; MathfieldElement.soundsDirectory = null; MathfieldElement.keypressSound = null; MathfieldElement.plonkSound = null; MathfieldElement.decimalSeparator = ','; MathfieldElement.computeEngine = null;
const KISA = {'*': '\\cdot', sqrt: '\\sqrt{#?}', log: '\\log', ln: '\\ln', '<=': '\\le', '>=': '\\ge', '~': '\\approx', '==': '\\equiv', pi: '\\pi', inf: '\\infty', ncr: '\\binom{#?}{#?}'};
const TUS = {kesir: ['a/b', '\\frac{#@}{#?}'], us: ['xⁿ', '#@^{#?}'], kok: ['√', '\\sqrt{#?}'], un: ['u▫', 'u_{#?}'], sn: ['S▫', 'S_{#?}'], log: ['log▫', '\\log_{#?}'], lg: ['log', '\\log'], ln: ['ln', '\\ln'], on: ['×10ⁿ', '\\times10^{#?}'], bin: ['nCr', '\\binom{#?}{#?}'], par: ['( )', '\\left(#?\\right)'], yak: ['≈', '\\approx'], carp: ['·', '\\cdot'], buy: ['>', '>']};
const KONU_TUS = {'1.1': ['on', 'kesir', 'us', 'par'], '1.2': ['un', 'sn', 'kesir', 'par', 'carp'], '1.3': ['un', 'sn', 'us', 'kesir', 'par', 'carp'], '1.4': ['kesir', 'us', 'par', 'carp', 'ln', 'buy'], '1.5': ['us', 'log', 'lg', 'ln', 'kesir', 'par'], '1.6': ['us', 'kesir', 'par', 'carp'], '1.7': ['us', 'log', 'ln', 'kesir', 'kok', 'par'], '1.8': ['kesir', 'par', 'carp'], '1.9': ['bin', 'us', 'par', 'carp']};
/** u12 → u_{12}; elle yazılan kısaltmaları düzelt */
const onar = t => t.replace(/\\mathrm\{([a-zA-Z]+)\}/g, '$1').replace(/([uS])(\d+)/g, '$1_{$2}').replace(/([uS])_(\d)(\d+)/g, '$1_{$2$3}').replace(/\\equiv/g, '=');
export function Alan({alan, gonder, ilk = '', tuslar = [], odak = true, etiket = 'Çözüm satırı'}) {
  const r = alan; useEffect(() => { const m = r.current; if (!m) return; m.mathVirtualKeyboardPolicy = 'manual'; m.menuItems = []; m.inlineShortcuts = KISA; m.smartFence = true; m.smartSuperscript = true; m.smartMode = false; m.scriptDepth = [1, 2]; if (ilk) m.value = ilk; const k = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); gonderR.current(); } }; m.addEventListener('keydown', k, true); if (odak) setTimeout(() => m.focus(), 480); return () => m.removeEventListener('keydown', k, true); }, []); const gonderR = useRef(gonder); gonderR.current = gonder;
  return <><div className="yazr"><span className="im">→</span><math-field ref={r} aria-label={etiket} /><button className="gn" onClick={() => gonder()}>Yaz ↵</button></div>
    <div className="tuslar">{tuslar.map(t => <button key={t} onPointerDown={e => e.preventDefault()} onClick={() => { r.current.executeCommand(['insert', TUS[t][1], {focus: true}]); ses.tik(1.2); }}>{TUS[t][0]}</button>)}</div></>;
}
/** Hesap şeridi: Paper 2 sorularında açılır */
export function Serit() { const [s, setS] = useState(''); let v = null; try { if (s.trim()) v = hesap(s.replace(/x/g, '*').replace(/\^\(([^()]*)\)/g, '^{$1}').replace(/\^(-?[\d.,]+)/g, '^{$1}')); } catch { v = null; } return <div className="seritH"><input value={s} onChange={e => setS(e.target.value)} placeholder="1,05^10 · log(47) · sqrt(2)" aria-label="Hesap şeridi" onKeyDown={e => e.stopPropagation()} spellCheck={false} /><b>{v == null || Number.isNaN(v) ? '' : '= ' + trSayi(v)}</b></div>; }
/** İngilizce metin; lamba tutulan yerde Türkçesi parlar */
export function Lamba({en, tr, acik}) { const k = useRef(); useEffect(() => { const e = k.current; if (!e) return; const s = {x: -300, y: -300}; const yx = gsap.quickTo(s, 'x', {duration: .28, ease: 'power3', onUpdate: () => e.style.setProperty('--lx', s.x + 'px')}), yy = gsap.quickTo(s, 'y', {duration: .28, ease: 'power3', onUpdate: () => e.style.setProperty('--ly', s.y + 'px')}); const g = q => { const r = e.getBoundingClientRect(); yx(q.clientX - r.left); yy(q.clientY - r.top); }; addEventListener('pointermove', g); return () => removeEventListener('pointermove', g); }, []); useEffect(() => { k.current?.style.setProperty('--lr', acik === 2 ? '1400px' : acik ? '104px' : '0px'); }, [acik]);
  return <div className="uv" ref={k}><div className="uvh" /><div className="en"><Metin t={en} en /></div><div className="tr" aria-hidden={!acik}><Metin t={tr} en /></div></div>; }

function Parca({p, etiket, sinav, konu, kimlik, sira, bitti, tepki, hatali, hm, bas}) {
  const alan = useRef(), kap = useRef(), t0 = useRef(performance.now()); const [L, setL] = useState([]), [msg, setMsg] = useState(null), [ip, setIp] = useState(0), [yan, setYan] = useState(null), [son, setSon] = useState(false), [kagit, setKagit] = useState(null), [serit, setSerit] = useState(false); const kayit = useRef(new Set()), yanSay = useRef(0), gst = useRef(0);
  const al = useMemo(() => new Set(L.filter(x => !x.gst).flatMap(x => x.puan)), [L]); const E = t => sinav ? nokta(t) : t;
  const bitir = useCallback((alinan, kag) => { const top = p.puan.length, sn = (performance.now() - t0.current) / 1000; setSon(true); const ag = kag ? .8 : ip >= 3 ? .45 : ip ? .7 : 1; kanitEkle(konu, alinan, top - alinan, ag * (sinav ? 1 : .4)); say({sn: Math.min(900, Math.round(sn))}); setTimeout(() => bitti({al: alinan, top, sn, ipucu: ip, yanlis: yanSay.current, goster: gst.current}), kag ? 0 : 900); }, [ip, konu, sinav]);
  const gonder = (ham, goster = false, neden) => { const m = alan.current, t = onar(ham ?? m?.value ?? ''); if (!t.trim()) return; const r = denetle(t, p, L.map(x => x.ast));
    if (r.durum === 'okunmadi') { setMsg({t: r.mesaj}); setYan(null); ses.tik(.6); return; } if (r.durum === 'bos') { setMsg({t: r.mesaj, iyi: true}); setYan(null); return; }
    if (r.durum === 'yanlis') { yanSay.current++; setYan({tex: E(r.hata?.tex || r.tex), n: yanSay.current}); setMsg({t: r.mesaj, tur: r.hata?.tur}); ses.yanlis(); hatali?.(sira); if (kimlik && !kayit.current.has(r.hata?.tur)) { kayit.current.add(r.hata?.tur); hataYaz({konu, ...kimlik, parca: sira, tur: r.hata?.tur || 'islem', tex: r.hata?.tex || r.tex, mesaj: r.mesaj, sinav: !!sinav}); } return; }
    const y = {tex: E(r.tex), ast: r.ast, puan: (r.puan || []).filter(i => !al.has(i) && !L.some(x => x.puan.includes(i))), gst: goster, neden}; const N = [...L, y]; setL(N); setYan(null); setMsg(r.mesaj ? {t: r.mesaj, iyi: true} : null); if (m) { m.value = ''; m.focus(); } ses.kalem(); if (!goster) { ses.dogru(N.length - 1); say({satir: 1}); } muzik.katman(Math.min(5, N.length + sira)); tepki?.(N.length - 1, sira); if (r.durum === 'son') bitir(goster ? al.size : new Set([...al, ...y.puan]).size, false); };
  const sonraki = () => { const kim = x => yazTex(x).replace(/\s/g, ''); let j = -1; const U = L.map(x => kim(x.ast)); const once = []; p.cozum.forEach((s, i) => { const r = denetle(s.t, p, once); if (r.ast) once.push(r.ast); const pu = r.puan || []; if (r.ast && U.includes(kim(r.ast)) || (pu.length && pu.every(q => L.some(x => x.puan.includes(q))) && i < p.cozum.length - 1)) j = i; }); return p.cozum[Math.min(j + 1, p.cozum.length - 1)]; };
  const ipucu = () => { ses.tik(); if (ip < p.ipucu.length) return setIp(ip + 1); const s = sonraki(); gst.current++; gonder(s.t, true, s.n); };
  if (kagit) return <div><div className="soluk kck">Kendi kâğıdınla karşılaştır. Aldığın her puanın damgasına bas.</div><div className="srlar">{p.cozum.map((s, i) => <div className="sr" key={i}><span className="kn" /><div><div className="ic"><Tex t={E(s.t)} /></div><div className="kck soluk"><Metin t={s.n} en={sinav} /></div></div></div>)}</div><div className="cips">{p.puan.map((q, i) => <button key={i} className={'dg mini ' + (kagit.has(i) ? 'bas' : '')} onClick={() => { const n = new Set(kagit); n.has(i) ? n.delete(i) : n.add(i); setKagit(n); ses.damga(); }}>{q.tur} · {q.ad}</button>)}</div><div className="dip"><Ana disabled={son} onClick={() => bitir(kagit.size, true)}>Puanı yaz: {kagit.size}/{p.puan.length}</Ana></div></div>;
  return <div ref={kap} style={{position: 'relative'}}>
    {p.verilen?.length > 0 && <div className="cips">{p.verilen.map((v, i) => <span className="c" key={i}><Tex t={E(v)} /></span>)}</div>}
    <div className="srlar">{p.bas && <div className="sr"><span className="kn soluk">sol</span><div className="ic"><Tex t={E(p.bas)} /></div></div>}
      {L.map((x, i) => <div key={i} className={'sr yz ' + (x.gst ? 'gst' : '')}><span className="kn">{x.gst ? <span className="soluk" style={{fontWeight: 450}}>açık</span> : x.puan.map(q => <span key={q} className="mk">{p.puan[q].tur}</span>)}</span><div className="ic"><span className="bs" style={{display: 'inline-block'}}><Tex t={x.tex} /></span>{x.neden && <div className="kck soluk"><Metin t={x.neden} en={sinav} /></div>}</div></div>)}
      {yan && <div className="sr yns" key={'y' + yan.n}><span className="kn" style={{color: 'var(--kalem)'}}>✕</span><div className="ic" style={{overflow: 'visible'}}><Tex t={yan.tex} /></div></div>}</div>
    {yan && <Cember kap={kap} anahtar={yan.n} />}
    {!son && <Alan alan={alan} gonder={() => gonder()} tuslar={KONU_TUS[konu] || ['kesir', 'us', 'par', 'carp']} etiket={`${etiket || ''} çözüm satırı`} />}
    <AnimatePresence mode="wait">{msg && <motion.div key={msg.t} className={'gb ' + (msg.iyi ? 'iyi' : '')} initial={{opacity: 0, y: 6}} animate={{opacity: 1, y: 0}} exit={{opacity: 0}}><span className="el">{msg.t}</span></motion.div>}</AnimatePresence>
    {ip > 0 && !son && <div className="ipk">{p.ipucu.slice(0, ip).map((s, i) => <div key={i} className="bs"><Metin t={s} en={sinav} /></div>)}</div>}
    {!son && <div className="dip" style={{paddingTop: 16}}><Dg mini onClick={ipucu}>{ip < p.ipucu.length ? 'İpucu' : 'Satırı göster'}<small>{Math.min(ip + 1, p.ipucu.length + 1)}/{p.ipucu.length + 1}</small></Dg>{sinav && L.length === 0 && <button className="bag" onClick={() => { ses.kagit(); setKagit(new Set()); }}>Kâğıtta çözdüm</button>}<span className="bosl" />{(hm !== false) && <button className="bag" onClick={() => setSerit(!serit)}>{serit ? 'Hesabı kapat' : 'Hesap makinesi'}</button>}{hm === false && <span className="kck soluk">Hesap makinesi yok</span>}</div>}
    {serit && !son && <Serit />}
  </div>;
}
/** soru: {giris, parca[]}. bitti({al, top, sn, ipucu, yanlis, parca[]}) */
export function Satir({soru, sinav = false, konu, kimlik, tepki, hatali, parcaBitti, bitti, lamba = 0}) {
  const [s, setS] = useState(0), sn = useRef([]), alt = useRef(); const P = soru.parca, harf = 'abcdef';
  useEffect(() => { alt.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'}); }, [s]);
  const G = o => sinav && o.en ? <Lamba en={o.en} tr={o.tr} acik={lamba} /> : <p style={{fontSize: 17, lineHeight: 1.5}}><Metin t={o.tr} en={sinav} /></p>;
  return <div>{soru.giris && G(soru.giris)}{P.slice(0, s + 1).map((p, i) => <div key={i} style={{marginTop: i || soru.giris ? 14 : 0}} ref={i === s ? alt : null}>
    <div style={{display: 'grid', gridTemplateColumns: P.length > 1 ? '30px 1fr auto' : '1fr auto', gap: 6, alignItems: 'baseline'}}>{P.length > 1 && <b style={{color: 'var(--bordo)'}}>({harf[i]})</b>}{G(p)}<span className="kck soluk">[{p.puan.length}]</span></div>
    {i < s ? <div className="sr yz" style={{marginLeft: P.length > 1 ? 30 : 0, gridTemplateColumns: 'auto 1fr'}}><span className="kn" style={{flexDirection: 'row', marginRight: 14}}><span className="mk">{sn.current[i].al}/{sn.current[i].top}</span></span><div className="ic"><Tex t={sinav ? nokta(p.cozum.at(-1).t) : p.cozum.at(-1).t} /></div></div>
      : <Parca key={i} p={p} etiket={harf[i]} sinav={sinav} konu={p.konu || konu} kimlik={kimlik} sira={i} hm={soru.hm} tepki={tepki} hatali={hatali} bitti={r => { sn.current[i] = r; parcaBitti?.(i, r); if (i + 1 < P.length) { ses.kagit(); setS(i + 1); } else { ses.zafer(); const t = sn.current; bitti({al: t.reduce((a, x) => a + x.al, 0), top: t.reduce((a, x) => a + x.top, 0), sn: t.reduce((a, x) => a + x.sn, 0), ipucu: t.reduce((a, x) => a + x.ipucu, 0), yanlis: t.reduce((a, x) => a + x.yanlis, 0), goster: t.reduce((a, x) => a + x.goster, 0), parca: t}); } }} />}
  </div>)}</div>;
}
export {HATA_TUR};
