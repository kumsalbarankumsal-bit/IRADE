// Tarih damgası: üç tambur (gün, ay, yıl). Sürüklenir, tekerlekle ya da ok tuşlarıyla döner.
import {useCallback, useEffect, useLayoutEffect, useRef} from 'react';
import {gsap} from './parca.jsx';
import {ses} from '../ses.js';

export const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const sar = (x, n) => ((x % n) + n) % n;

function Tambur({liste, i, sec, ad, w, dongu = true, boy = 25}) {
  const k = useRef(), s = useRef({p: i, h: i}).current, t = useRef(null), tk = useRef(0), n = liste.length, son = useRef(i); son.current = i;
  const ciz = useCallback(() => { const c = k.current?.children; if (!c) return; for (let j = 0; j < n; j++) { let x = j - s.p; if (dongu) { x = sar(x + n / 2, n) - n / 2; } const g = Math.abs(x) < 2.7; c[j].style.visibility = g ? 'visible' : 'hidden'; if (g) { c[j].style.transform = `rotateX(${(-x * 30).toFixed(2)}deg)`; c[j].style.opacity = Math.max(0, 1 - Math.abs(x) * .42).toFixed(3); } } }, [n, dongu]);
  const git = useCallback((h, sure = .5) => { s.h = h; gsap.to(s, {p: h, duration: sure, ease: 'back.out(1.7)', overwrite: true, onUpdate: ciz}); }, [ciz]);
  useLayoutEffect(ciz, [ciz]);
  useEffect(() => { let h = i; if (dongu) { const d = sar(i - s.h + n / 2, n) - n / 2; h = Math.round(s.h + d); } if (!t.current) git(h); }, [i, n]);
  const adimla = y => { let h = Math.round(s.h) + y; if (!dongu) h = Math.max(0, Math.min(n - 1, h)); const v = sar(h, n); if (v === son.current) return; ses.tik(.8 + v / n * .5); git(h); son.current = v; sec(v); };
  useEffect(() => { const e = k.current, g = q => { q.preventDefault(); tk.current += q.deltaY; if (Math.abs(tk.current) > 26) { adimla(Math.sign(tk.current)); tk.current = 0; } }; e.addEventListener('wheel', g, {passive: false}); return () => e.removeEventListener('wheel', g); });
  const cek = e => { if (!t.current) return; let p = t.current[1] - (e.clientY - t.current[0]) / boy; if (!dongu) p = Math.max(-.35, Math.min(n - .65, p)); if (Math.round(p) !== Math.round(s.p)) ses.tik(.8 + sar(p, n) / n * .5); s.p = p; t.current[2] = 1; ciz(); };
  const birak = e => { const q = t.current; if (!q) return; t.current = null; if (!q[2]) { const r = k.current.getBoundingClientRect(), y = (e.clientY - r.top) / r.height; return adimla(y < .36 ? -1 : y > .64 ? 1 : 0); } let h = Math.round(s.p); if (!dongu) h = Math.max(0, Math.min(n - 1, h)); git(h); const v = sar(h, n); if (v !== son.current) sec(v); };
  return <div ref={k} className="pe" style={{width: w}} tabIndex={0} role="spinbutton" aria-label={ad} aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={n} aria-valuetext={String(liste[i])} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); gsap.killTweensOf(s); s.h = Math.round(s.p); t.current = [e.clientY, s.p, 0]; }} onPointerMove={cek} onPointerUp={birak} onPointerCancel={birak} onKeyDown={e => { const y = {ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5}[e.key]; if (y) { e.preventDefault(); e.stopPropagation(); adimla(y); } }}>{liste.map(x => <i key={x}>{x}</i>)}</div>;
}
/** deger: 'YYYY-AA-GG' ya da boş. Boşken tamburlar soluk durur; ilk dönüşte tarih yazılır. */
export function TarihDamga({deger, degis, yillar = [2026, 2027], ilk = '2027-09-01'}) {
  const [y, a, g] = (deger || ilk).split('-').map(Number), n = new Date(y, a, 0).getDate(), koy = (Y, A, G) => degis(`${Y}-${String(A).padStart(2, '0')}-${String(Math.min(G, new Date(Y, A, 0).getDate())).padStart(2, '0')}`);
  const gun = Array.from({length: n}, (_, i) => i + 1);
  return <div className={'tmb ' + (deger ? '' : 'bos')}><Tambur key={n} ad="Gün" w={62} liste={gun} i={g - 1} sec={i => koy(y, a, i + 1)} /><Tambur ad="Ay" w={124} liste={AY} i={a - 1} sec={i => koy(y, i + 1, g)} /><Tambur ad="Yıl" w={84} liste={yillar} i={Math.max(0, yillar.indexOf(y))} dongu={false} sec={i => koy(yillar[i], a, g)} /></div>;
}
