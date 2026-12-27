// Sınav salonu: mühürlü zarf, beş dakika okuma, gerçek süre, puan cetveli, puanlama masası ve sonuç.
import {useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence, Evrak, Ana, Dg, Damga, Akan, Cember, useIsPresent} from './parca.jsx';
import {Tex, Metin} from './tex.jsx';
import {Lamba, Isik, Alan, KONU_TUS, KIS, useLambaTusu} from './satir.jsx';
import {Makine} from './makine.jsx';
import {Sekil} from './sekil.jsx';
import {Karalama} from './karalama.jsx';
import {Film} from './vaka.jsx';
import {Dolap} from './dolap.jsx';
import {SinavDili} from './dil.jsx';
import {Kagidim} from './kagidim.jsx';
import {KagitResmi} from './kagitresmi.jsx';
import {motor, sahneye, git, kaydir, sars, bildir, ekran} from './yonetmen.js';
import {HARF, NEDEN, soruAl, sinavYaz, yeniKagit, kendiSinav, satirOku, otoPuan, ozetle, notSonuc, kagidiKapat} from '../sinav.js';
import {TUR, OKUMA, DKP, IB} from '../veri/ib.js';
import {nokta} from '../veri/sorular.js';
import {SEHIR, ALAN} from '../veri/sehirler.js';
import {onar} from '../mat/tus.js';
import {trSayi} from '../mat/ifade.js';
import {bekleyenHata, depo} from '../depo.js';
import {SINIR} from '../radar.js';
import {ses, muzik} from '../ses.js';

