// Pasaport: çevrilen defter. Rengi bugünkü tahminden, vizeleri biten vakalardan gelir. L tuşu morötesi lambayı açar.
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence, Damga, Dg, giyos} from './parca.jsx';
import {Kitap} from './kitap.jsx';
import {Amblem, DESEN0, Imza, Vesikalik, desenYol, svgUrl} from './belge.jsx';
import {Zarf, ZarfRitueli, kapsulAcilir} from './zarf.jsx';
import {Tex} from './tex.jsx';
import {useBoyut} from './radar-ekran.jsx';
import {motor, sahneye, git, sars} from './yonetmen.js';
import {VAKALAR, VAKA} from '../veri/vakalar.js';
import {SEHIR} from '../veri/sehirler.js';
import {KOLTUK} from '../veri/koltuklar.js';
import {HATA_TUR} from './satir.jsx';
import {depo, hemenKaydet, kasaAl} from '../depo.js';
import {radar, SINIR, PASAPORT, kalanGun} from '../radar.js';
import {dayKey} from '../formup/lib/util.js';
import {ses, muzik} from '../ses.js';
import {RES} from './vizeresim.js';
import {SEZON} from '../veri/sezon.js';
import {KASA} from '../veri/kasa.js';

const W = 420, H = 596;
const gunAy = t => new Date(t).toLocaleDateString('tr-TR', {day: 'numeric', month: 'long', year: 'numeric'}), kisaGun = t => new Date(t).toLocaleDateString('tr-TR', {day: 'numeric', month: 'short'});
const sureYaz = sn => { const d = Math.round(sn / 60); return d < 60 ? `${d} dk` : `${Math.floor(d / 60)} sa ${d % 60} dk`; };
/** Kişiye bağlı pasaport numarası */
export const pasNo = k => k?.no || 'YK 700 000';
const SADE = s => (s || '').toLocaleUpperCase('tr').replace(/[İĞÜŞÖÇ]/g, c => ({İ: 'I', Ğ: 'G', Ü: 'U', Ş: 'S', Ö: 'O', Ç: 'C'})[c]).replace(/[^A-Z0-9]/g, '<'), dol = (s, n = 34) => (s + '<'.repeat(n)).slice(0, n);

/** Morötesi katman: lamba imlecin altında dolaşır, kâğıtta görünmeyeni gösterir */
function Uv({acik, children}) { const k = useRef(); useEffect(() => { if (!acik) return; const g = e => { const el = k.current; if (!el) return; const r = el.getBoundingClientRect(); el.style.setProperty('--ux', ((e.clientX - r.left) / r.width * 100).toFixed(2) + '%'); el.style.setProperty('--uy', ((e.clientY - r.top) / r.height * 100).toFixed(2) + '%'); }; addEventListener('pointermove', g); return () => removeEventListener('pointermove', g); }, [acik]); return <div className={'uvk ' + (acik ? 'a' : '')} ref={k} aria-hidden={!acik}><div className="uvic">{children}</div></div>; }
const uvDesen = (d, o) => svgUrl([['#3df0b0', 0], ['#ff5fb8', .5], ['#5aa8ff', 1]].map(([r, f], i) => `<path d='${desenYol(d, {R: 190 - i * 26, cx: 210, cy: 298, f, kat: 7, ...o})}' fill='none' stroke='${r}' stroke-width='1' opacity='.85'/>`).join(''), W, H);
export const tel = (r, op, d, o) => svgUrl(`<path d='${desenYol(d, o)}' fill='none' stroke='${r}' stroke-opacity='${op}' stroke-width='.75'/>`, W, H);

const KP = svgUrl(`<g fill='none' stroke='#e7cf9a'><rect x='17' y='17' width='386' height='562' stroke-opacity='.75'/><rect x='23' y='23' width='374' height='550' stroke-opacity='.35'/></g>`, W, H);
export const PasKapak = ({hex, eski, yeni, desen = DESEN0}) => <div className={'syf psk ' + (eski && yeni ? 'yrt' : '')} style={{'--kr': hex}}><i className="pskd" style={{backgroundImage: KP}} /><h2>Yedinci Koltuk</h2><Amblem w={228} stil={{position: 'relative'}} /><p>Pasaport</p><i className="pskg" style={{backgroundImage: svgUrl(`<path d='${desenYol(desen, {R: 98, kat: 5})}' fill='none' stroke='#e7cf9a' stroke-width='1.1'/>`, 200, 200)}} />{eski && <div className={'syf psk kpe ' + (yeni ? 'git' : '')} style={{'--kr': eski}}><i className="pskd" style={{backgroundImage: KP}} /><h2>Yedinci Koltuk</h2><Amblem w={228} stil={{position: 'relative'}} /><p>Pasaport</p></div>}</div>;

