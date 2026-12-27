// Ayarlar: bıçaklı şalterler, yedek ve sıfırlama. Şafak ışığı ile perde de burada yaşar.
import {useEffect, useRef, useState} from 'react';
import {motion, AnimatePresence, Evrak, Ana, Dg, useTus, gsap} from './parca.jsx';
import {motor, sahneye, git, kaydir, bildir, sars} from './yonetmen.js';
import {depo, BOS, hemenKaydet, bugun} from '../depo.js';
import {ses, sesSeviye} from '../ses.js';
import {BOYUTLAR} from '../boyut.js';

/** Bıçaklı şalter: kol iner, kontakta kıvılcım çakar */
function Salter({ad, alt, acik, degis}) {
  const kol = useRef(), kv = useRef(), ilk = useRef(true);
  useEffect(() => { const t = gsap.timeline(); if (ilk.current) { ilk.current = false; gsap.set(kol.current, {rotation: acik ? 0 : -58, svgOrigin: '60 128'}); return; } t.to(kol.current, {rotation: acik ? 0 : -58, svgOrigin: '60 128', duration: acik ? .26 : .5, ease: acik ? 'power3.in' : 'back.out(1.6)'}); if (acik) t.add(() => { ses.disli(); ses.damga(); sars(.3, .25); }).fromTo(kv.current.children, {scale: 0, opacity: 1, transformOrigin: '50% 100%'}, {scale: 1, opacity: 0, duration: .42, stagger: .012, ease: 'power2.out'}); return () => t.kill(); }, [acik]);
  return <button className={'slt ' + (acik ? 'a' : '')} role="switch" aria-checked={!!acik} onClick={() => { if (acik) ses.disli(); degis(!acik); }}><svg viewBox="0 0 120 168" aria-hidden="true"><rect x="14" y="6" width="92" height="156" rx="5" fill="#2a0c10" stroke="#8a5a2a" strokeWidth="1.6" /><path d="M22 14h76v140H22z" fill="none" stroke="#8a5a2a" strokeOpacity=".45" />{[[24, 16], [96, 16], [24, 152], [96, 152]].map(([x, y]) => <g key={x + '' + y}><circle cx={x} cy={y} r="3.4" fill="#b98a48" /><path d={`M${x - 2} ${y - 2}l4 4`} stroke="#3a1a08" strokeWidth="1" /></g>)}
    <g fill="#d8a653" stroke="#5a2a10" strokeWidth="1.2"><path d="M44 34h8v22h-8zM68 34h8v22h-8z" /><path d="M40 122h40v12H40z" /><circle cx="60" cy="128" r="7.5" /></g>
    <g ref={kv} stroke="#ffe9b0" strokeWidth="2" strokeLinecap="round">{[-70, -38, -12, 12, 38, 70].map(a => <path key={a} d="M0 0V-18" transform={`translate(60 38) rotate(${a}) translate(0 -8)`} opacity="0" />)}</g>
    <g ref={kol}><path d="M54 128V38q6-6 12 0v90z" fill="#e7bd6c" stroke="#5a2a10" strokeWidth="1.2" /><path d="M57 118V44M60 120V42M63 118V44" stroke="#8a5a2a" strokeWidth=".8" /><path d="M52 40V20q0-9 8-9t8 9v20z" fill={acik ? '#c8371b' : '#7a2a1c'} stroke="#3a0a08" strokeWidth="1.2" /><path d="M56 34V20q0-4 3-5" stroke="#ffb09a" strokeOpacity=".7" strokeWidth="1.8" fill="none" strokeLinecap="round" /></g></svg><b>{ad}</b><small>{alt}</small></button>;
}
/** Yan yana birkaç seçenekten biri */
function Secim({ad, alt, L, v, degis, tek}) { const s = <div><span><b>{ad}</b>{alt && <small>{alt}</small>}</span><div className="byt k" role="radiogroup" aria-label={ad}>{L.map(([d, t]) => <button key={t} role="radio" aria-checked={d === v} onClick={() => { ses.tik(); degis(d); }}>{t}</button>)}</div></div>; return tek ? <div className="ayl">{s}</div> : s; }
const indir = (ad, t) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], {type: 'application/json'})); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };

