// 7 Radarı: Dünya ortada, 51 konu etrafında birer ışın. Uzunluk güç, genişlik sınav ağırlığı; boş ışın henüz ölçülmedi demek.
import {useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence, gsap, Evrak, Ana, Surgu, Akan} from './parca.jsx';
import {motor, sahneye, git} from './yonetmen.js';
import {SEHIR, SEHIRLER, ALAN} from '../veri/sehirler.js';
import {VAKA, VAKALAR} from '../veri/vakalar.js';
import {depo} from '../depo.js';
import {radar, SINIR, PASAPORT, kalanGun} from '../radar.js';
import {trSayi} from '../mat/ifade.js';
import {ses, muzik} from '../ses.js';

const TAU = Math.PI * 2, YESIL = '#35a67e', TURUNCU = '#e2693a', kisa = k => SEHIR[k].ad.replace(/, .*/, ''), yz = p => '%' + Math.round(p * 100);
export function useBoyut() { const [b, setB] = useState([innerWidth, innerHeight]); useEffect(() => { const f = () => setB([innerWidth, innerHeight]); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []); return b; }
const nk = (r, a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
/** Halka dilimi; komşular arasında iki piksel boşluk */
const dilim = (r1, r2, a0, a1, g = 1.1) => `M${nk(r1, a0 + g / r1)}A${r1} ${r1} 0 0 1 ${nk(r1, a1 - g / r1)}L${nk(r2, a1 - g / r2)}A${r2} ${r2} 0 0 0 ${nk(r2, a0 + g / r2)}Z`;
function dilimle(R) { const B = .05, T = TAU - 5 * B; let a = -Math.PI / 2 + B / 2, son = 0; const al = ALAN.map(() => [0, 0]); const l = R.konu.map((k, i) => { const s = SEHIRLER[i].alan; if (s !== son) { a += B; son = s; } const a0 = a; a += k.ag * T; if (!al[s][0]) al[s][0] = a0; al[s][1] = a; return {...k, i, alan: s, a0, a1: a, m: (a0 + a) / 2}; }); return {l, al}; }
/** En ucuz üç puan: ölçülmüş zayıf konular, yetmezse sıradaki şehirler */
export function ucuz(R, d, p7) { const de = k => k.ag * 160 * Math.max(0, p7 - k.p), o = R.konu.filter(k => k.n >= 2 && d.vaka[k.kod]?.bitti && de(k) > .15).sort((a, b) => de(b) - de(a)).slice(0, 3); const z = d.sezon || 0; for (const v of [...VAKALAR.filter(x => x.sezon === z), ...VAKALAR.filter(x => x.sezon !== z)]) { if (o.length >= 3) break; if (!d.vaka[v.kod]?.bitti) o.push(R.konu.find(k => k.kod === v.kod)); } return o.map(k => ({...k, de: de(k), yeni: !d.vaka[k.kod]?.bitti})); }

export function RadarEkran() {
  const d = depo.kullan(), R = useMemo(() => radar(d), [d.kanit, d.kur]), [w, h] = useBoyut(), [u, setU] = useState(-1), [tablo, setTablo] = useState(false), p7 = Math.min(.985, (80 - R.ia) / 80);
  const W = w - 540, cx = W / 2, cy = h / 2 + 10, RR = Math.max(150, Math.min(W / 2 - 40, h / 2 - 62)), r0 = RR * .35, rv = p => r0 + (RR - r0) * p, {l, al} = useMemo(() => dilimle(R), [R]), uc = useMemo(() => ucuz(R, d, p7), [R, d.vaka, p7]);
  const dolu = useRef([]), uca = useRef([]), tip = useRef(), kok = useRef(), buyudu = useRef(false);
  useLayoutEffect(() => { const A = motor.al('kure'), t = r0 * .84 / (h / 2) * Math.tan(15 * Math.PI / 180), z = 1 / Math.sin(Math.atan(t)); if (buyudu.current) { A.yakin(z, .4); A.rig.git({x: .5 - cx / w, y: -10 / h, z: 1}, .4); } }, [w, h]);
  useEffect(() => { const A = motor.al('kure'), t = r0 * .84 / (h / 2) * Math.tan(15 * Math.PI / 180), z = 1 / Math.sin(Math.atan(t)); sahneye('kure', {murekkep: '#8fe3c0', nokta: [.8, .1]}); A.kilitle(true); A.kutup = true; A.donus = true; A.halka.visible = false; A.sec(-1); gsap.killTweensOf(A.bak); gsap.to(A.bak, {la: 68, duration: 2.4, ease: 'power3.inOut'}); A.yakin(z, 2.3); A.rig.git({x: .5 - cx / w, y: -10 / h, z: 1}, 2.3); const eski = [A.rig.par, A.rig.sal]; A.rig.par = .06; A.rig.sal = .02; const dn = () => { A.bak.lo += .045; }; motor.dinle.add(dn); ses.ucus(1.8); muzik.dur();
    return () => { motor.dinle.delete(dn); A.kutup = false; A.halka.visible = true; A.kilitle(false); [A.rig.par, A.rig.sal] = eski; }; }, []);
  useEffect(() => { const g = e => { if (e.key === 'Escape') git('kure'); }; addEventListener('keydown', g); return () => removeEventListener('keydown', g); }, []);
  // ışınlar saat yönünde uzar
  useEffect(() => { const o = {t: buyudu.current ? 1 : 0}, son = -1; const ciz = () => l.forEach((k, i) => { const x = Math.min(1, Math.max(0, o.t * 1.85 - i / 51 * .85)), f = 1 - (1 - x) ** 3, r = rv(Math.max(.006, k.p * f)); dolu.current[i]?.setAttribute('d', dilim(r0, r, k.a0, k.a1)); uca.current[i]?.setAttribute('d', dilim(Math.max(r0, r - 2.4), r, k.a0, k.a1)); }); ciz(); if (buyudu.current) return; const t = gsap.to(o, {t: 1, duration: 2.1, delay: .9, ease: 'none', onUpdate: ciz, onComplete: () => { buyudu.current = true; }}); const c = gsap.delayedCall(1, () => ses.ucus(1.6)); return () => { t.kill(); c.kill(); }; }, [l, RR]);
  const ac = useCallback(kod => { ses.damga(); const dd = depo.al(); if (dd.vaka[kod]?.bitti) git({ad: 'seans', konu: kod, dk: 12}); else git({ad: VAKA[kod] ? 'vaka' : 'dosya', kod}); }, []);
  const yer = (x, y) => { if (tip.current) tip.current.style.transform = `translate(${Math.min(w - 560 - 230, Math.max(12, x + 18))}px,${Math.min(h - 170, Math.max(12, y - 40))}px)`; };
  const bul = e => { const x = e.clientX - cx, y = e.clientY - cy, r = Math.hypot(x, y); let a = Math.atan2(y, x); if (a < -Math.PI / 2) a += TAU; if (r < r0 * .96 || r > RR + 34) return -1; let en = -1, eu = .06; l.forEach(k => { const f = a < k.a0 ? k.a0 - a : a > k.a1 ? a - k.a1 : 0; if (f < eu) { eu = f; en = k.i; } }); return en; };
  const tus = e => { const y = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (y) { e.preventDefault(); const n = ((u < 0 ? (y > 0 ? -1 : 0) : u) + y + 51) % 51, k = l[n]; ses.tik(.8 + k.p); setU(n); requestAnimationFrame(() => yer(cx + rv(k.p) * Math.cos(k.m), cy + rv(k.p) * Math.sin(k.m))); } else if (e.key === 'Enter' && u >= 0) ac(l[u].kod); };
  const U = u >= 0 ? l[u] : null, YR = RR + 21;
  return <motion.div initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0, transition: {duration: .3}}}>
    <div className="rsup" style={{left: cx - RR, top: cy - RR, width: RR * 2, height: RR * 2, '--ic': (r0 / RR * 70.7).toFixed(1) + '%', '--dis': '70.7%'}}><i /></div>
    <svg ref={kok} className="rsvg pe" width={W} height={h} viewBox={`${-cx} ${-cy} ${W} ${h}`} role="application" tabIndex={0} aria-label="51 konunun gücü. Ok tuşlarıyla gez, Enter ile aç." onKeyDown={tus} onPointerMove={e => { const i = bul(e); if (i !== u) { setU(i); if (i >= 0) ses.tik(.7 + l[i].p * .8); } yer(e.clientX, e.clientY); }} onPointerLeave={() => setU(-1)} onClick={e => { const i = bul(e); if (i >= 0) ac(l[i].kod); }} style={{cursor: U ? 'pointer' : ''}}>
      <defs><mask id="rcz" maskUnits="userSpaceOnUse" x={-RR - 8} y={-RR - 8} width={RR * 2 + 16} height={RR * 2 + 16}><circle r={RR + 6} fill="#fff" />{Array.from({length: Math.floor((RR - r0) / 4.4)}, (_, i) => <circle key={i} r={r0 + 2.2 + i * 4.4} fill="none" stroke="#000" strokeWidth={1.5} strokeOpacity=".82" />)}</mask>
        {al.map(([a, b], i) => { const m = (a + b) / 2, alt = Math.sin(m) > .1, q = alt ? YR + 11 : YR; return <path key={i} id={'ry' + i} fill="none" d={alt ? `M${nk(q, m + .62)}A${q} ${q} 0 0 0 ${nk(q, m - .62)}` : `M${nk(q, m - .62)}A${q} ${q} 0 0 1 ${nk(q, m + .62)}`} />; })}</defs>
      <circle r={RR + 2} fill="rgba(9,3,14,.62)" />{[0, .25, .5, .75, 1].map(p => <circle key={p} r={rv(p)} fill="none" stroke="#ffd9e6" strokeOpacity={p === 0 || p === 1 ? .3 : .13} />)}
      {l.map(k => <path key={k.kod} d={dilim(r0, RR, k.a0, k.a1)} fill="#ffd9e6" fillOpacity={k.i === u ? .13 : .035} style={{transition: 'fill-opacity .18s'}} />)}
      <g mask="url(#rcz)">{l.map((k, i) => <path key={k.kod} ref={e => { dolu.current[i] = e; }} fill={YESIL} fillOpacity={k.n >= .5 ? 1 : .20} />)}
        {uc.map((k, i) => { const D = l.find(x => x.kod === k.kod); return D.p < p7 && <motion.path key={k.kod} d={dilim(rv(D.p), rv(p7), D.a0, D.a1)} fill={TURUNCU} initial={{opacity: 0}} animate={{opacity: 1, transition: {delay: buyudu.current ? 0 : 2.9 + i * .22}}} />; })}</g>
      {l.map((k, i) => <path key={k.kod} ref={e => { uca.current[i] = e; }} fill={k.n >= .5 ? '#c9f7df' : YESIL} fillOpacity={k.n >= .5 ? 1 : .75} />)}
      <circle r={rv(p7)} fill="none" stroke="#fff3e4" strokeWidth="1.5" strokeDasharray="6 4" strokeOpacity=".85" />
      <g className="rolc">{[.25, .5, .75].map(p => <text key={p} x="0" y={-rv(p) + 4} textAnchor="middle">{p * 100}</text>)}<text x="0" y={-rv(p7) + 4} textAnchor="middle" className="y7">7</text></g>
      {ALAN.map((t, i) => <text key={t} className="ralan"><textPath href={'#ry' + i} startOffset="50%" textAnchor="middle">{t}</textPath></text>)}
      {uc.map((k, i) => { const D = l.find(x => x.kod === k.kod), r = rv(Math.max(p7, D.p)) + 13; return <motion.g key={k.kod} initial={{scale: 0}} animate={{scale: 1, transition: {delay: buyudu.current ? 0 : 3 + i * .22, type: 'spring', stiffness: 300, damping: 15}}} style={{transformOrigin: `${r * Math.cos(D.m)}px ${r * Math.sin(D.m)}px`}}><circle cx={r * Math.cos(D.m)} cy={r * Math.sin(D.m)} r="10" fill={TURUNCU} stroke="#160818" strokeWidth="2" /><text className="rno" x={r * Math.cos(D.m)} y={r * Math.sin(D.m) + 4.6} textAnchor="middle">{i + 1}</text></motion.g>; })}
    </svg>
    <header className="ustsol" style={{maxWidth: 190}}><h1>7 Radarı</h1></header>
    <div className="rleg"><span><i style={{background: YESIL}} />Ölçüldü, {l.filter(k => k.n >= .5).length} konu</span><span><i style={{background: YESIL, opacity: .34}} />Henüz tahmin, {l.filter(k => k.n < .5).length}</span><span><i style={{background: TURUNCU}} />En ucuz üç puan</span></div>
    <div className="rtip" ref={tip} aria-live="polite" style={{opacity: U ? 1 : 0}}>{U && <><b>{yz(U.p)}</b><span>{SEHIR[U.kod].konu}</span><small>{U.kod}, {kisa(U.kod)}</small><p>Sınavda aşağı yukarı {trSayi(U.ag * 160, 1)} puan. {U.n >= .5 ? `${Math.round(U.n)} puanlık cevabından ölçüldü.` : 'Henüz ölçülmedi, başlangıç notundan tahmin.'}</p></>}</div>
    <div className="sahne3" style={{perspectiveOrigin: '70% 50%'}}><AnimatePresence mode="popLayout">{tablo ? <Tablo key="t" l={l} ac={ac} kapat={() => setTablo(false)} /> : <Tutanak key="r" R={R} d={d} uc={uc} p7={p7} ac={ac} tablo={() => setTablo(true)} />}</AnimatePresence></div>
    <div className="vkc" style={{right: 'auto', left: 30, top: 'auto', bottom: 30}}><button className="bag2" onClick={() => git('kure')}>Haritaya dön <kbd>Esc</kbd></button></div>
  </motion.div>;
}
/** 0–100 cetveli: not bantları, tahmin aralığı ve 80 hedefi */
function Cetvel({R}) { const X = v => 4 + v * 4.08, B = [[24, 37, 3], [37, 53, 4], [53, 67, 5], [67, 80, 6], [80, 100, 7]];
  return <svg className="rcet" viewBox="0 0 416 100" role="img" aria-label={`Tahmin 100 üzerinden ${Math.round(R.toplam)}, aralık ${Math.round(R.alt)} ile ${Math.round(R.ust)} arası. 7 sınırı 80.`}>
    <defs><pattern id="rct" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-52)"><path d="M0 2.5H5" stroke="#5a0f27" strokeWidth="2.6" /></pattern></defs>
    {B.map(([a, b, n]) => <text key={n} x={(X(a) + X(b)) / 2} y="24" textAnchor="middle" className={'rnt ' + (n === R.not ? 's' : n === 7 ? 'h' : '')}>{n}</text>)}
    <path d={`M${X(0)} 62H${X(100)}`} stroke="#2a0616" strokeOpacity=".5" />{Array.from({length: 51}, (_, i) => <path key={i} d={`M${X(i * 2)} 62v${i % 5 ? 4 : 8}`} stroke="#2a0616" strokeOpacity=".4" />)}
    {B.map(([a]) => <g key={a}><path d={`M${X(a)} 34V62`} stroke="#2a0616" strokeOpacity={a === 80 ? 1 : .35} strokeDasharray={a === 80 ? '6 4' : ''} strokeWidth={a === 80 ? 1.5 : 1} /><text x={X(a)} y="88" textAnchor="middle" className="rsn">{a}</text></g>)}
    <motion.rect y="42" height="12" rx="4" fill="url(#rct)" initial={{x: X(R.toplam), width: 0}} animate={{x: X(R.alt), width: X(R.ust) - X(R.alt)}} transition={{delay: 1.2, duration: 1, ease: [.22, .8, .2, 1]}} /><motion.circle cy="48" r="7.5" fill="#5a0f27" stroke="#fbf6ea" strokeWidth="2.5" initial={{cx: X(0)}} animate={{cx: X(R.toplam)}} transition={{delay: .7, duration: 1.1, ease: [.22, .8, .2, 1]}} /></svg>; }