export const sureYaz = s => { const t = Math.max(0, Math.round(s)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, n = t % 60; return `${h ? h + ':' + String(m).padStart(2, '0') : m}:${String(n).padStart(2, '0')}`; };
const saatYaz = t => new Date(t).toLocaleTimeString('tr-TR', {hour: '2-digit', minute: '2-digit'}), tarihYaz = t => new Date(t).toLocaleDateString('tr-TR', {day: 'numeric', month: 'long'}), en = () => Math.min(790, innerWidth);
const kagitAd = k => k.ad || `Paper ${k.kagit}${k.tur === 'tam' ? '' : `, ${k.tur} bölümü`}`;

/** Soru, sınavdaki dizilişiyle: numara, en yüksek puan, şıklar ve kenarda puanları */
export function SoruYuz({q, no, l = 0, alt, vurgu, komut = true}) {
  if (q.kendi) return <><KagitResmi key={q.kendi.kutu ? 'k' : q.kendi.id} id={q.kendi.id} kutu={q.kendi.kutu} x={q.kendi.x} />{alt?.(q.parca[0], 0)}</>;
  const cok = q.parca.length > 1, SK = x => x && <Sekil en s={x} not={<Lamba en="diagram not to scale" tr="şekil ölçekli değil" acik={l} komut={komut} />} />;
  return <div className="ibs"><div className="ibb"><b>{no}.</b><span>[Maximum mark: {q.puanTop}]</span></div>
    {q.giris && <Lamba en={q.giris.en} tr={q.giris.tr} acik={l} komut={komut} />}{SK(q.sekil)}
    {q.parca.map((p, j) => <div className={`ibp ${cok ? '' : 'tek'} ${vurgu === j ? 'vr' : ''}`} key={j}>{cok && <b className="ibh">({p.no || HARF[j]})</b>}<div className="ibi"><div className="ibm"><Lamba en={p.en} tr={p.tr} acik={l} komut={komut} /><span className="ibn">[{p.puan.length}]</span></div>{SK(p.sekil)}{alt?.(p, j)}</div></div>)}</div>;
}
/** Seçmeli satır: radyo düğmeleri */
export function Secmeli({ad, l, v, degis, dar}) { return <div className={'svr ' + (dar ? 'dar' : '')} role="radiogroup" aria-label={ad}>{l.map(([k, t, alt]) => <button key={k} role="radio" aria-checked={v === k} className={v === k ? 's' : ''} onClick={() => { ses.tik(1.2); degis(k); }}><b>{t}</b>{alt && <small>{alt}</small>}</button>)}</div>; }

/* ================= Puan cetveli: sorular puanı kadar yer kaplar, kırmızı ip zamanı aynı cetvelde gösterir ================= */
function PuanCetveli({k, aktif, sec, dolu, ip, ozet}) {
  const b = k.sorular.findIndex(s => s.bolum === 'B');
  return <motion.nav className={'ctv ' + (ozet ? 'oz' : '')} aria-label="Sorular" initial={{y: 110}} animate={{y: 0, transition: {delay: .5, type: 'spring', stiffness: 120, damping: 19}}} exit={{y: 110, transition: {duration: .35}}}>
    {k.sorular.map((s, i) => { const d = dolu?.(i) ?? 0; return <button key={i} style={{'--pn': s.puan}} className={`${i === aktif ? 's' : ''} ${i === b && i ? 'bb' : ''}`} aria-current={i === aktif} aria-label={`Soru ${i + 1}, ${s.puan} puan${k.bayrak?.includes(i) ? ', işaretli' : ''}`} onClick={() => sec(i)}><i className="dl" style={{transform: `scaleX(${d})`}} /><b>{i + 1}</b><small>{ozet ? ozet(i) : s.puan}</small>{k.bayrak?.includes(i) && <svg className="by" viewBox="0 0 12 22" aria-hidden="true"><path d="M1.5 22V1l9 4.2-9 4.4" fill="#c8371b" stroke="#c8371b" strokeLinejoin="round" /></svg>}</button>; })}
    {ip && <i className="ctip" ref={ip} aria-hidden="true"><em>saat</em></i>}
    {k.sorular[0].bolum === 'A' && <span className="ctb" style={{left: 0}}>A bölümü</span>}{b >= 0 && <span className="ctb" style={{left: `${k.sorular.slice(0, b).reduce((t, s) => t + s.puan, 0) / k.top * 100}%`}}>B bölümü</span>}
  </motion.nav>;
}

/* ================= Ekranda yazılan şık ================= */
function Yazi({p, q, L, degis, aktif, sec, hm}) {
  const alan = useRef(), [msg, setMsg] = useState(null), son = useRef(), tas = useRef(''); son.current = {L, degis};
  const gonder = () => { const m = alan.current, t = onar(m?.value || ''); if (!t.trim()) return; const asts = []; for (const x of L) { if (x.c) continue; const r = satirOku(x.t, p, asts); if (r && (r.durum === 'ok' || r.durum === 'son')) asts.push(r.ast); } const r = satirOku(t, p, asts);
    if (r?.durum === 'okunmadi' && msg?.t2 !== t) { setMsg({t: `${r.mesaj || 'Bu satırı okuyamadım.'} Böyle kalsın dersen bir kez daha Enter’a bas.`.replace(/([^.!?…])\s+Böyle/, '$1. Böyle'), t2: t}); ses.tik(.6); return; }
    degis([...L, {t}]); m.value = ''; tas.current = ''; m.focus(); setMsg(null); ses.kalem(); };
  // Soru değişirken ya da süre bitince yarım kalan satır kaybolmasın
  useLayoutEffect(() => { const m = alan.current; if (!aktif || !m) return; const f = () => { tas.current = m.value; }; m.addEventListener('input', f); return () => { m.removeEventListener('input', f); const t = onar(m.value || tas.current); tas.current = ''; if (t.trim()) son.current.degis([...son.current.L, {t}]); }; }, [aktif]);
  return <div className="yzl">{L.map((x, i) => <div className={'yzs ' + (x.c ? 'c' : '')} key={i + x.t}><div className="ic"><Tex t={nokta(x.t)} /></div><button className="bag" onClick={() => { ses.tik(); degis(L.map((y, z) => z === i ? {...y, c: !y.c} : y)); }}>{x.c ? 'geri al' : 'üstünü çiz'}</button>{!x.c && <button className="bag" onClick={() => { const t = x.t; degis(L.filter((_, z) => z !== i)); if (!aktif) sec(); setTimeout(() => { if (alan.current) { alan.current.value = t; tas.current = t; alan.current.focus(); } }, aktif ? 0 : 520); }}>düzelt</button>}</div>)}
    {aktif ? <><Alan alan={alan} gonder={gonder} tuslar={KONU_TUS[p.konu || q.konu] || ['kesir', 'us', 'par', 'carp']} nokta={p.hedef?.tur === 'nokta'} etiket="Çözüm satırı" />{msg && <div className="gb"><span className="el"><Metin t={msg.t} en /></span></div>}{hm && <Makineli konu={p.konu || q.konu} liste={p.liste || q.liste} />}</> : <button className="yzb" onClick={() => { ses.kalem(); sec(); }}>{L.length ? 'Yazmaya devam et' : 'Buraya yaz'}</button>}</div>;
}
function Makineli({konu, liste}) { const [a, setA] = useState(false); return <><button className="bag kck" style={{marginTop: 10}} onClick={() => setA(!a)}>{a ? 'Hesabı kapat' : 'Hesap makinesi'}</button>{a && <Makine konu={konu} liste={liste} />}</>; }

/* ================= Kâğıt: okuma ve yazma ================= */
function Kagit({bitti, birak}) {
  const A = motor.al('sinav').api, R = useRef(depo.al().sinav.acik), [, taze] = useState(0), k = R.current, okuma = k.asama === 'okuma', [pj, setPj] = useState(0), [soz, setSoz] = useState(null), [gizli, setGizli] = useState(false), [kr, setKr] = useState(!!depo.al().kur?.kalem), yon = useRef(1), ip = useRef(), ak = useRef(), burada = useIsPresent(), var1 = useRef(true), tm = useRef(false); var1.current = burada;
  const yaz = useCallback(o => { R.current = {...R.current, ...o}; sinavYaz({acik: R.current}); taze(n => n + 1); }, []);
  const gec = useCallback(i => { const n = R.current.sorular.length, y = Math.max(0, Math.min(n - 1, i)); if (y === R.current.aktif) return; yon.current = y > R.current.aktif ? 1 : -1; ses.kagit(); setPj(0); yaz({aktif: y}); }, []);
  const teslim = useCallback(() => { if (tm.current) return; tm.current = true; yaz({asama: 'puan'}); bitti(); }, []);
  const yazmaya = useCallback(() => { ses.zil(); A.tahta([[kagitAd(R.current), 118], [`Başladı ${saatYaz(Date.now())}, biter ${saatYaz(Date.now() + R.current.dk * 60000)}`, 78]]); yaz({asama: 'yazma', aktif: 0, basla: Date.now()}); bildir('You may start writing. Yazmaya başlayabilirsin.'); }, []);
  // Süre: pencere açıkken işler; bilgisayar uyursa sınav da durur
  useEffect(() => {
    const as = R.current.asama; if (as === 'puan') return; const sinir = as === 'okuma' ? R.current.okuma : R.current.dk * 60; let son = performance.now(), n = 0, haber = R.current.gecen[as] > sinir - 300;
    const goster = g => { if (as === 'yazma') A.saat(g, sinir); if (ip.current) ip.current.style.left = Math.min(100, g / sinir * 100) + '%'; }; goster(R.current.gecen[as]);
    const z = setInterval(() => { if (!var1.current) return; const t = performance.now(), dt = Math.min(4, (t - son) / 1000), c = R.current, g = c.gecen[as] + dt; son = t; R.current = {...c, gecen: {...c.gecen, [as]: g}, sure: as === 'yazma' ? {...c.sure, [c.aktif]: (c.sure[c.aktif] || 0) + dt} : c.sure}; goster(g); if (++n % 20 === 0) sinavYaz({acik: R.current});
      if (as === 'yazma' && !haber && g >= sinir - 300) { haber = true; ses.zil(); bildir('Five minutes remaining. Beş dakikan kaldı.'); }
      if (g >= sinir) { clearInterval(z); if (as === 'okuma') yazmaya(); else teslim(); } }, 250);
    return () => { clearInterval(z); sinavYaz({acik: R.current}); };
  }, [k.asama]);
  useEffect(() => { ak.current?.scrollTo({top: 0}); }, [k.aktif]);
  useSayfaTusu(n => gec(R.current.aktif + n), () => setSoz(s => s ? null : 'birak'));
  const i = k.aktif, s = k.sorular[i], q = soruAl(s), n = k.sorular.length, by = k.bayrak.includes(i), ekr = k.mod === 'ekran' && !okuma, bos = k.mod === 'ekran' ? k.sorular.flatMap((x, a) => soruAl(x).parca.map((p, b) => k.cevap[a + '.' + b]?.some(y => !y.c) ? null : `${a + 1}${soruAl(x).parca.length > 1 ? `(${p.no || HARF[b]})` : ''}`)).filter(Boolean) : [];
  const dolu = a => k.mod === 'ekran' ? soruAl(k.sorular[a]).parca.filter((p, b) => k.cevap[a + '.' + b]?.some(y => !y.c)).length / soruAl(k.sorular[a]).parca.length : (k.sure[a] || 0) > 5 ? Math.min(1, (k.sure[a] || 0) / (k.sorular[a].puan * DKP * 60)) : 0;
  return <><div className="sahne3"><Evrak sinif="kgt svk"><div className="bant"><span><b>{kagitAd(k)}</b></span><span>{okuma ? 'Okuma süresi: yazmak yok' : k.kagit === 1 ? 'Hesap makinesi yok' : 'Hesap makinesi gerekli'}</span></div>
      <div className="ak" ref={ak}><AnimatePresence mode="wait" initial={false}><motion.div key={i} initial={{opacity: 0, x: yon.current * 46, rotate: yon.current * .5}} animate={{opacity: 1, x: 0, rotate: 0, transition: {duration: .34, ease: [.2, .8, .2, 1]}}} exit={{opacity: 0, x: yon.current * -30, transition: {duration: .13}}}>
        <SoruYuz q={q} no={i + 1} komut={false} vurgu={ekr ? pj : -1} alt={ekr ? (p, j) => <Yazi p={p} q={q} hm={k.kagit === 2} L={k.cevap[i + '.' + j] || []} aktif={pj === j} sec={() => setPj(j)} degis={L => yaz({cevap: {...R.current.cevap, [i + '.' + j]: L}})} /> : null} /></motion.div></AnimatePresence></div>
      <div className="dip"><button className="bag" disabled={!i} style={{opacity: i ? 1 : .3}} onClick={() => gec(i - 1)}>Önceki</button>{okuma ? <Ana onClick={yazmaya} tus={['Enter']}>Yazmaya geç</Ana> : i < n - 1 ? <Dg bas onClick={() => gec(i + 1)}>Sonraki soru</Dg> : <Dg bas onClick={() => setSoz('bitir')}>Kâğıdı teslim et</Dg>}<button className="bag" aria-pressed={by} onClick={() => { ses.tik(by ? .8 : 1.6); yaz({bayrak: by ? k.bayrak.filter(x => x !== i) : [...k.bayrak, i]}); }}>{by ? 'Bayrağı kaldır' : 'Bayrak koy'}</button><span className="bosl" />{!okuma && innerWidth > 1120 && k.mod === 'ekran' && <button className="bag" aria-pressed={kr} onClick={() => { ses.kagit(); setKr(!kr); }}>Karalama</button>}{!okuma && i < n - 1 && <button className="bag" onClick={() => setSoz('bitir')}>Teslim et</button>}{okuma && <span className="kck soluk">{i < n - 1 ? 'Ok tuşlarıyla sayfa çevir' : 'Son soru'}</span>}</div></Evrak>
      {!okuma && k.mod === 'ekran' && <Karalama sinif="snv" acik={kr} kapat={() => setKr(false)} />}</div>
    <Sayac R={R} yan={kr && !okuma && k.mod === 'ekran'} gizli={gizli} degis={() => setGizli(!gizli)} /><PuanCetveli k={k} aktif={i} sec={gec} dolu={dolu} ip={gizli || okuma ? null : ip} />
    <div className="vkc"><button className="bag2" onClick={() => setSoz('birak')}>Ara ver <kbd>Esc</kbd></button></div>
    <AnimatePresence>{soz && <Soz key={soz} kapat={() => setSoz(null)}>{soz === 'birak' ? <><h3>Kâğıt burada kalsın mı?</h3><p>Süren durur. Döndüğünde aynı satırdan devam edersin. Gerçek sınavda ara yok; sonuç kâğıdına kaç kez ara verdiğin yazılır.</p><div className="dip"><Ana onClick={birak} tus={['Enter']}>Ara ver ve çık</Ana><button className="bag" onClick={() => setSoz(null)}>Sınava dön</button></div></>
      : <><h3>Kâğıdı teslim ediyorsun</h3><p>{okuma ? '' : <>{Math.max(0, Math.floor((k.dk * 60 - R.current.gecen.yazma) / 60))} dakikan var. </>}{k.bayrak.length > 0 && <>Bayraklı {k.bayrak.length > 1 ? 'sorular' : 'soru'}: {[...k.bayrak].sort((a, b) => a - b).map(x => x + 1).join(', ')}. </>}{bos.length > 0 && <>Boş: {bos.slice(0, 12).join(', ')}{bos.length > 12 ? '…' : ''}. </>}{!k.bayrak.length && !bos.length && 'Bir kez daha bak: işaretler, birimler, üç anlamlı basamak.'}</p><div className="dip"><Ana onClick={() => { setSoz(null); teslim(); }} tus={['Enter']}>Teslim et</Ana><button className="bag" onClick={() => setSoz(null)}>Dönüp bakacağım</button></div></>}</Soz>}</AnimatePresence></>;
}
/** Sayfa çevirme: Page Up/Down her yerde, ok tuşları yazı alanı dışında. Esc: dur */
export function useSayfaTusu(cevir, esc) { const burada = useIsPresent(), r = useRef(); r.current = burada ? {cevir, esc} : null; useEffect(() => { const g = e => { if (!r.current || e.metaKey || e.ctrlKey || e.altKey) return; const yon = {PageDown: 1, PageUp: -1, ArrowRight: 1, ArrowLeft: -1}[e.key]; if (yon && (e.key.startsWith('Page') || !e.target.closest?.('math-field,input,textarea,[contenteditable],[role=radio],[role=tab]'))) { e.preventDefault(); r.current.cevir(yon); } else if (e.key === 'Escape') r.current.esc?.(); }; addEventListener('keydown', g); return () => removeEventListener('keydown', g); }, []); }
/** Küçük onay kâğıdı */
export function Soz({children, kapat}) { return <><motion.i className="szp" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} onClick={kapat} /><motion.div className="soz" role="dialog" aria-modal="true" initial={{y: 70, opacity: 0, rotate: -2.4}} animate={{y: 0, opacity: 1, rotate: -.4}} exit={{y: 40, opacity: 0, transition: {duration: .18}}} transition={{type: 'spring', stiffness: 260, damping: 21}}>{children}</motion.div></>; }
/** Kalan süre; duvardaki saat zaten gösteriyor, rakam istersen gizlenir */
function Sayac({R, gizli, degis, yan}) {
  const [t, setT] = useState(''), k = R.current; useEffect(() => { const f = () => { const c = R.current; setT(sureYaz((c.asama === 'okuma' ? c.okuma : c.dk * 60) - c.gecen[c.asama])); }; f(); const z = setInterval(f, 250); return () => clearInterval(z); }, []);
  const az = k.asama === 'yazma' && k.dk * 60 - k.gecen.yazma < 300;
  return <motion.div layout="position" className={`svh ${az ? 'az' : ''} ${yan ? 'yn' : ''}`} initial={{opacity: 0, x: 40}} animate={{opacity: 1, x: 0, transition: {delay: .8}}} exit={{opacity: 0}}>{!gizli && <b role="timer" aria-label={`Kalan süre ${t}`}>{t}</b>}<span>{k.asama === 'okuma' ? 'okuma süresinden kalan' : gizli ? 'Süre duvardaki saatte' : 'kalan süre'}</span>{k.asama === 'yazma' && <button className="bag" onClick={() => { ses.tik(); degis(); }}>{gizli ? 'Rakamla göster' : 'Rakamı gizle'}</button>}</motion.div>;
}

