import './stil.css';
import gsap from 'gsap';
import {createRoot} from 'react-dom/client';
import {useEffect, useLayoutEffect, useRef} from 'react';
import {AnimatePresence, motion, dokumaKur} from './ui/parca.jsx';
import {motorKur, ekran, git, motor, bildir} from './ui/yonetmen.js';
import {boyutKur, boyutAdim} from './boyut.js';
import {depoAc, depo, hemenKaydet} from './depo.js';
import {VakaEkran} from './ui/vaka.jsx';
import {KureEkran} from './ui/kure-ekran.jsx';
import {SeansEkran} from './ui/seans.jsx';
import {TelgrafEkran} from './ui/telgraf.jsx';
import {VarEkran} from './ui/var.jsx';
import {DisliEkran} from './ui/disli.jsx';
import {SoygunEkran} from './ui/soygun.jsx';
import {RadarEkran} from './ui/radar-ekran.jsx';
import {KitapcikEkran} from './ui/kitapcik.jsx';
import {PasaportEkran} from './ui/pasaport.jsx';
import {DosyaEkran} from './ui/dosya.jsx';
import {AcilisEkran} from './ui/acilis.jsx';
import {KapanisEkran} from './ui/kapanis.jsx';
import {AyarEkran, GunKipi} from './ui/ayar.jsx';
import {SinavEkran} from './ui/sinav.jsx';

const EKRAN = {vaka: VakaEkran, kure: KureEkran, seans: SeansEkran, telgraf: TelgrafEkran, var: VarEkran, disli: DisliEkran, soygun: SoygunEkran, radar: RadarEkran, kitapcik: KitapcikEkran, pasaport: PasaportEkran, dosya: DosyaEkran, acilis: AcilisEkran, kapanis: KapanisEkran, ayar: AyarEkran, sinav: SinavEkran};
// Ekran değişirken giden ekran kısa bir süre daha durur: o sırada basılan tuş ona gitmesin
let gidiyor = 0;
addEventListener('keydown', e => { if (performance.now() < gidiyor && !e.metaKey && !e.ctrlKey && (e.key === 'Escape' || !e.target.closest?.('math-field,input,textarea,[contenteditable]'))) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
function Uyg() { const r = ekran.kullan(x => x.rota), b = ekran.kullan(x => x.bildirim), X = EKRAN[r.ad], yk = r.ad + (r.kod || ''), n = useRef(['', 0]); if (n.current[0] !== yk) n.current = [yk, n.current[1] + 1];
  useLayoutEffect(() => { if (n.current[1] > 2) gidiyor = performance.now() + 1000; }, [yk]);
  return <><AnimatePresence mode="popLayout" onExitComplete={() => { gidiyor = 0; }}>{X && <X key={yk + '#' + n.current[1]} {...r} />}</AnimatePresence><AnimatePresence>{b && <motion.div key={b.z} className="bildir" role="status" initial={{y: -70, rotate: -3}} animate={{y: 0, rotate: 0}} exit={{y: -70}} transition={{type: 'spring', stiffness: 220, damping: 20}}>{b.t}</motion.div>}</AnimatePresence><GunKipi /></>; }
async function basla() {
  const q = new URLSearchParams(location.search); dokumaKur(); await depoAc(); boyutKur(depo); await Promise.race([Promise.all(['600 90px "Bodoni Moda Variable"', '700 90px "Instrument Sans Variable"', '500 40px Caveat', '400 40px "Courier Prime"'].map(f => document.fonts.load(f, 'ĞŞİığüöç19'))), new Promise(ok => setTimeout(ok, 1800))]); const m = motorKur(document.querySelector('#dunya'));
  if (q.has('deneme')) { gsap.ticker.lagSmoothing(0); window.gsap = gsap; m.sabit = true; m.olcek = +(q.get('o') || .4); m.boy(); window.m = m; window.git = git; window.depo = depo; window.ekran = ekran; window.kare = (dt = .016) => m.kareCiz(dt); }
  addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key === ',' && depo.al().kur) { e.preventDefault(); git('ayar'); } });
  window.koltuk?.menuden?.(r => { if (r?.boyut != null) { const n = boyutAdim(depo, r.boyut); hemenKaydet(); bildir(`Yazı boyutu %${Math.round(n * 100)}`); } else if (depo.al().kur) git(r); }); if (window.koltuk?.mac) document.documentElement.classList.add('mac');
  createRoot(document.querySelector('#kok')).render(<Uyg />); m.basla(); git(depo.al().kur ? 'kure' : (q.has('deneme') ? 'kure' : 'acilis')); window.hazir = true;
}
basla();