export function Kimlik({d, R, uv, canli, duzen, masa}) {
  const k = d.kur || {}, u = PASAPORT(R.not), ds = k.desen || DESEN0, sat = Object.values(d.gun).reduce((a, g) => a + (g.satir || 0), 0), vz = VAKALAR.filter(v => d.vaka[v.kod]?.bitti).length, dsl = Object.values(d.disli).filter(x => x >= 1).length;
  const en = useMemo(() => { const s = {}; d.hata.forEach(h => { s[h.tur] = (s[h.tur] || 0) + (h.n || 1); }); const o = Object.entries(s).sort((a, b) => b[1] - a[1])[0]; return o && [HATA_TUR[o[0]] || o[0], o[1]]; }, [d.hata]);
  return <div className="syf sag pkm" style={{backgroundImage: `${tel('#8a3b4c', .2, ds, {R: 176, cx: 290, cy: 250, kat: 8})}, var(--dokuma)`}}><header><b>Kimlik</b><span className="num">{pasNo(k)}</span></header>
    <div className="pki"><div className="pkf"><Vesikalik resim={k.resim} w={148} /><i className="holo" /></div><dl><div><dt>Ad</dt><dd className="ad">{k.ad || 'Yolcu'}</dd></div><div><dt>Koltuk</dt><dd>Yedinci</dd></div><div><dt>Rütbe</dt><dd>{u[2]}</dd></div><div><dt>Veriliş</dt><dd>{gunAy(k.tarih || Date.now())}</dd></div><div><dt>Sınav</dt><dd>Matematik AA SL<br />Kasım 2027</dd></div><div><dt>Hedef</dt><dd className="ad num">7</dd></div></dl></div>
    <div className="pim">{k.imza?.length ? <Imza cizgi={k.imza} w={270} canli={canli} gecik={1.1} /> : masa ? <span className="imb" /> : <button className="bag" onClick={duzen}>İmzanı at</button>}<span>İmza</span>{!masa && <button className="bag" onClick={duzen}>Kimliği düzenle</button>}</div>
    <div className="mrz" aria-label="Makine satırı"><p>{dol('P<YK<' + SADE(k.ad || 'YOLCU'))}</p><p>{dol(`N${R.not}<V${vz}<D${String(dsl).padStart(2, '0')}<S${String(sat).padStart(4, '0')}<G${String(kalanGun()).padStart(3, '0')}`)}</p></div>
    <Uv acik={uv}><i className="uvd" style={{backgroundImage: uvDesen(ds)}} /><p className="uvy" style={{top: 62}}>Kayıtlı en sık hata</p><p className="uvb" style={{top: 82}}>{en ? `${en[0]}, ${en[1]} kez` : 'henüz yok'}</p><p className="uvy" style={{bottom: 88}}>Makine satırı: not, vize, dişli, yazılan satır, kalan gün</p></Uv></div>;
}
const RUTBE = [[2, 12], [3, 24], [4, 37], [5, 53], [6, 67], [7, 80]];
function Rutbe({R, uv, ds}) {
  const i0 = RUTBE.findIndex(x => x[0] === Math.max(2, R.not)), sn = RUTBE[i0 + 1], u = PASAPORT(R.not);
  return <div className="syf sol pkm" style={{backgroundImage: `${tel('#5a7a6a', .16, {a: .8, b: .2, c: .25}, {R: 200, cx: 120, cy: 420, kat: 8})}, var(--dokuma)`}}><header><b>Rütbe</b><span>bugünkü tahmine göre</span></header>
    <h3 className="ptb">{u[2]}</h3><p>{sn ? <>Tahminin 100 üzerinden <b>{Math.round(R.toplam)}</b>. {PASAPORT(sn[0])[2]} için <b>{sn[1]}</b> gerekiyor, arada {Math.max(1, Math.ceil(sn[1] - R.toplam))} puan var.</> : 'En üst rütbe. Bunu sınava kadar taşıyorsun.'}</p>
    <div className="mrd">{RUTBE.map(([n, s], i) => { const p = PASAPORT(n), bu = i === i0; return <div key={n} className={bu ? 'bu' : i < i0 ? 'gc' : ''} style={{'--y': i}}><span className="mp" style={{background: p[1]}}><Amblem w={bu ? 42 : 33} /></span><b>{p[2]}</b><small>{n}{i ? `, ${s}+` : ''}</small></div>; })}</div>
    <p className="kck soluk" style={{marginTop: 'auto'}}>Sınırlar Kasım 2024 oturumundan. Tahmin düşerse renk de geri döner, burada süs yok.</p>
    <Uv acik={uv}><i className="uvd" style={{backgroundImage: uvDesen({a: .8, b: .2, c: .25})}} /><p className="uvy" style={{top: 230}}>7 için iki kâğıtta kaybedebileceğin puan</p><p className="uvb" style={{top: 250, fontSize: 92}}>{R.izin}</p><p className="uvy" style={{top: 350}}>bugünkü tahmin {Math.round(R.kayip)} diyor</p></Uv></div>;
}
const AR = k => 7 * k + 24, GUN = 864e5, AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
/** İlk günden sınava kadar her gün bir kare */
function Kayit({d, uv}) {
  const T = useMemo(() => { const g = Object.keys(d.gun).filter(k => d.gun[k].soru || d.gun[k].sn > 60).sort(), ilk = new Date((g[0] || dayKey(Date.now())) + 'T12:00'), b = new Date(ilk); b.setDate(b.getDate() - (b.getDay() + 6) % 7); const son = new Date('2027-11-08T12:00'), hf = Math.max(20, Math.ceil((son - b) / GUN / 7 + .2)), kol = Math.ceil(hf / 2), k = Math.min(13, 358 / kol), bg = dayKey(Date.now()), Y = {bos: '', ilr: '', a: '', b: '', c: ''}, ay = []; let sonAy = -1; for (let i = 0; i < hf * 7; i++) { const t = new Date(b); t.setDate(b.getDate() + i); const key = dayKey(+t), hx = Math.floor(i / 7), sr = hx >= kol ? 1 : 0, x = (hx - sr * kol) * k, y = (i % 7) * k + sr * AR(k), q = d.gun[key], dk = (q?.sn || 0) / 60; if (i % 7 === 0 && t.getMonth() !== sonAy) { sonAy = t.getMonth(); const o = ay.at(-1); if (!o || o[2] !== sr || x - o[1] > 24) ay.push([AY[sonAy], x, sr]); } if (t > son) break; const kr = `M${x.toFixed(1)} ${y.toFixed(1)}h${k - 1.6}v${k - 1.6}h-${k - 1.6}z`; if (q && (q.soru || dk > 1)) Y[dk > 40 ? 'c' : dk > 10 ? 'b' : 'a'] += kr; else if (key > bg) Y.ilr += `M${(x + k / 2 - 1.4).toFixed(1)} ${(y + k / 2 - .8).toFixed(1)}h1.4v1.4h-1.4z`; else Y.bos += kr; } const s = (hf * 7 - 1); const si = Math.round((son - b) / GUN); return {Y, k, hf, ay, ...(() => { const yr = i => { const hx = Math.floor(i / 7), sr = hx >= kol ? 1 : 0; return [(hx - sr * kol) * k, (i % 7) * k + sr * AR(k)]; }, [sx, sy] = yr(si), [bx, by] = yr(Math.round((new Date(bg + 'T12:00') - b) / GUN)); return {sx, sy, bx, by}; })(), n: g.length, s}; }, [d.gun]);
  const top = Object.values(d.gun).reduce((a, g) => ({sn: a.sn + (g.sn || 0), soru: a.soru + (g.soru || 0), dogru: a.dogru + (g.dogru || 0), satir: a.satir + (g.satir || 0)}), {sn: 0, soru: 0, dogru: 0, satir: 0}), uz = Object.entries(d.gun).sort((a, b) => (b[1].sn || 0) - (a[1].sn || 0))[0];
  return <div className="syf sag pkm" style={{backgroundImage: `${tel('#8a3b4c', .13, {a: .3, b: .9, c: .5}, {R: 190, cx: 300, cy: 430, kat: 8})}, var(--dokuma)`}}><header><b>Çalışma kaydı</b><span>{T.n} gün</span></header>
    <svg className="ptk" viewBox={`-2 -16 364 ${7 * T.k + AR(T.k) + 20}`} role="img" aria-label={`Sınava kadar her gün bir kare. ${T.n} gün çalışılmış.`}>{T.ay.map(([a, x, sr]) => <text key={a + x + sr} x={x} y={-5 + sr * AR(T.k)}>{a}</text>)}<path d={T.Y.ilr} fill="#5a0f27" fillOpacity=".4" /><path d={T.Y.bos} fill="none" stroke="#5a0f27" strokeOpacity=".28" strokeWidth=".7" /><path d={T.Y.a} fill="#5a0f27" fillOpacity=".38" /><path d={T.Y.b} fill="#5a0f27" fillOpacity=".68" /><path d={T.Y.c} fill="#5a0f27" /><rect x={T.bx - 1.6} y={T.by - 1.6} width={T.k + 1.6} height={T.k + 1.6} fill="none" stroke="#c8371b" strokeWidth="1.4" /><circle cx={T.sx + T.k / 2 - .8} cy={T.sy + T.k / 2 - .8} r={T.k * .82} fill="none" stroke="#1d6b4f" strokeWidth="1.8" /></svg>
    <p className="kck soluk">Kırmızı çerçeve bugün, yeşil halka sınav. Boş gün ayıp değil, yalnızca boş.</p>
    <dl className="ptp"><div><dt>Masada geçen süre</dt><dd>{sureYaz(top.sn)}</dd></div><div><dt>Cevaplanan soru</dt><dd>{top.soru.toLocaleString('tr-TR')}</dd></div><div><dt>Doğru</dt><dd>{top.soru ? `yüzde ${Math.round(top.dogru / top.soru * 100)}` : 'henüz yok'}</dd></div><div><dt>Elle yazılan satır</dt><dd>{top.satir.toLocaleString('tr-TR')}</dd></div><div><dt>Kapanan pozisyon</dt><dd>{d.hata.filter(h => h.durum === 'kapandi').length} / {d.hata.length}</dd></div></dl>
    <Uv acik={uv}><i className="uvd" style={{backgroundImage: uvDesen({a: .3, b: .9, c: .5})}} />{uz && uz[1].sn > 60 && <><p className="uvy" style={{top: 240}}>En uzun gün</p><p className="uvb" style={{top: 260}}>{gunAy(uz[0] + 'T12:00')}</p><p className="uvy" style={{top: 306}}>{sureYaz(uz[1].sn)}, {uz[1].soru} soru</p></>}</Uv></div>;
}
/* ---------- vize ---------- */
const CZ = ['#7a1534', '#1d5240', '#2b4a73', '#7a4a12', '#4a2b73'], vzz = i => tel(CZ[i % 5], .3, {a: .2 + (i * 37 % 60) / 100, b: (i * 53 % 100) / 100, c: (i * 29 % 100) / 100}, {R: 150, cx: 330, cy: 190, kat: 7});
/** Vize sayfaları: her sezonun şehirleri, ardından kasası. Sezon yeni sayfada başlar */
const YAPRAK = SEZON.flatMap(z => { const l = [...z.kodlar, 'k' + z.i]; if (l.length % 2) l.push(null); return Array.from({length: l.length / 2}, (_, p) => ({z: z.i, p, l: [l[p * 2], l[p * 2 + 1]]})); }), ILK = SEZON.map(z => Math.ceil((5 + YAPRAK.findIndex(y => y.z === z.i)) / 2)), KAP = (5 + YAPRAK.length) / 2;
function Vize({kod, i, d, ac}) {
  if (!kod) return <div className="vzb bos" style={{backgroundImage: vzz(i)}} aria-hidden="true" />;
  const kasa = kod[0] === 'k', z = kasa ? +kod[1] : SEHIR[kod].alan, Z = SEZON[z], ky = kasa && kasaAl(d, z), v = kasa ? {yer: KASA[z]?.yer || 'Kasa', eksiTex: '-'} : VAKA[kod] || {yer: SEHIR[kod].ad}, k = kasa ? (ky.acildi ? {bitti: ky.acildi, puan: ky.en != null ? ky.en / 12 : null} : null) : d.vaka[kod]?.bitti ? d.vaka[kod] : null, r = CZ[i % 5];
  if (!k) return <button className="vzb" onClick={e => { e.stopPropagation(); ac(kod); }}><span>{kasa ? 'Final vizesi' : `Vize ${kod}`}</span><b>{kasa ? 'Kasa' : v.yer}</b><small>{kasa ? 'Beş halka açılınca basılır.' : SEHIR[kod].konu}</small><em>{kasa ? 'Kasaya git' : 'Vakayı aç'}</em></button>;
  return <div className="vzc" style={{'--r': r, backgroundImage: `${vzz(i)}, var(--dokuma)`}}><div className="vzr">{RES[kod] && <img src={RES[kod]} alt="" draggable="false" />}</div><i className="holo" /><div className="vzy"><small>{kasa ? `${Z.sira} sezonun finali` : `Vize ${kod}, ${SEHIR[kod].konu.toLocaleLowerCase('tr')}`}</small><h3 style={{fontSize: Math.min(30, 318 / v.yer.length)}}>{v.yer}</h3><p>{gunAy(k.bitti)}{k.puan != null && <><br />kâğıttan yüzde {Math.round(k.puan * 100)}</>}</p></div>
    <Damga sabit yazi={kasa ? 'Açıldı' : 'Geçti'} alt={kisaGun(k.bitti)} w={124} don={-10 + (i * 47 % 17)} r={r} stil={{right: 8, top: 146 + (i * 31 % 10)}} /></div>;
}
function VizeSayfa({y, n, d, ac, uv, sol}) { const Z = SEZON[y.z]; return <div className={`syf ${sol ? 'sol' : 'sag'} pkm`}><header><b>{KOLTUK[y.z].dosya}</b><span>{Z.sira} sezon</span></header><div className="vzl">{y.l.map((kod, j) => <Vize key={j} kod={kod} i={n * 2 + j} d={d} ac={ac} />)}</div>
  <Uv acik={uv}>{y.l.map((kod, j) => { if (!kod) return null; const i = n * 2 + j, kasa = kod[0] === 'k', v = VAKA[kod], b = kasa ? kasaAl(d, y.z).acildi : d.vaka[kod]?.bitti; return <div key={j} className="uvv" style={{top: 62 + j * 262}}><i className="uvd" style={{backgroundImage: uvDesen({a: (i * 37 % 100) / 100, b: (i * 53 % 100) / 100, c: (i * 29 % 100) / 100}, {R: 118 , cy: 128, cx: 210}), backgroundSize: '420px 596px'}} /><span className="uvm">{b ? <Tex t={kasa ? [1, 2, 3].map(() => `{${Z.muhur.tex}}`).join('\\,') : v.eksiTex} /> : null}</span><p className="uvy" style={{bottom: 6}}>{b ? (kasa ? 'Hepsi bu kapıdan çıktı.' : `${v.geri || Z.geri}: ${v.eksi}`) : `${Z.muhur.ad} hâlâ kayıp.`}</p></div>; })}</Uv></div>; }