/* ================= Puanlama masası ================= */
const PTUR = {M: ['Yöntem', 'doğru yolu gösteren satır'], A: ['Cevap', 'doğru sonuç'], R: ['Gerekçe', 'nedenini yazmak']};
function Puanlama({bitti, birak}) {
  const A = motor.al('sinav').api, R = useRef(null), [, taze] = useState(0), [i, setI] = useState(0), [l, setL] = useState(0), yon = useRef(1), ak = useRef(); useLambaTusu(setL);
  if (!R.current) { const a = depo.al().sinav.acik; R.current = a.mod === 'ekran' && !a.oku ? {...a, ...otoPuan(a)} : a; }
  const k = R.current, yaz = o => { R.current = {...R.current, ...o}; sinavYaz({acik: R.current}); taze(n => n + 1); }, n = k.sorular.length, q = soruAl(k.sorular[i]), O = ozetle(k), gorulen = a => k.bakilan['q' + a] || a === i, top = O.Q.reduce((t, x) => t + (gorulen(x.i) ? x.al : 0), 0);
  useEffect(() => { yaz({bakilan: {...k.bakilan, ['q' + i]: 1}}); ak.current?.scrollTo({top: 0}); }, [i]);
  useEffect(() => { A.not(top / k.top * 100); }, [top]);
  const gec = a => { if (a < 0 || a >= n || a === i) return; yon.current = a > i ? 1 : -1; ses.kagit(); setI(a); };
  useSayfaTusu(a => gec(i + a), birak);
  const sebep = (j, v) => { ses.tik(1.2); yaz({neden: {...R.current.neden, [i + '.' + j]: R.current.neden[i + '.' + j] === v ? undefined : v}}); };
  const ver = (j, L) => { const y = i + '.' + j, on = (k.puan[y] || []).length; L.length > on ? ses.damga() : ses.tik(.7); const ne = {...k.neden}; if (L.length === q.parca[j].puan.length) delete ne[y]; yaz({puan: {...k.puan, [y]: L}, neden: ne, bakilan: {...k.bakilan, [y]: 1}}); };
  const S = O.Q[i], KD = q.kendi, [an, setAn] = useState(false), anV = KD && (KD.an || KD.anId !== KD.id);
  return <><div className="sahne3"><Evrak sinif="kgt svk"><div className="bant"><span><b>Puanlama masası</b></span><span>{k.mod === 'ekran' ? 'Satırların okundu; itirazın varsa damgayı kendin bas' : 'Kendi kâğıdını yanına al'}</span></div>
    <div style={{display: 'flex', gap: 14, alignItems: 'baseline', marginBottom: 4}}>{KD ? <KendiPuan q={q} y={i + '.0'} k={k} ver={L => ver(0, L)} sebep={v => sebep(0, v)} an={an} setAn={anV ? setAn : null} /> : <><span className="kck soluk">{q.ib?.ad}</span><span style={{flex: 1}} /><button className="bag" onClick={() => { ses.tik(1.6); setL(l === 1 ? 0 : 1); }}>{l === 1 ? 'Lambayı kapat' : 'Türkçe lambası'} <kbd>{KIS}L</kbd></button><button className="bag" onClick={() => setL(l === 2 ? 0 : 2)}>{l === 2 ? 'İngilizcesi' : 'Hepsi Türkçe'}</button></>}</div>
    <div className="ak" ref={ak}>{!KD && <Isik acik={l} />}<AnimatePresence mode="wait" initial={false}><motion.div key={i + (KD && an ? 'a' : '')} initial={{opacity: 0, x: yon.current * 46}} animate={{opacity: 1, x: 0, transition: {duration: .32, ease: [.2, .8, .2, 1]}}} exit={{opacity: 0, x: yon.current * -30, transition: {duration: .12}}}>
      {KD && an && anV ? <KagitResmi key="an" id={KD.anId} kutu={KD.an} /> : <SoruYuz q={q} no={i + 1} l={l} alt={KD ? null : (p, j) => <PuanParca p={p} y={i + '.' + j} k={k} ver={L => ver(j, L)} sebep={v => sebep(j, v)} />} />}</motion.div></AnimatePresence></div>
    <div className="dip"><button className="bag" disabled={!i} style={{opacity: i ? 1 : .3}} onClick={() => gec(i - 1)}>Önceki</button>{i < n - 1 ? <Ana onClick={() => gec(i + 1)} tus={['Enter']}>Sonraki soru</Ana> : <Ana onClick={bitti} tus={['Enter']}>Notu gör</Ana>}<span className="bosl" /><span className="svt"><Akan v={S.al} sure={.4} /> / {S.top}</span></div></Evrak></div>
    <motion.div className="svh" initial={{opacity: 0, x: 40}} animate={{opacity: 1, x: 0, transition: {delay: .8}}} exit={{opacity: 0}}><b><Akan v={top} sure={.5} /> <small>/ {k.top}</small></b><span>{i < n - 1 ? 'puan toplanıyor' : 'son soru'}</span></motion.div>
    <PuanCetveli k={{...k, bayrak: []}} aktif={i} sec={gec} dolu={a => gorulen(a) ? O.Q[a].al / O.Q[a].top : 0} ozet={a => gorulen(a) ? `${O.Q[a].al}/${O.Q[a].top}` : k.sorular[a].puan} />
    <div className="vkc"><button className="bag2" onClick={birak}>Sonra puanla <kbd>Esc</kbd></button></div></>;
}
/** Kendi kâğıdında puan: anahtara bakıp sayıyı seçersin */
function KendiPuan({q, y, k, ver, sebep, an, setAn}) { const v = (k.puan[y] || []).length, dok = !!k.bakilan[y]; return <div className="kpn"><div className="kps"><span>Kaç puan aldın?</span><div role="radiogroup" aria-label="Aldığın puan">{Array.from({length: q.puanTop + 1}, (_, a) => <button key={a} role="radio" aria-checked={dok && v === a} className={`${dok && a <= v && a ? 'd' : ''} ${dok && v === a ? 's' : ''}`} onClick={() => ver(Array.from({length: a}, (_, z) => z))}>{a}</button>)}</div>{setAn && <button className="bag" onClick={() => { ses.kagit(); setAn(!an); }}>{an ? 'Soruya dön' : 'Puanlama anahtarı'}</button>}</div>{dok && v < q.puanTop && <Nedenler v={k.neden[y]} sec={sebep} />}</div>; }
const Nedenler = ({v, sec}) => <div className="ndn"><span className="kck soluk">Nereden kaçtı?</span>{NEDEN.map(([a, t]) => <button key={a} aria-pressed={v === a} className={v === a ? 's' : ''} onClick={() => sec(a)}>{t}</button>)}</div>;
function PuanParca({p, y, k, ver, sebep}) {
  const kap = useRef(), v = k.puan[y] || [], L = k.oku?.[y] || [], ekr = k.mod === 'ekran', dok = k.bakilan[y] || ekr, eksik = p.puan.length - v.length, yns = L.findIndex(x => x.durum === 'yanlis'), bosmu = ekr && !L.some(x => !x.c);
  return <div className="ppr">{ekr && (bosmu ? <p className="kck soluk" style={{margin: '6px 0'}}>Bu şıkkı boş bırakmışsın.</p> : <div className="srlar" ref={kap} style={{margin: '6px 0 4px'}}>{L.map((x, a) => <div key={a} className={`sr yz ${x.c ? 'czk' : ''} ${x.durum === 'yanlis' ? 'yns2' : ''}`}><span className="kn" style={x.durum === 'yanlis' || x.durum === 'okunmadi' ? {color: 'var(--kalem)'} : null}>{x.c ? '' : x.durum === 'yanlis' ? '✕' : x.durum === 'okunmadi' ? '?' : x.puan.length ? x.puan.map(z => <span className="mk" key={z}>{p.puan[z].tur}</span>) : '✓'}</span><div className="ic"><Tex t={nokta(a === yns && x.htex ? x.htex : x.tex || x.t)} />{x.mesaj && x.durum !== 'ok' && x.durum !== 'son' && <div className="kck" style={{color: 'var(--kalem)'}}><Metin t={x.mesaj} en /></div>}</div></div>)}{yns >= 0 && <Cember kap={kap} anahtar={y + yns} />}</div>)}
    <details className="czm" open={!ekr || eksik > 0}><summary>Çözüm</summary><div className="srlar">{p.cozum.map((s, a) => <div className="sr" key={a}><span className="kn" /><div><div className="ic"><Tex t={nokta(s.t)} /></div><div className="kck soluk"><Metin t={s.n} en /></div></div></div>)}</div></details>
    <div className="pmk">{p.puan.map((x, a) => { const o = v.includes(a); return <button key={a} aria-pressed={o} className={o ? 's' : ''} title={PTUR[x.tur[0]][1]} onClick={() => ver(o ? v.filter(z => z !== a) : [...v, a].sort((c, d) => c - d))}><i>{x.tur}</i><span>{x.ad}</span></button>; })}{p.puan.length > 1 && <button className="hps" onClick={() => ver(eksik ? p.puan.map((_, a) => a) : [])}>{eksik ? 'hepsi' : 'hiçbiri'}</button>}{!ekr && !dok && <button className="hps" onClick={() => ver([])}>puan yok</button>}</div>
    {eksik > 0 && ekr && yns >= 0 && <p className="kck soluk">Yöntemin doğruysa yöntem puanını kendin ver: sınavda da sonuç yanlış diye yanmaz. Önceki şıktan gelen yanlış sayıyla doğru devam ettiysen puan yine senin.</p>}
    {eksik > 0 && !ekr && dok && <Nedenler v={k.neden[y]} sec={sebep} />}</div>;
}

