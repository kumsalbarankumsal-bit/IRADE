// Ana ekran: canlı küre, sıradaki şehir ve tek düğme
import {useEffect, useMemo, useRef, useState, useCallback} from 'react';
import {motion, AnimatePresence, gsap, Dg, Ana, giyos, useTus, Akan} from './parca.jsx';
import {motor, sahneye, api, git, ekran, onHazir, kaydir} from './yonetmen.js';
import {SEHIRLER, SEHIR, ALAN} from '../veri/sehirler.js';
import {KOLTUK} from '../veri/koltuklar.js';
import {VAKALAR, VAKA} from '../veri/vakalar.js';
import {SEZON} from '../veri/sezon.js';
import {depo, bekleyenHata, bugun, gelenKartlar, guc, kasaAl} from '../depo.js';
import {KONU_KART} from '../veri/kartlar.js';
import {radar, kalanGun, iaGun} from '../radar.js';
import {halkalar} from './soygun.jsx';
import {ses, muzik} from '../ses.js';
import {etiketDuzeni} from './etiket.js';
import {Tanitim} from './tanitim.jsx';

const bittiMi = (d, k) => !!d.vaka[k]?.bitti;
/** Oturulan koltuğun sıradaki şehri */
export const siradaki = (d, z = d.sezon || 0) => VAKALAR.find(v => v.sezon === z && !bittiMi(d, v.kod));
/** Henüz bitmemiş ilk koltuk */
export const bosKoltuk = d => SEZON.find(z => !kasaAl(d, z.i).acildi)?.i ?? -1;
/** Şehir ışıkları: gerçek ilerleme */
export function durumlar(d) { const s = siradaki(d), R = radar(d), kr = new Set(bekleyenHata(d).map(h => h.konu)); return SEHIRLER.map((x, i) => { const b = d.vaka[x.kod]?.bitti; if (b) return kr.has(x.kod) ? {tur: 'kriz'} : {tur: 'yanik', guc: Math.max(.25, Math.min(1, (R.konu[i].p - .25) / .6))}; if (s?.kod === x.kod) return {tur: 'bekler'}; const kl = (KONU_KART[x.kod] || []).filter(id => d.kart[id]); if (kl.length) return {tur: 'soluk', guc: .3 + .6 * kl.reduce((a, id) => a + guc(d, id), 0) / kl.length}; if (x.alan === (d.sezon || 0)) return {tur: 'soluk', guc: .5}; if (d.kanit[x.kod]?.a) return {tur: 'soluk', guc: .3}; return {tur: 'kapali'}; }); }
const SURE = [['2 dk', 2, 'Canım istemiyor'], ['12 dk', 12, 'Günlük'], ['50 dk', 50, 'Uzun masa']];
const nok = e => [e.clientX / innerWidth, e.clientY / innerHeight];


