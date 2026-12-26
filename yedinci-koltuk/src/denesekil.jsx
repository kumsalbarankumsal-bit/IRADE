// Yalnız geliştirme: sınav şekillerini yan yana dizer. sekil.html?on=3.&n=2  (on: soru kimliğinin başı, n: her üreteçten kaç örnek, d: kaç tohum atla)
import {createRoot} from 'react-dom/client';
import './stil.css';
import {Sekil} from './ui/sekil.jsx'; import {Metin} from './ui/tex.jsx';
import {SORULAR, soruUret} from './veri/sorular.js';
const q = new URLSearchParams(location.search), on = q.get('on') || '3.', n = +(q.get('n') || 1), atla = +(q.get('d') || 0), hep = q.has('hep'), L = [];
for (const S of SORULAR.filter(s => s.id.startsWith(on))) for (let i = 0; i < n; i++) { const t = (i + atla) * 7919 + 101, s = soruUret(S.id, t), P = [s.sekil, ...s.parca.map(p => p.sekil)].filter(Boolean); if (P.length || hep) L.push([S.id + '·' + (i + atla), s, P]); }
document.body.style.cssText = 'overflow:auto;height:auto;background:#fff'; document.documentElement.style.cssText = 'overflow:auto;height:auto';
const kok = document.createElement('div'); kok.style.cssText = `display:grid;grid-template-columns:repeat(${q.get('s') || 5},1fr);gap:10px;padding:10px;background:#fbf8ef;color:#2b1020;font:13px/1.45 'Instrument Sans Variable',sans-serif`; document.body.prepend(kok);
createRoot(kok).render(L.map(([ad, s, P], i) => <div key={i} style={{border: '1px solid #d9cfb8', padding: 8, minWidth: 0}}><b>{ad}</b> {hep || q.has('m') ? <div><Metin t={s.giris?.tr || ''} /><ol style={{margin: '4px 0 0 18px'}}>{s.parca.map((p, j) => <li key={j}><Metin t={p.tr} /> <i style={{opacity: .55}}><Metin t={'$' + p.cozum.at(-1).t + '$'} /></i></li>)}</ol></div> : null}{P.map((x, j) => <Sekil key={j} s={x} not="" />)}</div>));
document.fonts.ready.then(() => setTimeout(() => { window.hazir = true; }, 2600));