/* ================= Sonuç ================= */
function SureGrafik({O, sec}) {
  const [u, setU] = useState(-1), W = 300, M = Math.max(...O.Q.map(q => Math.max(q.sn / 60, q.top * DKP))) * 1.04, X = v => v / M * W;
  return <div className="sgr"><div className="sgb"><span /><span>Puan</span><span>Dakika <i className="lj" /> harcadığın <i className="lj r" /> sınavın verdiği</span></div>{O.Q.map((q, i) => { const dk = q.sn / 60, hak = q.top * DKP, asti = dk > hak * 1.15; return <button key={i} className={u === i ? 's' : ''} onMouseEnter={() => setU(i)} onMouseLeave={() => setU(-1)} onFocus={() => setU(i)} onBlur={() => setU(-1)} onClick={() => sec?.(i)}><b>{i + 1}</b><span className="pkt" aria-label={`${q.al} / ${q.top} puan`}>{Array.from({length: q.top}, (_, z) => <i key={z} className={z < q.al ? 'd' : ''} />)}</span>
    <svg viewBox={`0 0 ${W} 22`} preserveAspectRatio="none" aria-hidden="true"><motion.rect x="0" y="7" height="8" rx="3" fill="#8f3f5c" initial={{width: 0}} animate={{width: Math.max(2, X(dk))}} transition={{delay: .5 + i * .05, duration: .7, ease: [.2, .8, .2, 1]}} /><path d={`M${X(hak)} 2V20`} stroke="#2a0616" strokeWidth="2" /></svg><em>{u === i ? `${trSayi(dk, 1)} / ${trSayi(hak, 1)} dk` : asti ? `+${trSayi(dk - hak, 1)} dk` : ''}</em></button>; })}</div>;
}
export function Sonuc({r, yeni, cik, dolap}) {
  const A = motor.al('sinav').api, O = useMemo(() => ozetle(r), [r]), N = notSonuc(O.al, O.top), bek = bekleyenHata(depo.al()).length, kc = O.kacan, zayif = O.alan.map(([a, t], i) => ({i, a, t, o: t ? a / t : 1})).filter(x => x.t).sort((x, y) => (y.t - y.a) - (x.t - x.a))[0], [bak, setBak] = useState(null);
  useEffect(() => { A.sancak(O.alan.map(([al, top]) => ({al, top}))); A.not(O.yuzde, .01); }, []);
  const sn = Math.round(r.gecen.yazma / 60), tm = O.al === O.top;
  if (bak != null) return <Evrak key="b" sinif="kgt svk uz"><div className="bant"><span><b>{kagitAd(r)}, soru {bak + 1}</b></span><span>{O.Q[bak].al} / {O.Q[bak].top}</span></div><Tekrar r={r} i={bak} /><div className="dip"><Ana onClick={() => setBak(null)}>Sonuca dön</Ana></div></Evrak>;
  return <Evrak key="s" genis sinif="uz"><div className="bant"><span><b>{kagitAd(r)}</b></span><span>{tarihYaz(r.bitis || r.t)}</span></div><div className="ak" tabIndex={0}>
    <div className="snb"><div><div className="snp">{yeni ? <Akan v={O.al} /> : O.al}<small> / {O.top}</small></div><p>{tm ? 'Bütün puanlar senin.' : N.ust ? <>{N.ust.not} için <b>{N.ust.puan} puan</b> daha gerekiyordu.</> : <>7 sınırı {Math.ceil(.8 * O.top)} puandı; {O.al - Math.ceil(.8 * O.top) || 'tam'} {O.al - Math.ceil(.8 * O.top) ? 'puan üstünde' : 'sınırda'} bitirdin.</>} <span className="soluk">{sn} dakikada yazdın, {r.dk} dakikan vardı.{r.ara ? ` ${r.ara} kez ara verdin.` : ''}</span></p>{r.tur !== 'tam' && <p className="kck soluk">Yarım kâğıdın notu yaklaşık: sınavda iki bölüm birlikte sayılır.</p>}</div><Damga tur="not" w={138} yazi={String(N.not)} alt={`yüzde ${Math.round(N.yuzde)}`} stil={{position: 'relative', flex: 'none'}} gecik={yeni ? .9 : .2} sar={() => { if (yeni) { sars(.8, .5); if (N.not >= 6) ses.zafer(); } }} r={N.not >= 6 ? 'var(--yesil)' : 'var(--bordo)'} /></div>
    <h3 className="rh3">Süre ve puan</h3><SureGrafik O={O} sec={setBak} />
    <h3 className="rh3">Puanlar nereden kaçtı?</h3>{r.kendi ? <Sebepler r={r} O={O} /> : <><div className="kct">{['M', 'A', 'R'].map(t => <div key={t}><b>{kc[t]}</b><span>{PTUR[t][0]}</span><small>{PTUR[t][1]}</small></div>)}</div><p>{tm ? 'Kaçan yok.' : kc.M > kc.A ? 'Kaybın çoğu yöntemden: yolu kuramadığın yerler. Önce o konuların vakasına, sonra aynı tipten bir soruya.' : kc.A > 0 ? 'Kaybın çoğu sonuçtan: yolu biliyorsun, elin kayıyor. İşaret, yuvarlama ve son satır kontrolü.' : 'Kaybın gerekçeden: nedeni cümleyle yazmak bir puan.'}</p></>}
    <h3 className="rh3">Konular</h3><div className="oku" style={{marginTop: 6}}>{O.alan.map(([a, t], i) => t > 0 && <div key={i}><span>{ALAN[i]}</span><span className="kn5"><i><motion.b initial={{scaleX: 0}} animate={{scaleX: a / t}} transition={{delay: .4 + i * .08, duration: .8, ease: [.2, .8, .2, 1]}} /></i></span><span className="dg2">{a} / {t}</span></div>)}</div></div>
    <div className="dip">{r.mod === 'ekran' && bek > 0 ? <Ana onClick={() => git('var')}>VAR odasına geç</Ana> : zayif && zayif.a < zayif.t ? <Ana onClick={() => dolap(zayif.i)}>{ALAN[zayif.i]} çalış</Ana> : <Ana onClick={cik}>Salona dön</Ana>}<button className="bag" onClick={cik}>Salona dön</button>{bek > 0 && r.mod !== 'ekran' && <button className="bag" onClick={() => git('var')}>{bek} pozisyon VAR’da</button>}</div></Evrak>;
}
/** Kendi kâğıdında kaçan puanların sebepleri, puana göre */
function Sebepler({r, O}) { const T = {}; let yok = 0; O.Q.forEach(q => { const f = q.top - q.al, n = r.neden?.[q.i + '.0']; if (!f) return; if (n) T[n] = (T[n] || 0) + f; else yok += f; }); const L = NEDEN.map(([a, t]) => [t, T[a] || 0]).filter(x => x[1]).sort((a, b) => b[1] - a[1]); if (yok) L.push(['Sebebini seçmedin', yok]); return L.length ? <div className="oku" style={{marginTop: 6}}>{L.map(([t, n]) => <div key={t}><span style={{minWidth: 210}}>{t}</span><span className="kn5"><i><motion.b initial={{scaleX: 0}} animate={{scaleX: n / L[0][1]}} transition={{delay: .4, duration: .7, ease: [.2, .8, .2, 1]}} /></i></span><span className="dg2">{n} puan</span></div>)}</div> : <p>Kaçan yok.</p>; }
/** Bitmiş kâğıttan bir soruya geri bakış */
function Tekrar({r, i}) { const q = soruAl(r.sorular[i]), [l, setL] = useState(0), oku = useMemo(() => r.cevap ? otoPuan(r).oku : {}, []); useLambaTusu(setL); if (q.kendi) return <div className="ak" tabIndex={0}><SoruYuz q={q} no={i + 1} />{(q.kendi.an || q.kendi.anId !== q.kendi.id) && <><h3 className="rh3">Puanlama anahtarı</h3><KagitResmi id={q.kendi.anId} kutu={q.kendi.an} /></>}</div>; return <><div style={{display: 'flex', justifyContent: 'flex-end', gap: 14}}><button className="bag" onClick={() => setL(l === 1 ? 0 : 1)}>{l === 1 ? 'Lambayı kapat' : 'Türkçe lambası'} <kbd>{KIS}L</kbd></button><button className="bag" onClick={() => setL(l === 2 ? 0 : 2)}>{l === 2 ? 'İngilizcesi' : 'Hepsi Türkçe'}</button></div><div className="ak" tabIndex={0}><Isik acik={l} /><SoruYuz q={q} no={i + 1} l={l} alt={(p, j) => { const v = r.puan[i + '.' + j] || [], L = oku[i + '.' + j] || []; return <div className="ppr">{L.length > 0 && <div className="srlar">{L.map((x, a) => <div key={a} className={`sr yz ${x.c ? 'czk' : ''}`}><span className="kn">{x.durum === 'yanlis' ? '✕' : x.puan.map(z => <span className="mk" key={z}>{p.puan[z].tur}</span>)}</span><div className="ic"><Tex t={nokta(x.tex || x.t)} /></div></div>)}</div>}<details className="czm" open><summary>Çözüm</summary><div className="srlar">{p.cozum.map((s, a) => <div className="sr" key={a}><span className="kn" /><div><div className="ic"><Tex t={nokta(s.t)} /></div><div className="kck soluk"><Metin t={s.n} en /></div></div></div>)}</div></details><div className="pmk oku2">{p.puan.map((x, a) => <span key={a} className={v.includes(a) ? 's' : ''}><i>{x.tur}</i><span>{x.ad}</span></span>)}</div></div>; }} /></div></>; }