export function AyarEkran() {
  const a = depo.kullan(d => d.ayar), k = depo.kullan(d => d.kur), son = depo.kullan(d => d.kapanis), dosya = useRef(), [bol, setBol] = useState('gor'), [sor, setSor] = useState(null), yaz = o => { depo.yaz(d => ({ayar: {...d.ayar, ...o}})); hemenKaydet(); };
  useEffect(() => { sahneye('kure', {murekkep: '#ffd9e6', nokta: [.2, .9]}); const A = motor.al('kure'); A.kilitle(true); A.donus = true; A.sec(-1); A.yakin(2.5, 1.6); kaydir(true, 1.2); const g = e => { if (e.key === 'Escape') git('kure'); }; addEventListener('keydown', g); return () => { A.kilitle(false); kaydir(false, .6); removeEventListener('keydown', g); }; }, []);
  const yedek = async () => { const s = JSON.stringify(depo.al()), ad = `yedinci-koltuk-${bugun()}.json`; if (window.koltuk?.yedekAl) { if (await window.koltuk.yedekAl(ad, s)) bildir('Yedek kaydedildi.'); } else { indir(ad, s); bildir('Yedek indirildi.'); } };
  const al = async f => { if (!f) return; try { const v = JSON.parse(await f.text()); if (!v || typeof v !== 'object' || !v.gun || !v.kart) throw 0; setSor({tur: 'yukle', v, n: Object.keys(v.gun).length}); ses.kagit(); } catch { ses.yanlis(); bildir('Bu dosya Yedinci Koltuk yedeği değil.'); } };
  const uygula = () => { if (sor.tur === 'yukle') { depo.sifirla({...BOS, ...sor.v, ayar: {...BOS.ayar, ...(sor.v.ayar || {})}, settings: BOS.settings}); hemenKaydet(); bildir('Yedekteki kayıt yerine geldi.'); git('kure'); } else { depo.sifirla({...BOS, tohum: depo.al().tohum}); hemenKaydet(); git('acilis'); } };
  return <motion.div initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0, transition: {duration: .3}}}><div className="sahne3"><AnimatePresence mode="popLayout">
    {!sor ? <Evrak key="a" genis sinif="ayr"><div className="aysk"><h2>Ayarlar</h2><div role="tablist">{[['gor', 'Görünüm'], ['ses', 'Ses ve saat'], ['kay', 'Kayıt']].map(([k2, t]) => <button key={k2} role="tab" aria-selected={bol === k2} onClick={() => { ses.kagit(); setBol(k2); }}>{t}</button>)}</div></div><div className="ak">
      {bol === 'gor' && <div className="ayl"><div className="dik"><span><b>Yazı boyutu</b><small>Pencereye göre ölçeklenir, 4K ekranda da aynı oranda durur. ⌘ + ve ⌘ − de değiştirir.</small></span><div className="byt" role="radiogroup" aria-label="Yazı boyutu">{BOYUTLAR.map((b, i) => <button key={b} role="radio" aria-checked={(a.boyut || 1) === b} onClick={() => { ses.tik(); yaz({boyut: b}); }}><i style={{fontSize: 13 + i * 3}}>A</i>%{Math.round(b * 100)}</button>)}</div></div>
        <Secim ad="Yazı kalınlığı" alt="Koyu seçenek harfleri kalınlaştırır, soluk yazıları koyulaştırır." L={[[false, 'Normal'], [true, 'Koyu']]} v={!!a.koyu} degis={v => yaz({koyu: v})} />
        <Secim ad="Grafik" alt="Hafif seçenek pili korur. Uygulamayı yeniden açınca geçerli olur." L={[[false, 'Tam'], [true, 'Hafif']]} v={!!a.yalin} degis={v => yaz({yalin: v})} /></div>}
      {bol === 'ses' && <><Secim tek ad="Ses düzeyi" L={[[.35, 'Kısık'], [.65, 'Orta'], [1, 'Tam']]} v={a.duzey ?? 1} degis={v => { yaz({duzey: v}); ses.damga(); }} /><div className="slr"><Salter ad="Ses" alt="kâğıt, damga, daktilo" acik={a.ses} degis={v => yaz({ses: v})} /><Salter ad="Müzik" alt="doğru satırda kalabalıklaşır" acik={a.muzik} degis={v => yaz({muzik: v})} /><Salter ad="Şafak ışığı" alt="03.00–06.00 arası kısık" acik={a.safak} degis={v => yaz({safak: v})} /><Salter ad="Perde" alt="18.15’te masa kapanır" acik={a.perde} degis={v => yaz({perde: v})} /></div></>}
      {bol === 'kay' && <div className="ayl"><div><span><b>Kimlik</b><small>{k?.ad ? `${k.ad}, son not ${k.not || 'belirsiz'}` : 'Henüz kayıt yok'}</small></span><button className="bag" onClick={() => git({ad: 'acilis', duzen: true})}>Düzenle</button><button className="bag" onClick={() => git({ad: 'acilis', film: true})}>Filmi yeniden izle</button>{son && <button className="bag" onClick={() => git('kapanis')}>Kapanışı izle</button>}</div>
        <div><span><b>Yedek</b><small>Kaydın yalnız bu bilgisayarda duruyor. Ara sıra bir kopya al.</small></span><button className="bag" onClick={yedek}>Yedek al</button><button className="bag" onClick={() => dosya.current.click()}>Yedekten dön</button><input ref={dosya} type="file" accept="application/json,.json" hidden onChange={e => { al(e.target.files[0]); e.target.value = ''; }} /></div>
        <div><span><b>Baştan başla</b><small>Vizeler, kartlar ve kayıtlar silinir.</small></span><button className="bag" style={{color: 'var(--kalem)'}} onClick={() => { ses.kagit(); setSor({tur: 'sil'}); }}>Sıfırla</button></div></div>}</div>
      <div className="dip"><Ana onClick={() => git('kure')}>Haritaya dön</Ana><span className="kck soluk">Konuşmalar kurgu, yaşamöyküleri gerçek. Uygulama internete bağlanmaz.</span></div></Evrak>
      : <Evrak key="s"><h2>{sor.tur === 'sil' ? 'Her şey silinsin mi?' : 'Yedek yerine gelsin mi?'}</h2><p>{sor.tur === 'sil' ? 'Pasaport, vizeler, kartlar ve VAR kayıtları gider, film baştan başlar. Geri dönüşü yalnız yedekle olur.' : `Dosyada ${sor.n} günlük kayıt var. Şu anki kaydın yerine geçer.`}</p><div className="dip"><Dg bas onClick={() => { ses.damga(); uygula(); }}>{sor.tur === 'sil' ? 'Evet, sil' : 'Evet, yerine koy'}</Dg>{sor.tur === 'sil' && <button className="bag" onClick={yedek}>Önce yedek al</button>}<button className="bag soluk" onClick={() => setSor(null)}>Vazgeç</button></div></Evrak>}
  </AnimatePresence></div></motion.div>;
}