/** Haritaya ilk gelişte beş koltuk tanıtılır; bir vakadan ya da kasadan dönerken araya girmez */
export function KureEkran(p) { const [tan, setTan] = useState(() => { const d = depo.al(); return !!d.kur && !d.tanitim && !p.yeni && !p.final; }); return tan ? <Tanitim Etiket={SehirEtiketi} durumlar={durumlar} bitti={() => setTan(false)} /> : <Harita {...p} />; }
function Harita({gelen, sonraki, yeni, final}) {
  const d = depo.kullan(), [sec, setSec] = useState(null), [ust, setUst] = useState(-1), [k, setK] = useState(d.ayar.sure ?? 1), s = siradaki(d), Z = SEZON[d.sezon || 0], KS = kasaAl(d), R = useMemo(() => radar(d), [d.kanit, d.kur]), bitti = Z.kodlar.filter(k => bittiMi(d, k)).length, vizeler = VAKALAR.filter(v => bittiMi(d, v.kod)).length, bek = bekleyenHata(d).length;
  // sahne ve olaylar
  useEffect(() => {
    let c = motor.tuval, kap = false; const g0 = gelen ? SEHIR[gelen] : null; sahneye('kure', {sure: 1.5, nokta: ekran.al().rota.nokta || [.5, .5], murekkep: '#ffd9e6'}); const a = motor.al('kure').rig ? motor.al('kure') : null, A = a; kaydir(false, .01); A.donus = true; A.kilitle(false); A.durum(durumlar(depo.al())); A.sec(-1);
    if (g0) { A.bak.lo = g0.lon; A.bak.la = g0.lat; A.zoom.v = 2.2; A.yakin(2.75, 2.6); } else { A.yakin(2.75, 2.2); A.don(17, 40, 2.2); }
    // sezon finali: çalınan işaretler şehirlerine dağılır
    if (final) { const z = SEZON[depo.al().sezon || 0]; z.kodlar.forEach((k, i) => setTimeout(() => { if (!kap && k !== z.kasa) { A.ucus(SEHIR[z.kasa].i, SEHIR[k].i, 2.6, '#ffd98a'); ses.tik(.8 + i * .12); } }, 1500 + i * 260)); }
    if (yeni && sonraki) { const i = SEHIR[gelen].i, j = SEHIR[sonraki].i; setTimeout(() => { if (kap) return; ses.ucus(2.2); A.ucus(i, j, 2.4); A.don((SEHIRLER[i].lon + SEHIRLER[j].lon) / 2, (SEHIRLER[i].lat + SEHIRLER[j].lat) / 2, 1.3, 'power2.in').eventCallback('onComplete', () => { if (!kap) A.sehreDon(j, 1.5); }); gsap.delayedCall(2.5, () => { if (!kap) { A.sec(j); ses.zil(); } }); }, 1100); } else { const j = siradaki(depo.al()); if (j) A.sec(SEHIR[j.kod].i); }
    const b = e => { A.basla(e); c.setPointerCapture?.(e.pointerId); c.style.cursor = 'grabbing'; }, m = e => { A.surukle(e); if (!e.buttons) { const v = A.vur(e.clientX, e.clientY); setUst(v); c.style.cursor = v >= 0 ? 'pointer' : 'grab'; } }, u = e => { const y = A.birak(); c.style.cursor = 'grab'; if (y < 6) { const v = A.vur(e.clientX, e.clientY, 30); if (v >= 0) { ses.tik(1.2); setSec(v); A.sec(v); A.sehreDon(v, 1.2); } else setSec(null); } }, w = e => { e.preventDefault(); A.teker(e.deltaY); };
    c.addEventListener('pointerdown', b); c.addEventListener('pointermove', m); c.addEventListener('pointerup', u); c.addEventListener('wheel', w, {passive: false}); c.style.cursor = 'grab'; const j = siradaki(depo.al()); if (j) onHazir(j.kod); muzik.dur();
    return () => { kap = true; c.style.cursor = ''; c.removeEventListener('pointerdown', b); c.removeEventListener('pointermove', m); c.removeEventListener('pointerup', u); c.removeEventListener('wheel', w); };
  }, []);
  useEffect(() => { motor.al('kure').durum(durumlar(d)); }, [d.vaka, d.kanit, d.hata, d.kart, d.sezon]);
  /** Başka bir koltuğa geç: o koltuğun şehirleri yanar */
  const otur = useCallback(i => { if (i === (depo.al().sezon || 0)) return; ses.damga(); depo.yaz({sezon: i}); setSec(null); const A = motor.al('kure'), z = SEZON[i], v = siradaki(depo.al(), i), j = SEHIR[v?.kod || z.kasa].i; A.sec(j); A.sehreDon(j, 1.7); z.kodlar.filter(k => SEHIR[k].i !== j).forEach((k, q) => setTimeout(() => { if (motor.sahne === A && (depo.al().sezon || 0) === i) { A.ucus(j, SEHIR[k].i, 1.5, KOLTUK[i].r, .7, .26); ses.tik(.7 + q * .09); } }, 700 + q * 90)); if (v) onHazir(v.kod); }, []);
  useEffect(() => { const z = setInterval(etiketDuzeni, 240); return () => clearInterval(z); }, []);
  const vakaAc = useCallback((kod, ad = 'vaka') => { const A = motor.al('kure'), i = SEHIR[kod].i; if (SEHIR[kod].alan !== (depo.al().sezon || 0)) depo.yaz({sezon: SEHIR[kod].alan}); ses.ucus(1.4); A.kilitle(true); A.sehreDon(i, .9); A.yakin(1.75, 1.15, 'power2.in'); setTimeout(() => git({ad, kod, nokta: A.ekran(i)}), 820); }, []);
  const basla = useCallback(() => { ses.damga(); depo.yaz(q => ({ayar: {...q.ayar, sure: k}})); git({ad: 'seans', dk: SURE[k][1]}); }, [k]); useTus(basla, [' ']);
  const goster = new Set(); Z.kodlar.forEach(k => goster.add(SEHIR[k].i)); if (ust >= 0) goster.add(ust); const S = sec != null ? SEHIRLER[sec] : null;
  return <motion.div initial={{opacity: 0}} animate={{opacity: 1, transition: {delay: .5, duration: .7}}} exit={{opacity: 0, transition: {duration: .3}}}>
    <header className="ustsol"><h1>Yedinci Koltuk</h1><p>{KS.acildi ? Z.bitti : bitti === Z.kodlar.length ? Z.hazir : bitti ? Z.kalan(Z.kodlar.length - bitti) : Z.basla}{bek > 0 && <> <button className="bag" style={{color: 'var(--vv)'}} onClick={() => git('var')}>{bek} pozisyon VAR’da bekliyor.</button></>}</p><Koltuklar d={d} otur={otur} /></header>
    <button className="sagust" onClick={() => git('radar')}><span className="tah"><Akan v={R.not} /></span><span style={{fontSize: 14.5}}>{R.olculen < 3 ? 'ilk tahmin' : 'bugünkü tahmin'}{R.notAlt !== R.notUst ? `, ${R.notAlt}–${R.notUst} arası` : ''}</span><small>Kasım 2027’ye {kalanGun()} gün</small>{iaGun(d) > 0 && <small>IA teslimine {iaGun(d)} gün</small>}</button>
    {[...goster].map(i => <SehirEtiketi key={i} i={i} yn={!!d.vaka[SEHIRLER[i].kod]?.bitti} onemli={s?.kod === SEHIRLER[i].kod || i === ust || i === sec} />)}
    <AnimatePresence>{S ? <motion.aside className="gorev" key={'s' + sec} initial={{y: 40, opacity: 0, rotate: -2}} animate={{y: 0, opacity: 1, rotate: 0}} exit={{y: 40, opacity: 0}} transition={{type: 'spring', stiffness: 220, damping: 22}}><div className="kck soluk">{KOLTUK[S.koltuk].ad}, {S.kod}</div><h3>{S.ad}</h3><p><b>{S.konu}.</b> {S.olay}</p><div style={{display: 'flex', gap: 12, alignItems: 'center'}}><Ana tus={['Enter']} onClick={() => vakaAc(S.kod)}>{d.vaka[S.kod]?.bitti ? 'Yeniden oyna' : d.vaka[S.kod]?.adim ? 'Kaldığın yerden' : 'Vakayı aç'}</Ana><button className="bag" onClick={() => vakaAc(S.kod, 'dosya')}>Formül turu</button><button className="bag" onClick={() => { setSec(null); }}>Kapat</button></div></motion.aside>
      : s ? <motion.aside className="gorev" key={'g' + s.kod} initial={{y: 40, opacity: 0}} animate={{y: 0, opacity: 1, transition: {delay: yeni ? 3 : .4, type: 'spring', stiffness: 180, damping: 22}}} exit={{y: 40, opacity: 0}}><div className="kck soluk">{KOLTUK[Z.i].ad}, şehir {Z.kodlar.indexOf(s.kod) + 1} / {Z.kodlar.length}</div><h3>{s.yer}{/^\d/.test(s.tarih) ? ', ' + s.tarih : ''}</h3><p><b>{s.baslik}{/[?!.…]$/.test(s.baslik) ? '' : '.'}</b> {SEHIR[s.kod].olay}</p><Ana tus={['Enter']} onClick={() => vakaAc(s.kod)}>{d.vaka[s.kod]?.adim ? 'Kaldığın yerden' : 'Vakayı aç'}</Ana></motion.aside>
      : <motion.aside className="gorev" key={'k' + Z.i} initial={{y: 40, opacity: 0}} animate={{y: 0, opacity: 1}} exit={{opacity: 0}}><Bitis d={d} Z={Z} KS={KS} otur={otur} /></motion.aside>}</AnimatePresence>
    <Muhur k={k} setK={setK} basla={basla} />
    <button className="ayrd" onClick={() => git('ayar')} aria-label="Ayarlar"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9" stroke="currentColor" strokeWidth="1.6" /><circle cx="15" cy="7" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="9" cy="17" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>Ayarlar</button>
    <nav className="dil" aria-label="Bölümler">{[['sinav', 'Sınav salonu', d.sinav.acik ? 'yarım kâğıt var' : d.sinav.kayit.length ? `son kâğıt ${d.sinav.kayit[0].al} / ${d.sinav.kayit[0].top}` : 'Paper 1 ve 2'], ['pasaport', 'Pasaport', `${vizeler} vize`], ['kitapcik', 'Kitapçık', gelenKartlar(d).length ? `${gelenKartlar(d).length} kart bekliyor` : "kart yok"], ['disli', 'Dişli odası', `${Object.values(d.disli).filter(x => x >= 1).length} / 14 dişli`], ['var', 'VAR odası', bek ? `${bek} pozisyon` : 'boş'], ['telgraf', 'Telgraf', d.telgraf.son === bugun() ? 'bugünkü çözüldü' : 'yeni telgraf'], ['soygun', 'Kasa', KS.acildi ? 'açıldı' : `${halkalar(d).filter(Boolean).length} / 5 halka`]].map(([ad, t, alt], i) => <motion.button key={ad} className={(ad === 'sinav' && d.sinav.acik) || (ad === 'var' && bek) || (ad === 'telgraf' && d.telgraf.son !== bugun()) ? 'cg' : ''} initial={{x: 160}} animate={{x: 26, transition: {delay: .6 + i * .06, type: 'spring', stiffness: 190, damping: 20}}} whileHover={{x: 0}} onClick={() => { ses.kagit(); git(ad); }}>{t}<small>{alt}</small></motion.button>)}</nav>
  </motion.div>;
}