/* ---------- kapsül ---------- */
function Kapsul({d, uv, yaz, muhurle, mektup, zref, gizli}) { const k = d.kapsul, a = kapsulAcilir(k), kal = kalanGun(), [ok, setOk] = useState(false);
  return <div className="syf sol pkm" style={{backgroundImage: `${tel('#a87a2c', .2, {a: .6, b: .5, c: .75}, {R: 180, cx: 210, cy: 300, kat: 9})}, var(--dokuma)`}}><header><b>Zaman kapsülü</b><span>{k ? 'mühürlü' : 'boş'}</span></header>
    {k ? <><div className="kzr" ref={zref} style={{opacity: gizli ? 0 : 1}}>{ok ? <div className="kmk"><p>{k.t}</p><small>{gunAy(k.tarih)} gününden</small></div> : <Zarf w={330} />}</div><p style={{textAlign: 'center'}}>{ok ? 'Bunu yazan sendin.' : a ? 'Vakti geldi.' : <>Kasım 2027’de açılır. <b>{kal}</b> gün var.</>}</p>{a && !ok && <div style={{textAlign: 'center', marginTop: 12}}><Dg bas onClick={e => { e.stopPropagation(); ses.damga(); setOk(true); }}>Mührü kır</Dg></div>}<p className="kck soluk" style={{marginTop: 'auto', textAlign: 'center'}}>{gunAy(k.tarih)} günü mühürlendi. İçinde ne yazdığını uygulama da söylemez.</p></>
      : <><p>Kasım 2027’deki kendine bir şey yaz. Mühürlenince sınav gününe kadar açılmaz.</p><div className="kmk" ref={zref} onClick={e => e.stopPropagation()}><textarea value={mektup} maxLength={280} placeholder="Sınavdan bir gece önceki sana…" aria-label="Kapsül mektubu" onChange={e => yaz(e.target.value)} onKeyDown={e => e.stopPropagation()} /></div><div style={{display: 'flex', gap: 14, alignItems: 'center', marginTop: 14}}><Dg bas disabled={mektup.trim().length < 3} onClick={e => { e.stopPropagation(); muhurle(); }}>Mühürle</Dg><span className="kck soluk">{280 - mektup.length} harf kaldı</span></div></>}
    <Uv acik={uv}><i className="uvd" style={{backgroundImage: uvDesen({a: .6, b: .5, c: .75})}} />{k && <><svg className="uvs" viewBox="0 0 300 120">{[14, 40, 66, 92].map((y, j) => <path key={y} d={Array.from({length: 40 - j * 5}, (_, i) => `${i ? 'L' : 'M'}${i * 7} ${(y + 8 * Math.sin(i * 1.9 + j) * Math.cos(i * .7)).toFixed(1)}`).join('')} />)}</svg><p className="uvy" style={{bottom: 60}}>Yazı seçiliyor ama okunmuyor. Işık mührü geçmez.</p></>}</Uv></div>; }

