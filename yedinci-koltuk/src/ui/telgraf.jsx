// Sabah telgrafı: sorunun cevabı çarkın kilidini açar; çark döndükçe tabela harf harf çözülür
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence, gsap, Ana, Dg, Damga} from './parca.jsx';
import {Tex} from './tex.jsx';
import {Cevap} from './ogeler.jsx';
import {motor, sahneye, git, kaydir, sars} from './yonetmen.js';
import {telgrafAl, kaydir as harfKaydir, mors, METIN} from '../veri/telgraf.js';
import {depo, bugun, say} from '../depo.js';
import {ses, muzik} from '../ses.js';

/** Çözülmüş telgraflar: metin sırası → gün */
const sira = t => METIN.findIndex(x => x[0] === t);
export function TelgrafCoz({atla = 0, bitti, dip}) {
  const T = useMemo(() => telgrafAl(bugun(), atla), [atla]), [as, setAs] = useState('soru'), [k, setK] = useState(0), dogru = useRef(null), A = motor.al('telgrafhane').api, kr = useRef(0), tut = useRef(null), as0 = useRef(as); as0.current = as;
  useEffect(() => { A.par.value = 0; A.cark(0); A.vurgu(0); kr.current = 0; setK(0); setAs('soru'); const c = gsap.delayedCall(.7, () => A.metin(T.sifre)); let son = 0; A.yaprakSes = n => { const z = performance.now(); if (z - son > 34) { son = z; ses.yaprak(Math.min(1, n / 9)); } }; A.bak('genel', 2); return () => { c.kill(); A.yaprakSes = null; }; }, [T]);
  const cevir = useCallback(d => { if (as0.current !== 'cark') return; kr.current += d; const v = ((kr.current % 29) + 29) % 29; A.cark(kr.current); setK(v); ses.disli(); A.metin(harfKaydir(T.sifre, -v), false); }, [T]);
  // çarkı sürükle
  useEffect(() => { const c = motor.tuval, TA = Math.PI * 2, bas = e => { const q = A.tut(e.clientX, e.clientY); if (!q || q.r > 1.02 || as0.current !== 'cark') return; tut.current = {a: q.a, top: 0, son: 0}; c.setPointerCapture?.(e.pointerId); c.style.cursor = 'grabbing'; }, sur = e => { const q = A.tut(e.clientX, e.clientY), t = tut.current; if (!t) { c.style.cursor = q && q.r < 1.02 && as0.current === 'cark' ? 'grab' : ''; return; } if (!q) return; let d = q.a - t.a; if (d > Math.PI) d -= TA; if (d < -Math.PI) d += TA; t.a = q.a; t.top -= d; const n = Math.round(t.top / (TA / 29)); if (n !== t.son) { cevir(n - t.son); t.son = n; } }, bir = () => { tut.current = null; c.style.cursor = ''; }, tek = e => { if (as0.current !== 'cark') return; e.preventDefault(); if (Math.abs(e.deltaY) > 3) { const z = performance.now(); if (z - (tek.z || 0) > 70) { tek.z = z; cevir(e.deltaY > 0 ? 1 : -1); } } }, ts = e => { const d = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[e.key]; if (d && as0.current === 'cark') { e.preventDefault(); cevir(d); } };
    c.addEventListener('pointerdown', bas); addEventListener('pointermove', sur); addEventListener('pointerup', bir); c.addEventListener('wheel', tek, {passive: false}); addEventListener('keydown', ts); return () => { c.style.cursor = ''; c.removeEventListener('pointerdown', bas); removeEventListener('pointermove', sur); removeEventListener('pointerup', bir); c.removeEventListener('wheel', tek); removeEventListener('keydown', ts); }; }, [cevir]);
  // doğru dişte bir an durunca çözülür
  useEffect(() => { if (as !== 'cark' || k !== T.anahtar) return; const z = setTimeout(() => { setAs('oldu'); A.coz(1); A.vurgu(0); A.bak('tabela', 2.6); sars(.5, .4); ses.zil(); muzik.ekle(); gsap.delayedCall(.5, () => { const m = mors(T.metin.slice(0, 26)); ses.mors(m); A.mors(m); }); depo.yaz(d => ({telgraf: {...d.telgraf, cozulen: {...d.telgraf.cozulen, [sira(T.metin)]: bugun()}, son: bugun()}})); }, 520); return () => clearTimeout(z); }, [k, as]);
  return <motion.div className="tform" initial={{y: 120, opacity: 0, rotate: -3}} animate={{y: 0, opacity: 1, rotate: -.6}} exit={{y: 140, opacity: 0, rotate: -4}} transition={{type: 'spring', stiffness: 120, damping: 17}} key={atla}>
    <div className="tbas"><b>Telgraf</b><span>{new Date().toLocaleDateString('tr-TR', {day: 'numeric', month: 'long'})}, {new Date().toLocaleTimeString('tr-TR', {hour: '2-digit', minute: '2-digit'})}</span></div>
    <AnimatePresence mode="wait">
      {as !== 'oldu' ? <motion.div key="s" exit={{opacity: 0}}>{as === 'soru' && <p>Tabeladaki şifre kaydırılmış harflerden oluşuyor. Kaç harf kaydırıldığını bu sorunun cevabı söyler.</p>}
        <Cevap gen={{q: `$\\displaystyle ${T.soru}\\;=\\;?$`, a: T.anahtar, tex: String(T.anahtar), type: 'num'}} dugme="Kilidi aç" bitti={(ok, sn) => { dogru.current = ok; say({soru: 1, dogru: ok ? 1 : 0, sn: Math.min(300, Math.round(sn))}); setAs('cark'); A.vurgu(1); A.bak('cark', 1.8); ses.damga(); sars(.3, .3); }} />
        {as === 'cark' && <motion.div className="cisa" initial={{opacity: 0, y: 14}} animate={{opacity: 1, y: 0, transition: {delay: .5}}}><p><b>Çark açıldı.</b> Sayılı diski çevir, okun altına {T.anahtar} gelsin. Her dişte bütün harfler bir geri gider.</p><div className="cks"><Dg mini onClick={() => cevir(-1)} aria-label="Bir diş geri">−1</Dg><b>{k}</b><Dg mini onClick={() => cevir(1)} aria-label="Bir diş ileri">+1</Dg><span className="kck soluk">Sürükle, kaydır ya da ok tuşlarını kullan.</span></div></motion.div>}</motion.div>
        : <motion.div key="o" initial={{opacity: 0, y: 14}} animate={{opacity: 1, y: 0}} style={{position: 'relative', paddingRight: 116}}><p style={{fontSize: 18, lineHeight: 1.45}}>{cumle(T.metin)}</p><p className="kck soluk" style={{marginTop: 8}}>{T.kaynak}</p><Damga yazi="Çözüldü" w={112} don={9} gecik={.35} stil={{right: -8, top: 0}} />{dip ? dip(T) : <div className="dip" style={{paddingBottom: 0, marginRight: -110}}><Ana onClick={() => bitti({ok: dogru.current, metin: T.metin})}>Devam</Ana></div>}</motion.div>}
    </AnimatePresence></motion.div>;
}
/** BÜYÜK HARFLİ metni cümleye çevir: özel adlar listeden */
const OZEL = 'Akka Kerkük İspanya Portekiz Harezmi Metternich İtalya Küba Türkiye Leicester Lincoln Öklid Garfield Pisagor Talleyrand Fransa Viyana Washington Moskova Alaska Karlofça Marsigli Piri Reis Gelibolu Uluğ Bey Biruni Enigma Polonyalı Zimmermann ABD Karadeniz Güvenlik Konseyi Ekim Atatürk Çin Nightingale Leibniz Paris Mısır Königsberg Brezilya Uruguay Süveyş NATO Brüksel İngiliz Kore Hammurabi Hint Avrupa Laplace Sevr Lozan'.split(' ');
const ozel = Object.fromEntries(OZEL.flatMap(k => [[k.toLocaleUpperCase('tr'), k], [k.toUpperCase(), k]]));
export function cumle(t) { let bas = true; return t.split(' ').map(k => { const [, on, g, ek] = k.match(/^([^A-ZÇĞİÖŞÜÂÎ\d]*)([A-ZÇĞİÖŞÜÂÎ]*)(.*)$/) || [0, '', k, '']; const o = ozel[g] || Object.entries(ozel).find(([u]) => g.length > u.length && g.startsWith(u) && u.length > 4)?.[1]; let y = o ? o + g.slice(o.length).toLocaleLowerCase('tr') : g.toLocaleLowerCase('tr'); if (o === undefined && bas && y) y = y[0].toLocaleUpperCase('tr') + y.slice(1); if (/\d/.test(k) && !g) y = ''; bas = /[.?!]$/.test(k) && !/^\d+\.$/.test(k); return on + y + ek.replace(/[A-ZÇĞİÖŞÜÂÎ]+/g, h => h.toLocaleLowerCase('tr')); }).join(' '); }

