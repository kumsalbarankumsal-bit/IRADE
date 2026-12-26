// Açılış: kapak → film → kayıt masası → isimlik. Kimliği düzenlerken yalnız kayıt masası açılır.
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence, gsap, Evrak, Ana, Dg, Damga, Surgu, Alty, giyos} from './parca.jsx';
import {Tex} from './tex.jsx';
import {Kitap} from './kitap.jsx';
import {DESEN0, ImzaAlani, Vesikalik, desenYol, fotoGravur, svgUrl} from './belge.jsx';
import {ZarfRitueli} from './zarf.jsx';
import {Film} from './vaka.jsx';
import {Kimlik, PasKapak, tel} from './pasaport.jsx';
import {useBoyut} from './radar-ekran.jsx';
import {motor, sahneye, git, sars, onHazir} from './yonetmen.js';
import {KOLTUK} from '../veri/koltuklar.js';
import {depo, hemenKaydet} from '../depo.js';
import {radar, PASAPORT, kalanGun} from '../radar.js';
import {trSayi} from '../mat/ifade.js';
import {TarihDamga} from './tambur.jsx';
import {ses, muzik} from '../ses.js';

const W = 420, H = 596, haftaSay = () => Math.max(1, Math.round(kalanGun() / 7));

/* ---------- kapak: amblem kendini çizer ---------- */
const KOL = 'M-13 -7C-13 -12 -9 -14 0 -14S13 -12 13 -7L11 8C11 11 8 12 0 12S-11 11 -11 8Z', SRT = 'M-15 -10C-12 -19 12 -19 15 -10L12.4 -8.6C10 -14.6 -10 -14.6 -12.4 -8.6Z';
function CanliAmblem({w}) { const y = useMemo(() => giyos({R: 36, a: .34, b: 9, k: 2, cx: 100, cy: 100, kat: 7, n: 240}), []), c = (d, g, o = {}) => ({initial: {pathLength: 0, opacity: 0}, animate: {pathLength: 1, opacity: 1}, transition: {pathLength: {delay: g, duration: d, ease: 'easeInOut'}, opacity: {delay: g, duration: .2}}, ...o});
  return <svg viewBox="0 0 200 200" width={w} height={w} fill="none" stroke="#e7cf9a" strokeWidth="1.5" aria-hidden="true"><motion.circle cx="100" cy="100" r="43" {...c(1.2, .2)} /><motion.circle cx="100" cy="100" r="39.5" strokeWidth=".7" {...c(1.2, .4)} /><motion.path d={y} strokeWidth=".55" {...c(2.8, .6)} />
    {Array.from({length: 7}, (_, i) => { const son = i === 0, g = 1.5 + (son ? 6.8 : i - 1) * .2; return <g key={i} transform={`rotate(${(i * 360 / 7 + 180).toFixed(2)} 100 100) translate(100 32)`}><motion.g initial={{y: -26, opacity: 0}} animate={{y: 0, opacity: 1}} transition={{delay: g, type: 'spring', stiffness: 210, damping: son ? 11 : 17}}><path d={KOL} fill={son ? '#e7cf9a' : 'none'} /><path d={SRT} fill={son ? '#e7cf9a' : 'none'} />{!son && <path d="M-9 -8V6M-6 -9V8M-3 -10V9M0 -10V9M3 -10V9M6 -9V8M9 -8V6" strokeWidth=".6" />}</motion.g></g>; })}</svg>; }
function Kapak({basla}) { const [w, h] = useBoyut(); useEffect(() => { const L = Array.from({length: 7}, (_, i) => setTimeout(() => i === 6 ? ses.zil() : ses.tik(.7 + i * .1), 1560 + (i === 6 ? 6.8 : i) * 200)); return () => L.forEach(clearTimeout); }, []);
  return <motion.div className="akp pe" exit={{opacity: 0, transition: {duration: .7}}}><CanliAmblem w={Math.min(330, h * .42)} /><motion.h1 initial={{opacity: 0, y: 14}} animate={{opacity: 1, y: 0, transition: {delay: 2.9, duration: .9}}}>Yedinci Koltuk</motion.h1>
    <motion.div className="akd" initial={{opacity: 0}} animate={{opacity: 1, transition: {delay: 3.6, duration: .8}}}><Ana className="ana" acik onClick={basla}>Kapıyı aç</Ana><p>Sesi aç. Bir dakika sürmüyor.</p></motion.div></motion.div>; }