const YER = [['Kapak', 0], ['Kimlik', 1], ['Rütbe ve kayıt', 2], ['Vizeler', 3], ['Kapsül', KAP]];
export function PasaportEkran({sayfa: ilk}) {
  const d = depo.kullan(), [w, h] = useBoyut(), R = useMemo(() => radar(d), [d.kanit, d.kur]), u = PASAPORT(R.not), [s, setS] = useState(0), [uv, setUv] = useState(false), [mektup, setM] = useState(''), [rit, setRit] = useState(null), zref = useRef(), ol = Math.min(1.16, (h - 142) / H);
  const eski = useRef(d.rutbe != null && d.rutbe < R.not && PASAPORT(d.rutbe)[2] !== u[2] ? PASAPORT(d.rutbe) : null).current, [yeni, setYeni] = useState(false), ds = d.kur?.desen || DESEN0;
  useEffect(() => { sahneye('salon', {murekkep: '#ffd9a8', nokta: [.92, .2]}); const A = motor.al('salon'); A.rig.kes({x: 0, y: 0, z: 1}); A.api.kapi(1, .01); A.api.isik7(1, .01); A.api.ad(d.kur?.ad || ''); A.api.bak('koltuk', .01); motor.karart(.55, 1.2); muzik.dur(); const L = []; const hd = ilk ? (ilk === 'vize' ? ILK[d.sezon || 0] : (YER.find(y => y[0].toLocaleLowerCase('tr').startsWith(ilk)) || YER[1])[1]) : 1; if (eski) { L.push(setTimeout(() => { setYeni(true); ses.zafer(); }, 1300), setTimeout(() => setS(hd), 4200)); } else L.push(setTimeout(() => setS(hd), 1050)); depo.yaz({rutbe: R.not}); return () => { L.forEach(clearTimeout); motor.karart(0, .8); hemenKaydet(); }; }, []);
  const cevir = useCallback(y => setS(x => Math.max(0, Math.min(KAP + 1, x + y))), []), lamba = useCallback(() => { ses.tik(1.6); setUv(x => !x); }, []);
  useEffect(() => { const g = e => { if (rit || e.target.closest?.('textarea,input')) return; if (e.key === 'Escape') { if (uv) setUv(false); else git('kure'); } if (e.key === 'ArrowRight') cevir(1); if (e.key === 'ArrowLeft') cevir(-1); if (e.key === 'l' || e.key === 'L') lamba(); }; addEventListener('keydown', g); return () => removeEventListener('keydown', g); }, [uv, rit]);
  const ac = kod => { ses.damga(); if (kod[0] === 'k') { depo.yaz({sezon: +kod[1]}); git('soygun'); } else { depo.yaz({sezon: SEHIR[kod].alan}); git({ad: VAKA[kod] ? 'vaka' : 'dosya', kod}); } }, duzen = e => { e?.stopPropagation?.(); git({ad: 'acilis', duzen: true}); };
  const muhurle = () => { const t = mektup.trim(), r = zref.current.getBoundingClientRect(); setRit({t, x: r.left + r.width / 2, y: r.top + r.height * .42}); depo.yaz({kapsul: {t, tarih: Date.now()}}); hemenKaydet(); };
  const P = [<PasKapak hex={u[1]} eski={eski?.[1]} yeni={yeni} desen={ds} />,
    <div className="syf sol psi" style={{backgroundImage: `${tel('#8a3b4c', .42, {a: .55, b: .45, c: .75}, {R: 205, cx: 210, cy: 298, kat: 12})}, var(--dokuma)`}}><p>Bu defter kurgu bir masaya aittir. Hiçbir ülkenin belgesi değildir.</p><Uv acik={uv}><i className="uvd" style={{backgroundImage: uvDesen({a: .55, b: .45, c: .75})}} /><ol className="uvk7">{KOLTUK.map((k, i) => <li key={k.ad}>{i === 6 ? (d.kur?.ad || 'Sen') : k.ad}</li>)}</ol></Uv></div>,
    <Kimlik d={d} R={R} uv={uv} canli={s === 1} duzen={duzen} />, <Rutbe R={R} uv={uv} ds={ds} />, <Kayit d={d} uv={uv} />,
    ...YAPRAK.map((y, n) => <VizeSayfa key={n} y={y} n={n} d={d} ac={ac} uv={uv} sol={n % 2 === 0} />),
    <Kapsul d={d} uv={uv} yaz={setM} muhurle={muhurle} mektup={mektup} zref={zref} gizli={!!rit} />, <div className="syf psk ark" style={{'--kr': u[1]}}><i className="pskd" style={{backgroundImage: KP}} /></div>];
  return <motion.div initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0, transition: {duration: .35}}}>
    <div className="ksah"><Kitap w={W} h={H} sayfa={P} s={s} y={-6} olcek={ol} egim={11} kalin={9} sinif="pas" dokun={cevir} /></div>
    <AnimatePresence>{eski && s === 0 && yeni && <motion.div className="pry" key="r" exit={{opacity: 0}}><Damga yazi={u[2]} alt="yeni rütbe" w={300} don={-7} gecik={1.1} r="#ffe9c0" sar={() => sars(1, .5)} /></motion.div>}</AnimatePresence>
    <nav className="psn"><div>{YER.map(([t, x], i) => { const b = s >= x && s < (YER[i + 1]?.[1] ?? 99); return <button key={t} className={b ? 's' : ''} onClick={() => { ses.tik(); setS(t === 'Vizeler' ? ILK[d.sezon || 0] : x); }}>{t}{b && <motion.i layoutId="psn" />}</button>; })}</div>{s >= 3 && s < KAP && <motion.div className="pszn" initial={{opacity: 0, x: -12}} animate={{opacity: 1, x: 0}}>{SEZON.map((z, i) => { const b = s >= ILK[i] && s < (ILK[i + 1] ?? KAP); return <button key={i} className={b ? 's' : ''} aria-label={KOLTUK[i].dosya} title={KOLTUK[i].dosya} onClick={() => { ses.tik(1 + i * .1); setS(ILK[i]); }}>{z.yazi}</button>; })}</motion.div>}<button className={'psl ' + (uv ? 's' : '')} aria-pressed={uv} onClick={lamba}><i />Morötesi lamba <kbd>L</kbd></button></nav>
    <div className="vkc"><button className="bag2" onClick={() => git('kure')}>Haritaya dön <kbd>Esc</kbd></button></div>
    {rit && <ZarfRitueli metin={rit.t} ad={d.kur?.ad} hedef={[rit.x, rit.y]} bitti={() => setRit(null)} />}
  </motion.div>;
}