function Tutanak({R, d, uc, p7, ac, tablo}) { const ia = d.kur?.ia, p = PASAPORT(R.not); return <Evrak sag><div className="bant"><span><b>Bugünkü tahmin</b></span><span>Kasım 2027’ye {kalanGun()} gün</span></div>
  <div className="rbas"><span className="rb"><Akan v={R.not} /></span><div><b>{R.notAlt === R.notUst ? `Aralık da ${R.not}` : `${R.notAlt} ile ${R.notUst} arasında`}</b><p className="kck soluk">100 üzerinden {Math.round(R.toplam)}. 7 için 80 gerek.</p><p className="kck soluk">Pasaporttaki rütben: {p[2]}</p></div></div>
  <div className="ak"><Cetvel R={R} />
    <p style={{marginTop: 8}}>İki kâğıtta 160 puan var. 7 için en çok <b>{R.izin}</b> puan kaybedebilirsin; bugünkü tahmin <b>{Math.round(R.kayip)}</b> kayıp diyor.</p>
    <h3 className="rh3">En ucuz üç puan</h3>{uc.map((k, i) => <button key={k.kod} className="rsat" onClick={() => ac(k.kod)}><i>{i + 1}</i><span><b>{SEHIR[k.kod].konu}</b><small>{k.yeni ? `${kisa(k.kod)} vakası açılmadı` : `${kisa(k.kod)}, şimdi ${yz(k.p)}`}</small></span><em>{k.de > .05 ? `+${trSayi(k.de, 1)} puan` : 'tamam'}</em></button>)}
    <Surgu ad={ia == null ? 'IA notun (henüz tahmin)' : 'IA notun'} min={0} max={20} adim={1} deger={R.ia} degis={v => depo.yaz(x => ({kur: {...(x.kur || {}), ia: v}}))} goster={v => `${v} / 20`} />
    <p className="kck soluk">IA’daki her puan, kâğıtlarda iki puan daha kaybetme hakkı demek.</p>
    <p className="kck soluk" style={{marginTop: 10}}>Bu tahmin henüz {R.olculen} / 51 konudan geliyor. Boş ışınlar başlangıç notundan türetildi. Sınırlar Kasım 2024 oturumundan; her oturumda birkaç puan oynar.</p></div>
  <div className="dip"><Ana onClick={() => ac(uc[0].kod)}>{uc[0].yeni ? 'Sıradaki vakayı aç' : 'Birinciye çalış'}</Ana><button className="bag" onClick={tablo}>Bütün konular</button></div></Evrak>; }
function Tablo({l, ac, kapat}) { return <Evrak sag><div className="bant"><span><b>51 konu</b></span><span>güç ve kanıt</span></div><div className="ak" tabIndex={0}>{ALAN.map((t, s) => <table className="rtab" key={t}><caption>{t}</caption><thead><tr><th scope="col">Konu</th><th scope="col">Güç</th><th scope="col">Kanıt</th></tr></thead><tbody>{l.filter(k => k.alan === s).map(k => <tr key={k.kod}><td><button onClick={() => ac(k.kod)}>{k.kod} {SEHIR[k.kod].konu}</button></td><td>{yz(k.p)}</td><td>{k.n >= .5 ? `${Math.round(k.n)} puan` : 'yok'}</td></tr>)}</tbody></table>)}</div><div className="dip"><Ana onClick={kapat}>Tahmine dön</Ana></div></Evrak>; }
