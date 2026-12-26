// Ana ekran: canlı küre, sıradaki şehir ve tek düğme
import {useEffect, useMemo, useRef, useState, useCallback} from 'react';
import {motion, AnimatePresence, gsap, Dg, Ana, giyos, useTus, Akan} from './parca.jsx';
import {motor, sahneye, api, git, ekran, onHazir, kaydir} from './yonetmen.js';
import {SEHIRLER, SEHIR, ALAN} from '../veri/sehirler.js';
import {KOLTUK} from '../veri/koltuklar.js';
import {VAKALAR, VAKA} from '../veri/vakalar.js';
import {depo, bekleyenHata, bugun, gelenKartlar, guc} from '../depo.js';
import {KONU_KART} from '../veri/kartlar.js';
import {radar, kalanGun, iaGun} from '../radar.js';
import {halkalar} from './soygun.jsx';
import {ses, muzik} from '../ses.js';
import {etiketDuzeni} from './etiket.js';

export const siradaki = d => VAKALAR.find(v => !d.vaka[v.kod]?.bitti);
/** Şehir ışıkları: gerçek ilerleme */
export function durumlar(d) { const s = siradaki(d), R = radar(d), kr = new Set(bekleyenHata(d).map(h => h.konu)); return SEHIRLER.map((x, i) => { const b = d.vaka[x.kod]?.bitti; if (b) return kr.has(x.kod) ? {tur: 'kriz'} : {tur: 'yanik', guc: Math.max(.25, Math.min(1, (R.konu[i].p - .25) / .6))}; if (s?.kod === x.kod) return {tur: 'bekler'}; const kl = (KONU_KART[x.kod] || []).filter(id => d.kart[id]); if (kl.length) return {tur: 'soluk', guc: .3 + .6 * kl.reduce((a, id) => a + guc(d, id), 0) / kl.length}; if (d.kanit[x.kod]?.a || VAKA[x.kod]) return {tur: 'soluk', guc: .4}; return {tur: 'kapali'}; }); }
const SURE = [['2 dk', 2, 'Canım istemiyor'], ['12 dk', 12, 'Günlük'], ['50 dk', 50, 'Uzun masa']];
const nok = e => [e.clientX / innerWidth, e.clientY / innerHeight];