/* ---------- günün saati ---------- */
export function kipHesap(ay, gec, t = new Date()) { const s = t.getHours() * 60 + t.getMinutes(); if (ay.perde && gec !== geceAdi(t) && (s >= 1095 || s < 180)) return 'perde'; return ay.safak && s >= 180 && s < 360 ? 'safak' : ''; }
/** Gece yarısından sonrası önceki akşama sayılır */
const geceAdi = t => { const x = new Date(t); x.setHours(x.getHours() - 6); return x.toDateString(); };
export function GunKipi() {
  const ay = depo.kullan(d => d.ayar), [gec, setGec] = useState(null), [k, setK] = useState(() => kipHesap(ay, null));
  useEffect(() => { const f = () => setK(kipHesap(ay, gec)); f(); const z = setInterval(f, 15000); return () => clearInterval(z); }, [ay, gec]);
  useEffect(() => { document.documentElement.dataset.kip = k; motor?.safak(k === 'safak' ? 1 : 0); sesSeviye((k === 'safak' ? .38 : .8) * (ay.duzey ?? 1)); }, [k, ay.duzey]);
  return <AnimatePresence>{k === 'perde' && <Perde key="p" ac={() => { ses.kagit(); setGec(geceAdi(new Date())); }} />}</AnimatePresence>;
}
const KIVRIM = 'repeating-linear-gradient(90deg,#24040f 0,#4b0d24 9px,#7d1d3e 21px,#9c2c50 27px,#6b1533 36px,#31071a 52px,#1c030b 60px)';
function Perde({ac}) { useEffect(() => { ses.gurle(1.4); hemenKaydet(); }, []);
  return <motion.div className="prd pe" exit={{opacity: 1, transition: {duration: 1.3}}}>{[-1, 1].map(y => <motion.div key={y} className={'prk ' + (y < 0 ? 'l' : 'r')} style={{backgroundImage: KIVRIM}} initial={{x: y * 101 + '%', skewX: y * -5}} animate={{x: 0, skewX: 0}} exit={{x: y * 101 + '%', skewX: y * 5, transition: {duration: 1.2, ease: [.6, 0, .3, 1]}}} transition={{duration: 2.4, ease: [.3, .7, .2, 1], skewX: {type: 'spring', stiffness: 26, damping: 5, delay: 1.2}}}><i /></motion.div>)}
    <motion.div className="pry2" initial={{opacity: 0, y: 24}} animate={{opacity: 1, y: 0, transition: {delay: 2.1, duration: .9}}} exit={{opacity: 0, transition: {duration: .2}}}><h1>Perde indi</h1><p>Saat 18.15’i geçti. Kaydın duruyor, masa 03.00’te yeniden açılıyor.</p><button className="bag" onClick={ac}>Bu akşam yine de aç</button></motion.div></motion.div>; }