export function TelgrafEkran() {
  const d = depo.kullan(), bugunVar = useRef(d.telgraf.son === bugun()).current, [atla, setAtla] = useState(bugunVar ? Object.values(d.telgraf.cozulen).filter(x => x === bugun()).length : 0), [ars, setArs] = useState(false), coz = Object.entries(d.telgraf.cozulen).sort((a, b) => a[1] < b[1] ? 1 : -1);
  useEffect(() => { sahneye('telgrafhane', {murekkep: '#ffd27a', nokta: [.9, .6]}); kaydir(false, .01); const g = e => { if (e.key === 'Escape') git('kure'); }; addEventListener('keydown', g); return () => removeEventListener('keydown', g); }, []);
  return <><AnimatePresence mode="wait"><TelgrafCoz key={atla} atla={atla} dip={T => <div className="dip" style={{paddingBottom: 0, marginRight: -110}}><Ana onClick={() => git('kure')}>Haritaya dön</Ana><button className="bag" onClick={() => setAtla(atla + 1)}>Bir tane daha</button></div>} /></AnimatePresence>
    <div className="vkc"><button className="bag2" onClick={() => git('kure')}>Haritaya dön <kbd>Esc</kbd></button>{coz.length > 0 && <button className="bag2" onClick={() => { ses.kagit(); setArs(!ars); }}>Arşiv, {coz.length} telgraf</button>}</div>
    <AnimatePresence>{ars && <motion.aside className="arsiv" initial={{x: 460}} animate={{x: 0}} exit={{x: 460}} transition={{type: 'spring', stiffness: 170, damping: 23}}><h3>Arşiv</h3>{coz.map(([i, g]) => METIN[i] && <div key={i}><p>{cumle(METIN[i][0])}</p><small>{METIN[i][1]}</small></div>)}</motion.aside>}</AnimatePresence></>;
}