/* ---------- film ---------- */
const Isim = ({i}) => <div className="isb"><motion.b initial={{opacity: 0, x: -34, clipPath: 'inset(0 100% 0 0)'}} animate={{opacity: 1, x: 0, clipPath: 'inset(0 0% 0 0)'}} transition={{duration: .5, ease: [.2, .8, .2, 1]}}>{KOLTUK[i].ad}</motion.b><motion.span initial={{opacity: 0}} animate={{opacity: 1, transition: {delay: .28}}}>{KOLTUK[i].yer}</motion.span></div>;
const FILM = () => [
  {f: a => { a.D.kapi = 0; a.D.isik7 = 0; a.D.don = 0; a.ad(''); a.bak('disari', .01); motor.mSon.uniforms.kar.value = 1; motor.karart(0, 2.2); setTimeout(() => a.bak('esik', 5.5, 'power1.inOut'), 60); muzik.basla(4, 0); }, s: 'Kasım 2027. Kapının arkasında yuvarlak bir masa var.', sure: 4.8},
  {f: a => { a.kapi(1, 2.8); a.bak('masa', 4.6); ses.gurle(2); }, s: 'Yedi koltuk. Altısı dolu.', sure: 4.4},
  ...[0, 1, 2, 3, 4, 5].map(i => ({f: a => { a.yuz(i, i ? .95 : 1.3, 'power3.inOut'); ses.kagit(); if (i === 2) muzik.katman(1); if (i === 4) muzik.katman(2); }, s: ' ', ust: <Isim i={i} />, sure: i ? 1.75 : 2.2})),
  {f: a => { a.isik7(1, 1.6); a.bak('koltuk', 3.2); ses.zil(); }, s: 'Yedincisi boş. İsimliğin üstünde henüz ad yok.', sure: 4.8},
  {f: a => { a.bak('dunya', 2.4); setTimeout(() => { a.eksiler(6); ses.ucus(2.6); }, 900); muzik.katman(3); }, s: 'Bir gece dünyadaki bütün eksiler çalındı. Borçlar alacak oldu, derinlikler dağ.', sure: 6.6},
  {f: a => { a.bak('yedinci', .01); a.D.don = 0; gsap.to(a.D, {don: 1, duration: 1.5, delay: .7, ease: 'power2.inOut'}); motor.karart(1, .01); motor.karart(0, .7); ses.kagit(); }, s: 'Onları geri getirecek kişiyi bekliyorlar.', sure: 4.6},
];

const iaYaz = v => { const n = Math.ceil((new Date(v + 'T12:00') - Date.now()) / 864e5); return n > 0 ? `${n} gün var.` : n === 0 ? 'Bugün.' : 'Bu tarih geçmiş.'; };
/* ---------- kayıt masası ---------- */
const ADIM = [['ad', 'Ad'], ['resim', 'Vesikalık'], ['imza', 'İmza'], ['desen', 'Desen'], ['durum', 'Başlangıç'], ['kapsul', 'Kapsül']];
/** Kitabın o adımda yaklaştığı yer: sayfa noktası ve büyütme */
const ODAK = {ad: [280, 150, 1.2], resim: [140, 180, 1.24], imza: [170, 400, 1.2], desen: [250, 260, 1.06], durum: [240, 200, 1.04], kapsul: [210, 298, 1]};