export function KureEkran({gelen, sonraki, yeni, final}) {
  const d = depo.kullan(), [sec, setSec] = useState(null), [ust, setUst] = useState(-1), [k, setK] = useState(d.ayar.sure ?? 1), s = siradaki(d), R = useMemo(() => radar(d), [d.kanit, d.kur]), bitti = VAKALAR.filter(v => d.vaka[v.kod]?.bitti).length, bek = bekleyenHata(d).length;
  // sahne ve olaylar
  useEffect(() => {
    let c = motor.tuval, kap = false; const g0 = gelen ? SEHIR[gelen] : null; sahneye('kure', {sure: 1.5, nokta: ekran.al().rota.nokta || [.5, .5], murekkep: '#ffd9e6'}); const a = motor.al('kure').rig ? motor.al('kure') : null, A = a; kaydir(false, .01); A.donus = true; A.kilitle(false); A.durum(durumlar(depo.al())); A.sec(-1);
    if (g0) { A.bak.lo = g0.lon; A.bak.la = g0.lat; A.zoom.v = 2.2; A.yakin(2.75, 2.6); } else { A.yakin(2.75, 2.2); A.don(17, 40, 2.2); }
    // sezon finali: eksiler dokuz şehre dağılır
    if (final) VAKALAR.forEach((v, i) => setTimeout(() => { if (!kap && v.kod !== '1.8') { A.ucus(SEHIR['1.8'].i, SEHIR[v.kod].i, 2.6, '#ffd98a'); ses.tik(.8 + i * .12); } }, 1500 + i * 260));
    if (yeni && sonraki) { const i = SEHIR[gelen].i, j = SEHIR[sonraki].i; setTimeout(() => { if (kap) return; ses.ucus(2.2); A.ucus(i, j, 2.4); A.don((SEHIRLER[i].lon + SEHIRLER[j].lon) / 2, (SEHIRLER[i].lat + SEHIRLER[j].lat) / 2, 1.3, 'power2.in').eventCallback('onComplete', () => { if (!kap) A.sehreDon(j, 1.5); }); gsap.delayedCall(2.5, () => { if (!kap) { A.sec(j); ses.zil(); } }); }, 1100); } else { const j = siradaki(depo.al()); if (j) A.sec(SEHIR[j.kod].i); }
    const b = e => { A.basla(e); c.setPointerCapture?.(e.pointerId); c.style.cursor = 'grabbing'; }, m = e => { A.surukle(e); if (!e.buttons) { const v = A.vur(e.clientX, e.clientY); setUst(v); c.style.cursor = v >= 0 ? 'pointer' : 'grab'; } }, u = e => { const y = A.birak(); c.style.cursor = 'grab'; if (y < 6) { const v = A.vur(e.clientX, e.clientY, 30); if (v >= 0) { ses.tik(1.2); setSec(v); A.sec(v); A.sehreDon(v, 1.2); } else setSec(null); } }, w = e => { e.preventDefault(); A.teker(e.deltaY); };
    c.addEventListener('pointerdown', b); c.addEventListener('pointermove', m); c.addEventListener('pointerup', u); c.addEventListener('wheel', w, {passive: false}); c.style.cursor = 'grab'; const j = siradaki(depo.al()); if (j) onHazir(j.kod); muzik.dur();
    return () => { kap = true; c.style.cursor = ''; c.removeEventListener('pointerdown', b); c.removeEventListener('pointermove', m); c.removeEventListener('pointerup', u); c.removeEventListener('wheel', w); };
  }, []);
  useEffect(() => { motor.al('kure').durum(durumlar(d)); }, [d.vaka, d.kanit, d.hata, d.kart]);
  useEffect(() => { const z = setInterval(etiketDuzeni, 240); return () => clearInterval(z); }, []);
  const vakaAc = useCallback((kod, e) => { const A = motor.al('kure'), i = SEHIR[kod].i; ses.ucus(1.4); A.kilitle(true); A.sehreDon(i, .9); A.yakin(1.75, 1.15, 'power2.in'); setTimeout(() => git({ad: VAKA[kod] ? 'vaka' : 'dosya', kod, nokta: A.ekran(i)}), 820); }, []);
  const basla = useCallback(() => { ses.damga(); depo.yaz(q => ({ayar: {...q.ayar, sure: k}})); git({ad: 'seans', dk: SURE[k][1]}); }, [k]); useTus(basla, [' ']);
  const goster = new Set(); VAKALAR.forEach(v => goster.add(SEHIR[v.kod].i)); if (ust >= 0) goster.add(ust); const S = sec != null ? SEHIRLER[sec] : null;
  return <motion.div initial={{opacity: 0}} animate={{opacity: 1, transition: {delay: .5, duration: .7}}} exit={{opacity: 0, transition: {duration: .3}}}>
    <header className="ustsol"><h1>Yedinci Koltuk</h1><p>{d.kasa.acildi ? 'Birinci sezon bitti. Eksiler evinde, sıra hafızada tutmakta.' : bitti === 9 ? 'Dokuz eksinin dokuzu da yerinde. Kasa seni bekliyor.' : bitti ? `${9 - bitti} şehirde eksi hâlâ kayıp.` : 'Dokuz şehirde eksiler çalındı. İlkinden başla.'}{bek > 0 && <> <button className="bag" style={{color: 'var(--vv)'}} onClick={() => git('var')}>{bek} pozisyon VAR’da bekliyor.</button></>}</p></header>
    <button className="sagust" onClick={() => git('radar')}><span className="tah"><Akan v={R.not} /></span><span style={{fontSize: 14.5}}>{R.olculen < 3 ? 'ilk tahmin' : 'bugünkü tahmin'}{R.notAlt !== R.notUst ? `, ${R.notAlt}–${R.notUst} arası` : ''}</span><small>Kasım 2027’ye {kalanGun()} gün</small>{iaGun(d) > 0 && <small>IA teslimine {iaGun(d)} gün</small>}</button>
    {[...goster].map(i => <SehirEtiketi key={i} i={i} yn={!!d.vaka[SEHIRLER[i].kod]?.bitti} onemli={s?.kod === SEHIRLER[i].kod || i === ust || i === sec} />)}
    <AnimatePresence>{S ? <motion.aside className="gorev" key={'s' + sec} initial={{y: 40, opacity: 0, rotate: -2}} animate={{y: 0, opacity: 1, rotate: 0}} exit={{y: 40, opacity: 0}} transition={{type: 'spring', stiffness: 220, damping: 22}}><div className="kck soluk">{KOLTUK[S.koltuk].ad}, {S.kod}</div><h3>{S.ad}</h3><p><b>{S.konu}.</b> {S.olay}</p><div style={{display: 'flex', gap: 12, alignItems: 'center'}}><Ana tus={['Enter']} onClick={() => vakaAc(S.kod)}>{VAKA[S.kod] ? (d.vaka[S.kod]?.bitti ? 'Yeniden oyna' : 'Vakayı aç') : d.dosya?.[S.kod]?.bitti ? 'Dosyaya dön' : 'Ön dosyayı aç'}</Ana><button className="bag" onClick={() => { setSec(null); }}>Kapat</button></div></motion.aside>
      : s ? <motion.aside className="gorev" key="g" initial={{y: 40, opacity: 0}} animate={{y: 0, opacity: 1, transition: {delay: yeni ? 3 : .4, type: 'spring', stiffness: 180, damping: 22}}} exit={{y: 40, opacity: 0}}><div className="kck soluk">Sıradaki şehir, {VAKALAR.indexOf(s) + 1} / 9</div><h3>{s.yer}{/^\d/.test(s.tarih) ? ', ' + s.tarih : ''}</h3><p><b>{s.baslik}.</b> {SEHIR[s.kod].olay}</p><Ana tus={['Enter']} onClick={() => vakaAc(s.kod)}>{d.vaka[s.kod]?.adim ? 'Kaldığın yerden' : 'Vakayı aç'}</Ana></motion.aside>
      : <motion.aside className="gorev" key="k" initial={{y: 40, opacity: 0}} animate={{y: 0, opacity: 1}} exit={{opacity: 0}}><div className="kck soluk">{d.kasa.acildi ? 'Birinci sezon bitti' : 'Birinci sezonun finali'}</div><h3>{d.kasa.acildi ? 'Uzun masa' : 'Kasa'}</h3><p>{d.kasa.acildi ? 'Elli dakikada kartlar, hız ve üç sınav sorusu. Kasayı da yeni sayılarla tekrar açabilirsin.' : 'Beş konudan tek soru. Beş halka, bir kapı.'}</p><Dg bas onClick={() => git(d.kasa.acildi ? {ad: 'seans', dk: 50} : 'soygun')}>{d.kasa.acildi ? 'Masaya otur' : 'Soyguna başla'}</Dg></motion.aside>}</AnimatePresence>
    <Muhur k={k} setK={setK} basla={basla} />
    <button className="ayrd" onClick={() => git('ayar')} aria-label="Ayarlar"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9" stroke="currentColor" strokeWidth="1.6" /><circle cx="15" cy="7" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="9" cy="17" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>Ayarlar</button>
    <nav className="dil" aria-label="Bölümler">{[['pasaport', 'Pasaport', `${bitti} vize`], ['kitapcik', 'Kitapçık', gelenKartlar(d).length ? `${gelenKartlar(d).length} kart bekliyor` : "kart yok"], ['disli', 'Dişli odası', `${Object.values(d.disli).filter(x => x >= 1).length} / 14 dişli`], ['var', 'VAR odası', bek ? `${bek} pozisyon` : 'boş'], ['telgraf', 'Telgraf', d.telgraf.son === bugun() ? 'bugünkü çözüldü' : 'yeni telgraf'], ['soygun', 'Kasa', d.kasa.acildi ? 'açıldı' : `${halkalar(d).filter(Boolean).length} / 5 halka`]].map(([ad, t, alt], i) => <motion.button key={ad} className={(ad === 'var' && bek) || (ad === 'telgraf' && d.telgraf.son !== bugun()) ? 'cg' : ''} initial={{x: 160}} animate={{x: 26, transition: {delay: .6 + i * .06, type: 'spring', stiffness: 190, damping: 20}}} whileHover={{x: 0}} onClick={() => { ses.kagit(); git(ad); }}>{t}<small>{alt}</small></motion.button>)}</nav>
  </motion.div>;
}