/** Beş koltuk: her birinin çalınan işareti ve ilerleme halkası */
function Koltuklar({d, otur}) { const z0 = d.sezon || 0; return <div className="kltl" role="radiogroup" aria-label="Koltuk seç">{SEZON.map((z, i) => { const n = z.kodlar.filter(k => bittiMi(d, k)).length, o = n / z.kodlar.length, s = i === z0, K = KOLTUK[i], C = 2 * Math.PI * 18; return <motion.button key={i} role="radio" aria-checked={s} className={s ? 's' : ''} style={{'--kr': K.r}} onClick={() => otur(i)} initial={{x: -60, opacity: 0}} animate={{x: 0, opacity: 1, transition: {delay: .7 + i * .07, type: 'spring', stiffness: 190, damping: 21}}}><span className="kltm"><svg viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="18" fill="rgba(10,3,16,.62)" stroke={K.r} strokeOpacity=".34" strokeWidth="1.4" /><motion.circle cx="21" cy="21" r="18" fill="none" stroke={K.r} strokeWidth="2.6" strokeLinecap="round" transform="rotate(-90 21 21)" strokeDasharray={C} initial={false} animate={{strokeDashoffset: C * (1 - o)}} transition={{duration: 1.1, ease: 'easeOut'}} style={{opacity: o ? 1 : 0}} />{s && <motion.g initial={{rotate: -90, opacity: 0}} animate={{rotate: 0, opacity: .9}} transition={{duration: .9}} style={{transformOrigin: '21px 21px'}}><circle cx="21" cy="21" r="14.4" fill="none" stroke={K.r} strokeWidth="2.4" strokeDasharray=".8 2.6" /></motion.g>}</svg><b>{kasaAl(d, i).acildi ? '✓' : z.yazi}</b></span><span className="klta">{K.ad}<small>{K.dosya}, {n} / {z.kodlar.length}</small></span></motion.button>; })}</div>; }
/** Şehirleri biten koltuğun kartı: kasa, sonra sıradaki koltuk */
function Bitis({d, Z, KS, otur}) { const y = bosKoltuk(d), son = y < 0, film = son && !d.kapanis; useEffect(() => { if (son) onHazir('salon'); }, [son]); if (!KS.acildi) return <><div className="kck soluk">{Z.sira} sezonun finali</div><h3>Kasa</h3><p>Beş konudan tek soru. Beş halka, bir kapı.</p><Dg bas onClick={() => git('soygun')}>Soyguna başla</Dg></>;
  return <><div className="kck soluk">{Z.sira} sezon bitti</div><h3>{son ? 'Yedinci koltuk' : KOLTUK[y].ad}</h3><p>{son ? film ? 'Beş kasa açıldı. Salonun kapısı aralık; içeride seni bekliyorlar.' : 'Beş koltuğun beşi de tamam. Bundan sonrası prova: uzun masa, telgraf, VAR.' : `${KOLTUK[y].dosya}. ${KOLTUK[y].soz}`}</p><div style={{display: 'flex', gap: 12, alignItems: 'center'}}>{film ? <Dg bas onClick={() => git('kapanis')}>Salona gir</Dg> : son ? <Dg bas onClick={() => git({ad: 'seans', dk: 50})}>Masaya otur</Dg> : <Dg bas onClick={() => otur(y)}>Bu koltuğa geç</Dg>}<button className="bag" onClick={() => git('soygun')}>Kasayı tekrar aç</button></div></>; }