function Foto({t, yaz}) {
  const g = useRef(), [img, setImg] = useState(null), [k, setK] = useState({x: 0, y: 0, z: 1}), [msg, setMsg] = useState(null), [ust, setUst] = useState(false), tut = useRef(null), z = useRef();
  const al = f => { if (!f) return; setMsg(null); const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { setImg(i); setK({x: 0, y: 0, z: 1}); ses.kagit(); }; i.onerror = () => setMsg('Bu dosyayı açamadım. JPEG ya da PNG dene; iPhone’un HEIC biçimi burada açılmıyor.'); i.src = u; };
  useEffect(() => { if (!img) return; clearTimeout(z.current); z.current = setTimeout(() => yaz({resim: fotoGravur(img, k)}), 40); return () => clearTimeout(z.current); }, [img, k]);
  const cek = e => { if (!tut.current) return; const [x, y, k0] = tut.current; setK({...k0, x: Math.max(-1.5, Math.min(1.5, k0.x + (e.clientX - x) / 190)), y: Math.max(-1.5, Math.min(1.5, k0.y + (e.clientY - y) / 238))}); };
  return <><div className="fts"><div className={'ftk pe ' + (ust ? 'u' : '')} onDragOver={e => { e.preventDefault(); setUst(true); }} onDragLeave={() => setUst(false)} onDrop={e => { e.preventDefault(); setUst(false); al(e.dataTransfer.files[0]); }} onPointerDown={e => { if (!img) return; e.currentTarget.setPointerCapture(e.pointerId); tut.current = [e.clientX, e.clientY, k]; }} onPointerMove={cek} onPointerUp={() => { tut.current = null; }} style={{cursor: img ? 'grab' : 'default'}}><Vesikalik resim={t.resim} w={190} /></div>
    <div className="fty"><Dg onClick={() => g.current.click()}>{img || t.resim ? 'Başka fotoğraf' : 'Fotoğraf seç'}</Dg>{t.resim && <button className="bag" onClick={() => { ses.kagit(); setImg(null); yaz({resim: null}); }}>Büste dön</button>}<input ref={g} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e => { al(e.target.files[0]); e.target.value = ''; }} />{img && <Surgu ad="Yakınlık" min={1} max={3} adim={.05} deger={k.z} degis={v => setK(x => ({...x, z: v}))} goster={v => trSayi(v, 1) + ' kat'} />}<p className="kck soluk">{img ? 'Sürükleyerek yüzünü ortala.' : 'Fotoğrafı buraya sürükleyebilirsin de.'}</p></div></div>
    {msg && <p className="el" style={{color: 'var(--kalem)', marginTop: 10}}>{msg}</p>}
    <p className="kck soluk" style={{marginTop: 14}}>Fotoğraf bu bilgisayardan çıkmaz. Yalnız çizgiye dönmüş hâli saklanır.</p></>;
}
/** Desenin formülü: sınavda göreceği kosinüsün ta kendisi */
function Desen({t, yaz}) { const d = t.desen, k = 1 + Math.round(d.c * 4), b = (() => { let q = Math.round(5 + d.b * 20); while (k > 1 && q % k === 0) q++; return q; })(), a = .10 + .46 * d.a, koy = o => yaz({desen: {...d, ...o}});
  return <><div className="dsf"><i style={{backgroundImage: svgUrl(`<path d='${desenYol(d, {R: 96, kat: 9})}' fill='none' stroke='#5a0f27' stroke-width='.65'/>`, 200, 200)}} /><p><Tex t={`r = ${trSayi(1 - a, 2).replace(',', '{,}')} + ${trSayi(a, 2).replace(',', '{,}')}\\cos\\left(${k > 1 ? `\\tfrac{${b}}{${k}}` : b}\\,\\theta\\right)`} /></p></div>
    <Surgu ad="Derinlik" min={0} max={1} adim={.02} deger={d.a} degis={v => koy({a: v})} goster={() => trSayi(a, 2)} /><Surgu ad="Yaprak" min={0} max={1} adim={.05} deger={d.b} degis={v => koy({b: v})} goster={() => b} /><Surgu ad="Dönüş" min={0} max={1} adim={.25} deger={d.c} degis={v => koy({c: v})} goster={() => k} /></>; }

