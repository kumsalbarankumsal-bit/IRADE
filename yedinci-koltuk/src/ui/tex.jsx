// KaTeX: satır içi metin, tek ifade ve parça parça şekil değiştiren formül
import {useLayoutEffect, useRef, memo, Fragment} from 'react';
import katex from 'katex'; import gsap from 'gsap';
import {ayir, nokta} from '../veri/sorular.js';
import {Komutlu} from './komut.jsx';
const bel = new Map();
export function texHtml(t, d = false) { const k = (d ? 'D' : 'I') + t; if (bel.has(k)) return bel.get(k); let h; try { h = katex.renderToString(t, {displayMode: d, throwOnError: false, strict: 'ignore', output: 'html', trust: c => ['\\htmlClass', '\\htmlData'].includes(c.command)}); } catch { h = t; } if (bel.size > 5000) bel.clear(); bel.set(k, h); return h; }
export const Tex = memo(function Tex({t, d = false, en = false, className = ''}) { return <span className={'tx ' + className} dangerouslySetInnerHTML={{__html: texHtml(en ? nokta(t) : t, d)}} />; });
/** $…$ dışında kalan sayı: 0{,}3 → 0,3 (İngilizcede 0.3), 1\,500 → 1 500 */
export const duzYazi = (p, en) => p.includes('{') || p.includes('\\') ? p.replace(/\{,\}/g, en ? '.' : ',').replace(/\\,/g, '\u202f') : p;
/** $…$ içeren metin. Matematiğe yapışık ekler ("$d$’yi", "m s$^{-1}$", "($x$") satır sonunda ayrılmaz. */
export const Metin = memo(function Metin({t, en = false, className = '', komut = false}) { const p = ayir(t).map((x, i) => i % 2 ? x : duzYazi(x, en)), o = [];
  let on = ''; for (let i = 0; i < p.length; i++) {
    if (i % 2 === 0) { const m = p[i + 1]; on = m && m.length < 26 ? p[i].match(m[0] === '^' ? /(?:\S{1,2}[ \u202f\u00a0])?\S{1,8}$/ : /\S{1,8}$/)?.[0] || '' : ''; const y = on ? p[i].slice(0, -on.length) : p[i]; o.push(<Fragment key={i}>{komut && y ? <Komutlu t={y} /> : y}</Fragment>); continue; }
    const son = p[i].length < 26 ? (p[i + 1] || '').match(/^\S{1,6}/)?.[0] || '' : ''; if (son) p[i + 1] = p[i + 1].slice(son.length); o.push(on || son ? <span key={i} className="nb">{on}<Tex t={p[i]} en={en} />{son}</span> : <Tex key={i} t={p[i]} en={en} />); }
  return <span className={className}>{o}</span>; });
/** Yaprak parçalar: metni ve yeri belli her glif öbeği */
function yaprak(kok) { const R = kok.getBoundingClientRect(), o = []; const g = e => { for (const c of e.childNodes) { if (c.nodeType === 3) { const m = c.data.replace(/[\s\u200b]/g, ''); if (!m) continue; const r = document.createRange(); r.selectNodeContents(c); const b = r.getBoundingClientRect(); if (b.width < .5) continue; const cs = getComputedStyle(e); o.push({m, x: b.left - R.left, y: b.top - R.top, w: b.width, h: b.height, f: cs.fontFamily, s: parseFloat(cs.fontSize), st: cs.fontStyle, wt: cs.fontWeight, c: cs.color}); } else if (c.nodeType === 1) { if (c.classList.contains('frac-line') || c.tagName === 'svg') { const b = c.getBoundingClientRect(); if (b.width > 1) o.push({cizgi: true, m: '―', x: b.left - R.left, y: b.top - R.top, w: b.width, h: Math.max(1, b.height), svg: c.tagName === 'svg', c: getComputedStyle(c).color}); if (c.tagName === 'svg') continue; } g(c); } } }; const h = kok.querySelector('.katex-html'); h && g(h); return o; }
function esle(a, b) { const n = a.length, m = b.length, L = Array.from({length: n + 1}, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i].m === b[j].m ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]); const c = []; let i = 0, j = 0; while (i < n && j < m) { if (a[i].m === b[j].m) c.push([i++, j++]); else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; } const A = new Set(c.map(x => x[0])), B = new Set(c.map(x => x[1])); for (let q = 0; q < n; q++) if (!A.has(q) && !a[q].cizgi) { const w = b.findIndex((y, k) => !B.has(k) && y.m === a[q].m); if (w >= 0) { c.push([q, w]); A.add(q); B.add(w); } } return {c, A, B}; }
/** Formül değişince ortak parçalar yerlerine kayar, gidenler dağılır, yeniler basılır */
export function Morf({t, sure = .8, d = false, en = false, className = ''}) {
  const kok = useRef(), ic = useRef(), once = useRef(null), son = useRef(null);
  useLayoutEffect(() => { const K = kok.current, I = ic.current; if (!K) return; const eski = once.current; I.innerHTML = texHtml(en ? nokta(t) : t, d); son.current?.kill(); K.querySelectorAll('.hy').forEach(x => x.remove()); I.style.opacity = 1; const yeni = yaprak(K); once.current = yeni; if (!eski || !yeni.length) return;
    const {c, A, B} = esle(eski, yeni), hy = document.createElement('div'); hy.className = 'hy'; K.appendChild(hy); I.style.opacity = 0; const tl = gsap.timeline({onComplete: () => { hy.remove(); I.style.opacity = 1; }}); son.current = tl;
    const kur = p => { const e = document.createElement('i'); if (p.cizgi) { e.style.cssText = p.svg ? `width:${p.w}px;height:${p.h}px;` : `width:${p.w}px;height:${Math.max(1.2, p.h)}px;background:${p.c};`; } else { e.textContent = p.m; e.style.cssText = `font:${p.st} ${p.wt} ${p.s}px ${p.f};color:${p.c};line-height:${p.h}px;`; } hy.appendChild(e); return e; };
    for (const [i, j] of c) { const a = eski[i], b = yeni[j], e = kur(b); const ox = a.cizgi ? a.w / b.w : a.s / b.s; tl.fromTo(e, {x: a.x, y: a.y, scaleX: ox, scaleY: a.cizgi ? 1 : ox}, {x: b.x, y: b.y, scaleX: 1, scaleY: 1, duration: sure, ease: 'power3.inOut'}, 0); }
    eski.forEach((a, i) => { if (A.has(i)) return; const e = kur(a); gsap.set(e, {x: a.x, y: a.y}); tl.to(e, {opacity: 0, y: a.y - 9, scale: .7, filter: 'blur(3px)', duration: sure * .42, ease: 'power2.in'}, Math.random() * .08); });
    yeni.forEach((b, j) => { if (B.has(j)) return; const e = kur(b); tl.fromTo(e, {x: b.x, y: b.y + 10, opacity: 0, scale: b.cizgi ? 1 : 1.25, scaleX: b.cizgi ? 0 : 1.25}, {y: b.y, opacity: 1, scale: 1, scaleX: 1, duration: sure * .5, ease: 'back.out(1.6)'}, sure * .52 + Math.random() * .1); });
  }, [t, en, d, sure]);
  useLayoutEffect(() => () => son.current?.kill(), []);
  return <span ref={kok} className={'tx morf ' + className}><span ref={ic} /></span>;
}