const YON = {'1.6': 'solust', '1.9': 'sol', '1.8': 'sagalt', '1.2': 'ust', '1.1': 'solalt', '4.2': 'sagalt', '2.6': 'solust'};
function SehirEtiketi({i, yn, onemli}) { const r = useRef(); useEffect(() => { const A = motor.al('kure'), v = {isVector3: true}; const n = A.yp[i].clone(); const izle = () => n.copy(A.yp[i]).applyMatrix4(A.kure.matrixWorld); motor.dinle.add(izle); const c = motor.etiketle(r.current, n, {sahne: A, arka: q => A.onde(q)}); return () => { c(); motor.dinle.delete(izle); }; }, [i]); return <span ref={r} data-once={YON[SEHIRLER[i].kod]} data-o={onemli ? 1 : 0} className={'sehirE ' + (yn ? 'yn' : '')} style={{visibility: 'hidden'}}><span style={{opacity: onemli ? 1 : .86, fontSize: onemli ? 15.5 : 13}}>{SEHIRLER[i].ad.replace(/, .*/, '')}</span></span>; }
/** Tek düğme: üstüne süre seçilen dönen mühür */
export function Muhur({k, setK, basla}) { const r = useRef(); useEffect(() => { const t = gsap.to(r.current, {rotation: 360, duration: 80, repeat: -1, ease: 'none', transformOrigin: '50% 50%'}); return () => t.kill(); }, []);
  return <div className="muhur"><svg viewBox="0 0 224 224" aria-hidden="true"><g ref={r}><path d={giyos({R: 108, a: .115, b: 18, k: 1, cx: 112, cy: 112, kat: 9})} fill="none" stroke="#ffd9a8" strokeOpacity=".55" strokeWidth=".9" /></g></svg><button className="orta" onClick={basla}>Başla<small>{SURE[k][2]}</small></button>
    {SURE.map(([t], i) => <button key={t} className={'sr2 ' + (i === k ? 's' : '')} aria-pressed={i === k} style={[{left: -62, top: 132}, {left: '50%', top: -30, transform: 'translateX(-50%)'}, {right: -64, top: 132}][i]} onClick={() => { ses.tik(1 + i * .2); setK(i); }}>{t}</button>)}</div>; }
export {SURE};