function KayitMasasi({duzen, bitti}) {
  const d = depo.al(), [w, h] = useBoyut(), L = duzen ? ADIM.slice(0, 5) : ADIM, [i, setI] = useState(0), [en, setEn] = useState(0), [t, setT] = useState(() => ({ad: '', not: undefined, kalem: undefined, iaT: '', desen: {a: +(.25 + Math.random() * .5).toFixed(2), b: Math.round(Math.random() * 20) / 20, c: [.25, .5, .75][Math.random() * 3 | 0]}, imza: [], resim: null, tarih: Date.now(), no: `YK 7${String(10 + Math.random() * 89 | 0)} ${String(100 + Math.random() * 899 | 0)}`, ...(d.kur || {})})), [mk, setMk] = useState(''), [rit, setRit] = useState(null), [s, setS] = useState(0), [son, setSon] = useState(false), yaz = useCallback(o => setT(x => ({...x, ...o})), []);
  const R = useMemo(() => radar({...d, kur: t}), [t.not]), ad = L[i][0], o0 = Math.min(1.1, (h - 96) / H), [px, py, bu] = ODAK[ad], ol = son ? o0 : o0 * bu, fx = (Math.min(560, w * .44) + w) / 2, X = fx - w / 2 - (son ? 210 : 210 + (px - 210) * .62) * ol, Y = -(son ? 0 : (py - 298) * .62) * ol - 4, hafta = haftaSay(), GUNL = t.tarih;
  useEffect(() => { const z = setTimeout(() => setS(1), 900); return () => clearTimeout(z); }, []);
  const tamam = {ad: t.ad.trim().length > 0, resim: true, imza: true, desen: true, durum: t.not !== undefined, kapsul: true}[ad];
  const kaydet = () => { const {...k} = t; k.ad = k.ad.trim(); k.not = k.not === 0 ? null : k.not; k.tarih = k.tarih || GUNL; depo.yaz({kur: k}); hemenKaydet(); };
  const kapat = () => { kaydet(); setSon(true); setTimeout(() => setS(0), duzen ? 500 : 2500); setTimeout(() => bitti(t), duzen ? 1500 : 3700); };
  const ileri = () => { if (!tamam) return; ses.kagit(); if (i + 1 < L.length) { setI(i + 1); setEn(e => Math.max(e, i + 1)); } else kapat(); };
  const muhurle = () => { const m = mk.trim(); setRit(m); depo.yaz({kapsul: {t: m, tarih: Date.now()}}); };
  const tus = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); ileri(); } };
  const GOVDE = {
    ad: <><h2>Adın ne?</h2><p>İsimliğe ve pasaporta bu yazılacak.</p><div className="ak"><input className="kyg" autoFocus value={t.ad} maxLength={22} placeholder="Adın" aria-label="Adın" spellCheck="false" autoComplete="off" onChange={e => { ses.daktilo(); yaz({ad: e.target.value}); }} onKeyDown={tus} /></div></>,
    resim: <><h2>Vesikalık</h2><p>Fotoğraf verirsen banknotlardaki gibi çizgiye çevrilir. Vermezsen büst kalır.</p><div className="ak" style={{marginTop: 16}}><Foto t={t} yaz={yaz} /></div></>,
    imza: <><h2>İmzanı at</h2><p>Fareyle, izleme dörtgeniyle ya da kalemle. Düzgün olması gerekmiyor.</p><div className="ak" style={{marginTop: 20}}><ImzaAlani cizgi={t.imza} degis={c => yaz({imza: c})} w={400} /></div></>,
    desen: <><h2>Desenini çevir</h2><p>Paraların arkasındaki bu çizgiler tek bir kosinüs. Üç sayısını değiştir, desen sana kalsın.</p><div className="ak"><Desen t={t} yaz={yaz} /></div></>,
    durum: <><h2>Nereden başlıyorsun?</h2><p>7 Radarı ilk tahminini buradan kurar. Sonrasını yalnız cevaplarından öğrenir.</p><div className="ak"><div className="kys"><span>Son matematik notun</span><div className="ntl">{[1, 2, 3, 4, 5, 6, 7].map(n => <button key={n} className={t.not === n ? 's' : ''} aria-pressed={t.not === n} onClick={() => { ses.damga(); yaz({not: n}); }}>{n}</button>)}</div><button className={'bag ' + (t.not === 0 || t.not === null ? 'kln' : '')} onClick={() => { ses.tik(); yaz({not: 0}); }}>Bilmiyorum</button></div>
      <div className="kys"><span>Ekrana kalemle yazabiliyor musun?</span><div className="ikl">{[['Evet', true], ['Hayır', false]].map(([x, v]) => <button key={x} className={t.kalem === v ? 's' : ''} aria-pressed={t.kalem === v} onClick={() => { ses.tik(); yaz({kalem: v}); }}>{x}</button>)}</div><small className="kck soluk">Evet dersen sınav kâğıtlarının yanında karalama kâğıdı açık gelir.</small></div>
      <div className="kys"><span>IA teslim tarihin</span><TarihDamga deger={t.iaT} degis={v => yaz({iaT: v})} /><small className="kck soluk">{t.iaT ? <>{iaYaz(t.iaT)} <button className="bag" onClick={() => { ses.kagit(); yaz({iaT: ''}); }}>Sil</button></> : 'Tamburları çevir. Belli değilse dokunma.'}</small></div></div></>,
    kapsul: <><h2>Kasım 2027’deki sana</h2><p>Bir şey yaz, mühürleyelim. Sınav gününe kadar sen de açamazsın.</p><div className="ak" style={{marginTop: 14}}><div className="kmk"><textarea autoFocus value={mk} maxLength={280} placeholder="Sınavdan bir gece önceki sana…" aria-label="Kapsül mektubu" onChange={e => setMk(e.target.value)} onKeyDown={e => e.stopPropagation()} /></div></div></>,
  }[ad];
  const P = useMemo(() => [<PasKapak hex={PASAPORT(R.not)[1]} desen={t.desen} />, <div className="syf sol psi" style={{backgroundImage: `${tel('#8a3b4c', .42, t.desen, {R: 205, cx: 210, cy: 298, kat: 12})}, var(--dokuma)`}} />, null, <div className="syf psk ark" style={{'--kr': PASAPORT(R.not)[1]}} />], [t.desen, R.not]);
  P[2] = <><Kimlik d={{...d, kur: {...t, ad: t.ad.trim() || '…'}}} R={R} canli={son} masa />{son && !duzen && <Damga yazi="Kabul edildi" alt={new Date().toLocaleDateString('tr-TR', {day: 'numeric', month: 'long', year: 'numeric'})} w={146} don={-11} gecik={1.1} stil={{left: 10, top: 244, zIndex: 3}} sar={() => sars(1, .5)} />}</>;
  return <><div className="ksah"><Kitap w={W} h={H} sayfa={P} s={s} x={X} y={Y} olcek={ol} egim={9} kalin={9} sinif="pas" /></div>
    <div className="sahne3"><AnimatePresence mode="popLayout">{!son && !rit && <Evrak key={ad} sinif="kyd"><div className="bant"><span><b>{duzen ? 'Kimliği düzenle' : 'Koltuk kaydı'}</b></span><span className="adimlar" aria-label={`${L.length} adımdan ${i + 1}.`}>{L.map(([k, y], j) => <button key={k} aria-label={y} title={y} disabled={!duzen && j > en} onClick={() => { ses.kagit(); setI(j); }}><i className={j < i ? 'gec' : j === i ? 'bu' : ''} /></button>)}</span></div>{GOVDE}
      <div className="dip">{ad === 'kapsul' ? <><Dg bas disabled={mk.trim().length < 3} onClick={muhurle}>Mühürle</Dg><button className="bag" onClick={kapat}>Sonra yazarım</button></> : <><Ana disabled={!tamam} onClick={ileri}>{i + 1 === L.length ? 'Kaydet' : ad === 'resim' && !t.resim ? 'Büst kalsın' : ad === 'imza' && !t.imza.length ? 'Sonra atarım' : 'Devam'}</Ana>{duzen && i + 1 < L.length && <button className="bag" onClick={kapat}>Kaydet ve dön</button>}</>}{i > 0 && <button className="bag soluk" onClick={() => { ses.kagit(); setI(i - 1); }}>Geri</button>}</div></Evrak>}</AnimatePresence></div>
    {rit && <ZarfRitueli metin={rit} ad={t.ad.trim()} hedef={null} bitti={() => { setRit(null); kapat(); }} />}
    {duzen && !son && <div className="vkc"><button className="bag2" onClick={() => git('pasaport')}>Vazgeç <kbd>Esc</kbd></button></div>}</>;
}