const YON = {'1.6': 'solust', '1.9': 'sol', '1.8': 'sagalt', '1.2': 'ust', '1.1': 'solalt', '4.2': 'sagalt', '2.6': 'solust'};
function SehirEtiketi({i, yn, onemli}) { const r = useRef(); useEffect(() => { const A = motor.al('kure'), v = {isVector3: true}; const n = A.yp[i].clone(); const izle = () => n.copy(A.yp[i]).applyMatrix4(A.kure.matrixWorld); motor.dinle.add(izle); const c = motor.etiketle(r.current, n, {sahne: A, arka: q => A.onde(q)}); return () => { c(); motor.dinle.delete(izle); }; }, [i]); return <span ref={r} data-once={YON[SEHIRLER[i].kod]} data-o={onemli ? 1 : 0} className={'sehirE ' + (yn ? 'yn' : '')} style={{visibility: 'hidden'}}><span style={{opacity: onemli ? 1 : .86, fontSize: onemli ? 15.5 : 13}}>{SEHIRLER[i].ad.replace(/, .*/, '')}</span></span>; }
/** Tek düğme: üstüne süre seçilen dönen mühür */
export function Muhur({k, setK, basla}) { const r = useRef(); useEffect(() => { const t = gsap.to(r.current, {rotation: 360, duration: 80, repeat: -1, ease: 'none', transformOrigin: '50% 50%'}); return () => t.kill(); }, []);
  return <div className="muhur"><svg viewBox="0 0 224 224" aria-hidden="true"><g ref={r}><path d={giyos({R: 108, a: .115, b: 18, k: 1, cx: 112, cy: 112, kat: 9})} fill="none" stroke="#ffd9a8" strokeOpacity=".55" strokeWidth=".9" /></g></svg><button className="orta" onClick={basla}>Başla<small>{SURE[k][2]}</small></button>
    {SURE.map(([t], i) => <button key={t} className={'sr2 ' + (i === k ? 's' : '')} aria-pressed={i === k} style={[{left: -62, top: 132}, {left: '50%', top: -30, transform: 'translateX(-50%)'}, {right: -64, top: 132}][i]} onClick={() => { ses.tik(1 + i * .2); setK(i); }}>{t}</button>)}</div>; }
export {SURE};