/** Eski kâğıtlar: iki kâğıt türü iki çizgi, 7 sınırı kesik çizgi */
const P1R = '#a8452c', P2R = '#14699a';
function Arsiv({K, ac, kapat}) {
  const G = [...K].filter(x => x.tur === 'tam').reverse().slice(-14), W = 416, H = 168, [u, setU] = useState(null), X = i => G.length < 2 ? W / 2 : 34 + i / (G.length - 1) * (W - 60), Y = v => 10 + (100 - v) / 100 * (H - 34), yz = r => r.al / r.top * 100, seri = [1, 2].map(p => G.map((r, i) => ({r, i})).filter(x => x.r.kagit === p));
  return <Evrak key="ar"><div className="bant"><span><b>Eski kâğıtlar</b></span><span>{K.length} kâğıt</span></div><div className="ak" tabIndex={0}>{G.length > 1 && <figure className="gcg"><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Son ${G.length} tam kâğıdın yüzdeleri: ${G.map(r => `Paper ${r.kagit} % ${Math.round(yz(r))}`).join(', ')}`}>{SINIR.slice(0, 5).map(([n, s]) => <g key={n}><path d={`M28 ${Y(s)}H${W - 8}`} stroke="#2a0616" strokeOpacity={n === 7 ? .8 : .16} strokeDasharray={n === 7 ? '6 4' : ''} /><text x="22" y={Y(s) + 4} textAnchor="end" className="rsn">{n}</text></g>)}{seri.map((S, p) => S.length > 0 && <g key={p}><motion.path d={'M' + S.map(({r, i}) => `${X(i)} ${Y(yz(r))}`).join('L')} fill="none" stroke={p ? P2R : P1R} strokeWidth="2" strokeLinejoin="round" initial={{pathLength: 0}} animate={{pathLength: 1}} transition={{duration: 1.1, delay: .3}} />{S.map(({r, i}) => <circle key={i} cx={X(i)} cy={Y(yz(r))} r={u === i ? 6.5 : 4.5} fill={p ? P2R : P1R} stroke="#fbf6ea" strokeWidth="2" />)}</g>)}{G.map((r, i) => <rect key={i} x={X(i) - 14} y="0" width="28" height={H - 22} fill="transparent" onMouseEnter={() => setU(i)} onMouseLeave={() => setU(null)} />)}{u != null && <text x={Math.min(W - 60, Math.max(60, X(u)))} y={H - 4} textAnchor="middle" className="rsn">{`Paper ${G[u].kagit}, ${tarihYaz(G[u].t)}: ${G[u].al}/${G[u].top}`}</text>}</svg><figcaption><i style={{background: P1R}} />Paper 1 <i style={{background: P2R}} />Paper 2 <i className="ks" />7 sınırı</figcaption></figure>}
    {K.map(r => { const N = notSonuc(r.al, r.top); return <button className="arl" key={r.kimlik} onClick={() => { ses.kagit(); ac(r); }}><b>{N.not}</b><span>{kagitAd(r)}<small>{tarihYaz(r.t)}, {Math.round(r.gecen.yazma / 60)} dakika</small></span><em>{r.al} / {r.top}</em></button>; })}</div><div className="dip"><Ana onClick={kapat}>Salona dön</Ana></div></Evrak>;
}

/* ================= Menü ================= */
function Menu({basla, devam, dolap, kendi, arsiv, dil, secim, setSecim}) {
  const S = depo.kullan(d => d.sinav), a = S.acik, A = motor.al('sinav').api, [at, setAt] = useState(false), {kagit, tur, mod} = secim, set = o => setSecim({...secim, ...o});
  useEffect(() => { if (!a) A.sec(kagit); }, [kagit, a]);
  // Zarflar da tıklanır
  const sr = useRef(); sr.current = k => { ses.kagit(); set({kagit: k}); };
  useEffect(() => { if (a) return; const c = motor.tuval, m = e => { const k = e.target === c ? A.zarf(e.clientX, e.clientY) : 0; if (k !== A.D.uz && k) ses.tik(1.2 + k * .15); A.uzeri(k); c.style.cursor = k ? 'pointer' : ''; }, t = e => { const k = e.target === c ? A.zarf(e.clientX, e.clientY) : 0; if (k) sr.current(k); }; addEventListener('pointermove', m); addEventListener('click', t); return () => { removeEventListener('pointermove', m); removeEventListener('click', t); A.uzeri(0); c.style.cursor = ''; }; }, [a]);
  const kal = a && Math.max(0, Math.round((a.dk * 60 - a.gecen.yazma) / 60)), T = TUR[tur], pn = tur === 'B' ? 'yaklaşık 42' : T.puan, dk = tur === 'B' ? 'yaklaşık 47' : Math.round(T.puan * DKP);
  return <Evrak key="m"><div className="bant"><span><b>Sınav salonu</b></span><span>{IB.length} soru tipi, her seferinde yeni sayılar</span></div>
    <div className="ak">{a ? <div className="yrm"><h2>Yarım kalan kâğıt</h2><p>{kagitAd(a)}: {a.asama === 'puan' ? 'yazman bitti, puanlaman kaldı.' : a.asama === 'okuma' ? 'okuma süresindeydin.' : <>soru {a.aktif + 1}’deydin, <b>{kal} dakikan</b> duruyor.</>}</p><div className="dip" style={{marginTop: 6}}><Ana onClick={devam}>{a.asama === 'puan' ? 'Puanlamaya geç' : 'Masaya dön'}</Ana><button className="bag" onClick={() => { if (!at) return setAt(true); ses.kagit(); sinavYaz({acik: null}); A.sifirla(); setAt(false); }}>{at ? 'Evet, at' : 'Bu kâğıdı at'}</button>{at && <span className="kck soluk">Geri gelmez.</span>}</div></div>
      : <><h2>Hangi zarf?</h2><Secmeli ad="Kâğıt" v={kagit} degis={v => set({kagit: v})} l={[[1, 'Paper 1', 'hesap makinesi yok'], [2, 'Paper 2', 'hesap makinesi gerekli']]} />
        <h3 className="svb">Ne kadarı?</h3><Secmeli dar ad="Uzunluk" v={tur} degis={v => set({tur: v})} l={[['tam', 'Tam kâğıt', '80 puan, 90 dk'], ['A', 'A bölümü', '40 puan, 45 dk'], ['B', 'B bölümü', '3 uzun soru']]} />
        <h3 className="svb">Nasıl yazacaksın?</h3><Secmeli ad="Yazma biçimi" v={mod} degis={v => set({mod: v})} l={[['kagit', 'Kâğıt kalemle', 'en gerçeği: sorular burada, çözüm defterinde'], ['ekran', 'Burada', 'satır satır yazarsın, puanı ben okurum']]} />
        <p className="kck soluk" style={{marginTop: 14}}>{pn} puan, {dk} dakika. Önce beş dakika yalnız okursun. Sınav bitene kadar ipucu, denetim ve Türkçe yok; hepsi puanlama masasında açılır.</p></>}
      <div className="svl"><button onClick={dolap}><b>Soru dolabı</b><small>Tek soru seç, lambayla ve ipucuyla çalış</small></button><button onClick={kendi}><b>Kendi kâğıdın</b><small>Elindeki PDF’i salona getir</small></button><button onClick={dil}><b>Sınavın dili</b><small>Write down, Hence, Show that: ne istiyorlar?</small></button>{S.kayit.length > 0 && <button onClick={arsiv}><b>Eski kâğıtlar</b><small>{S.kayit.length} kâğıt, son sonuç {S.kayit[0].al}/{S.kayit[0].top}</small></button>}</div></div>
    {!a && <div className="dip"><Ana onClick={basla}>Mührü kır</Ana><span className="kck soluk">{mod === 'kagit' ? 'Defterini, kalemini ve saatini hazırla.' : 'Kâğıt kalem yanında dursun, yine de lazım olur.'}</span></div>}</Evrak>;
}

/* ================= Ekran ================= */
export function SinavEkran({kisim}) {
  const A = motor.al('sinav').api, [as, setAs] = useState(kisim || 'menu'), [sonuc, setSonuc] = useState(null), [alan, setAlan] = useState(null), [tek, setTek] = useState(null), z = useRef([]), sonra = (ms, f) => z.current.push(setTimeout(f, ms));
  const [secim, setSecim] = useState(() => { const s = depo.al().sinav.secim, y = depo.al().sinav.kayit[0]; return s ? {...s, kagit: y?.kagit === 1 ? 2 : y ? 1 : s.kagit} : {kagit: 1, tur: 'tam', mod: 'kagit'}; });
  useEffect(() => { A.sifirla(); A.kur({kagit: 2, dk: 90}); A.gunes(.12); A.saat(0, 1, false); A.tahta([['Sınav salonu', 120], ['Sessizlik lütfen', 74]], 1.8); sahneye('sinav', {murekkep: '#ffe2ad', nokta: ekran.al().rota.nokta || [.8, .4]}); A.bak('menu', .01); muzik.dur(); const e = motor.uyku; return () => { z.current.forEach(clearTimeout); motor.uyku = e; kaydir(false, .8); }; }, []);
  useEffect(() => { motor.uyku = as === 'kagit' ? 62 : 29; if (as === 'menu') { A.sifirla(); A.bak('menu', 1.9); kaydir(true, 1.2, 530); A.tahta([['Sınav salonu', 120], ['Sessizlik lütfen', 74]], 1.2); A.gunes(.12); A.saat(0, 1, false); }
    if (as === 'dolap') { A.bak('sancakU', 2.2); kaydir(true, 1.4, tek ? en() : 760); } if (as === 'dil') { A.bak('gozetmen', 2.4); kaydir(true, 1.4, 760); } if (as === 'kendi') { A.bak('yan', 2.4); kaydir(true, 1.4, 760); } if (as === 'arsiv') { A.bak('gozetmen', 2.2); kaydir(true, 1.2, 530); } }, [as]);
  useEffect(() => { if (!['menu', 'arsiv', 'sonuc', 'dil'].includes(as)) return; const g = e => { if (e.key !== 'Escape') return; if (as === 'menu') git('kure'); else setAs('menu'); }; addEventListener('keydown', g); return () => removeEventListener('keydown', g); }, [as]);
  const masaya = (sure = 1.8) => { const a = depo.al().sinav.acik; A.masada(); A.kur({kagit: a.kagit, dk: a.dk}); if (a.asama === 'puan') { puanla(sure); return; } A.saat(a.gecen.yazma, a.dk * 60, a.asama === 'yazma'); A.tahta(a.asama === 'yazma' ? [[kagitAd(a), 118], [`Kaldı ${Math.round((a.dk * 60 - a.gecen.yazma) / 60)} dakika`, 78]] : [[kagitAd(a), 118], ['Okuma süresi: beş dakika', 78]]); A.bak('sinav', sure); kaydir(true, sure * .8, en()); setAs('kagit'); };
  const basla = b => { const k = b ? kendiSinav(b) : yeniKagit(secim); if (!b) sinavYaz({secim}); A.kur({kagit: k.kagit, dk: k.dk}); kaydir(false, 1.2); setAs('film'); };
  const puanla = (sure = 2.2) => { A.kadran('not', 1.6); A.not(0, .01); A.bak('not', sure); kaydir(true, sure * .8, en()); A.tahta([['Puanlama', 118], ['M yöntem, A cevap, R gerekçe', 74]]); setAs('puan'); };
  const teslim = () => { ses.zil(); kaydir(false, 1.4); A.saat(1, 1, false); A.bak('topla', 2); sonra(1300, () => { A.topla(); ses.ucus(2.6); }); setAs('dur'); };
  const bitir = () => { const r = kagidiKapat(depo.al().sinav.acik); setSonuc({r, yeni: true}); kaydir(false, 1); setAs('hukum'); const N = notSonuc(r.al, r.top); A.bak('not', 1.6); A.not(0, .5); ses.gurle(1.2); sonra(900, () => A.not(N.yuzde, 2.2)); sonra(2900, () => { ses.damga(); sars(.7, .4); A.tahta([[`${r.al} / ${r.top}`, 150], [`${N.not} notu`, 92]], .9); }); sonra(5200, () => { A.bak('sancakU', 2.4); kaydir(true, 2, 760); setAs('sonuc'); }); };
  const k = depo.al().sinav.acik, FILM = k && [{f: a => a.bak('yurus', 4.4), s: `${kagitAd(k)}. ${k.dk} dakika, ${k.top} puan.`, sure: 4.2}, {f: a => { a.sec(k.kagit); a.bak('zarf', 2); }, s: k.kendi ? 'Bu zarfta senin getirdiğin kâğıt var. Salon, süre ve kurallar aynı.' : 'Zarfın mührü sağlam. Bu sayıları senden önce kimse görmedi.', sure: 4.4}, {f: a => { a.bak('zarf', .6); a.ac(k.kagit, {kir: () => { ses.damga(); sars(.35, .25); }, kagit: () => ses.kagit()}); }, s: 'You may open your paper.', sure: 3.8}];
  return <><AnimatePresence mode="wait">
    {['menu', 'arsiv', 'sonuc', 'dil'].includes(as) && <motion.div className="sahne3" key="k" exit={{opacity: 1}}><AnimatePresence mode="popLayout">
      {as === 'menu' && <Menu key="menu" secim={secim} setSecim={setSecim} basla={() => basla()} devam={() => { const a = depo.al().sinav.acik; if (a.asama !== 'puan') sinavYaz({acik: {...a, ara: a.ara + (a.asama === 'yazma' ? 1 : 0)}}); masaya(); }} dolap={() => setAs('dolap')} kendi={() => setAs('kendi')} dil={() => { ses.kagit(); setAs('dil'); }} arsiv={() => setAs('arsiv')} />}
      {as === 'dil' && <SinavDili key="dil" kapat={() => setAs('menu')} ac={id => { setTek(id); setAs('dolap'); }} />}
      {as === 'arsiv' && <Arsiv key="arsiv" K={depo.al().sinav.kayit} ac={r => { setSonuc({r}); A.kadran('not', 1); A.bak('sancakU', 2.2); kaydir(true, 1.6, 760); setAs('sonuc'); }} kapat={() => setAs('menu')} />}
      {as === 'sonuc' && sonuc && <Sonuc key="sonuc" {...sonuc} cik={() => setAs('menu')} dolap={i => { setAlan(i); A.sancak(null); setAs('dolap'); }} />}
    </AnimatePresence></motion.div>}
    {as === 'film' && <Film key="film" kare={FILM} bitti={() => masaya(1.6)} />}
    {as === 'kagit' && <motion.div key="kg" exit={{opacity: 1}}><Kagit bitti={teslim} birak={() => { ses.kagit(); setAs('menu'); }} /></motion.div>}
    {as === 'dur' && <Film key="dur" kare={[{f: () => {}, s: 'Stop writing. Put your pen down.', sure: 3.4}, {f: () => {}, s: 'Kâğıtlar toplandı. Şimdi masanın öbür tarafındasın: puanı sen vereceksin.', sure: 5}]} bitti={() => puanla(2.4)} />}
    {as === 'puan' && <motion.div key="pn" exit={{opacity: 1}}><Puanlama bitti={bitir} birak={() => setAs('menu')} /></motion.div>}
    {as === 'dolap' && <Dolap key="dolap" alan={alan} ilk={tek} kapat={() => { setAlan(null); setAs(tek ? 'dil' : 'menu'); setTek(null); }} />}
    {as === 'kendi' && <Kagidim key="kendi" kapat={() => setAs('menu')} basla={b => { if (!depo.al().sinav.acik) return basla(b); setAs('menu'); bildir('Önce yarım kalan kâğıdı bitir ya da at.'); }} />}
  </AnimatePresence>
    {['menu', 'arsiv', 'sonuc', 'dil'].includes(as) && <div className="vkc"><button className="bag2" onClick={() => as === 'menu' ? git('kure') : setAs('menu')}>{as === 'menu' ? 'Haritaya dön' : 'Salona dön'} <kbd>Esc</kbd></button></div>}</>;
}
void SEHIR; void OKUMA;