/* ---------- isimlik ---------- */
function Isimlik({ad, bitti}) { const [y, setY] = useState(0), gun = kalanGun();
  useEffect(() => { const a = motor.al('salon').api, L = []; a.D.don = 0; motor.karart(0, 1.4); a.isik7(1, 1); a.bak('isimlik', 2.6); L.push(setTimeout(() => { a.ad(ad, 2.4); ses.disli(); }, 1700)); for (let i = 0; i < 9; i++) L.push(setTimeout(() => ses.kalem(), 1750 + i * 250)); L.push(setTimeout(() => { ses.zafer(); setY(1); a.bak('koltuk', 5, 'power1.inOut'); }, 4300), setTimeout(() => setY(2), 7000)); onHazir('kure'); return () => L.forEach(clearTimeout); }, []);
  return <><i className="agk" /><div className="alty" key={y}>{y > 0 && <Alty s={y === 1 ? `${ad}, bu koltuk senin.` : `Sınava ${gun} gün var. İlk eksi Cenevre’de kayboldu.`} />}</div>{y === 2 && <motion.div className="akd alt2" initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0, transition: {delay: .9}}}><Ana onClick={bitti}>Haritayı aç</Ana></motion.div>}</>; }

export function AcilisEkran({duzen, film}) {
  const [as, setAs] = useState(duzen ? 'masa' : film ? 'film' : 'kapak'), hafta = haftaSay(), adR = useRef(''), F = useMemo(FILM, []);
  useEffect(() => { sahneye('salon', {murekkep: '#ffd9a8', nokta: [.5, .5]}); const A = motor.al('salon'); A.rig.kes({x: 0, y: 0, z: 1}); if (as === 'kapak') { motor.karart(1, .01); A.api.D.kapi = 0; A.api.bak('disari', .01); } return () => { muzik.dur(); motor.karart(0, .8); }; }, []);
  useEffect(() => { if (as !== 'masa') return; const A = motor.al('salon'); A.api.kapi(1, .01); A.api.isik7(1, .8); A.api.bak('koltuk', duzen ? .01 : 1.8); A.rig.git({x: -.2}, 1.4); motor.karart(.5, 1.4); if (!duzen) muzik.basla(0, 0); return () => { A.rig.git({x: 0}, 1.2); }; }, [as]);
  useEffect(() => { const g = e => { if (e.key !== 'Escape') return; if (duzen) git('pasaport'); else if (as === 'film') filmBitti(); }; addEventListener('keydown', g); return () => removeEventListener('keydown', g); }, [as]);
  const filmBitti = useCallback(() => { if (film) return git('kure'); setAs('ara'); motor.karart(1, .7); ses.gurle(1); setTimeout(() => setAs(x => x === 'ara' ? 'masa' : x), 2700); }, []);
  return <motion.div exit={{opacity: 0, transition: {duration: .5}}}>
    <AnimatePresence>{as === 'kapak' && <Kapak key="k" basla={() => { ses.damga(); setAs('film'); }} />}
      {as === 'film' && <Film key="f" kare={F} bitti={filmBitti} />}
      {as === 'ara' && <motion.div key="a" className="aray" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0, y: -40, transition: {duration: .6}}}><h1><span className="bs">{hafta} hafta önce</span></h1></motion.div>}</AnimatePresence>
    {as === 'masa' && <KayitMasasi duzen={duzen} bitti={t => { adR.current = t.ad.trim(); if (duzen) { motor.al('salon').api.ad(adR.current); git('pasaport'); } else setAs('isimlik'); }} />}
    {as === 'isimlik' && <Isimlik ad={adR.current} bitti={() => { ses.damga(); git('kure'); }} />}
  </motion.div>;
}
