// LaTeX (MathLive) → ağaç → sayı / LaTeX. Lise matematiğinin yazım biçimini olduğu gibi okur.
let _id = 0; const D = (t, o) => ({t, id: ++_id, ...o});
export const sayi = v => v < 0 ? D('top', {c: [{i: -1, d: D('n', {v: -v, h: String(-v)})}]}) : D('n', {v, h: String(v)});
export class OkuHatasi extends Error {}
const YOK = new Set(['left', 'right', 'mleft', 'mright', 'displaystyle', 'textstyle', 'limits', 'nolimits', 'big', 'Big', 'bigl', 'bigr', 'Bigl', 'Bigr', 'mathrm', 'mathit', 'mathbf', 'operatorname', 'mathop', 'rm']);
const BAG = {'=': '=', '<': '<', '>': '>', '≤': '≤', '≥': '≥', '≈': '≈', '≠': '≠', '⇒': '⇒', '∈': '∈'}, FN = new Set(['sin', 'cos', 'tan', 'arcsin', 'arccos', 'arctan']);
const YUNAN = {pi: 'π', theta: 'θ', vartheta: 'θ', alpha: 'α', beta: 'β', lambda: 'λ', mu: 'μ', sigma: 'σ', Delta: 'Δ', infty: '∞', varepsilon: 'ε', phi: 'φ', varphi: 'φ', omega: 'ω'};
const KOMUT = {cdot: '·', times: '×', div: '÷', le: '≤', leq: '≤', leqslant: '≤', ge: '≥', geq: '≥', geqslant: '≥', approx: '≈', thickapprox: '≈', simeq: '≈', ne: '≠', neq: '≠', lt: '<', gt: '>', Rightarrow: '⇒', implies: '⇒', to: '⇒', rightarrow: '⇒', lbrace: '{', rbrace: '}', lbrack: '[', rbrack: ']', lvert: '|', rvert: '|', vert: '|', mid: '|', exponentialE: 'e', '%': '%', '{': '(', '}': ')', ast: '·', colon: '÷', quad: ' ', qquad: ' ', ',': ' ', ';': ' ', ':': ' ', '!': ' ', ' ': ' ', degree: '°', circ: '°', prime: "'", pm: '±', mp: '∓', cap: '∩', cup: '∪', lor: '∨', vee: '∨', in: '∈', sim: '∼'};
const BIRIM = /^\s*(olduğundan|ise|ve|yani|so|and|to|dp|sf|mm|cm|m|km|m\/s|ms|s|sn|dk|saat|h|rad|radyan|birim|units?|kg|g|TL|USD|kişi|derece)?\s*$/i;
/** \frac13 → \frac{1}{3}: yanındaki virgül ya da rakam kesre karışmasın */
function kesirAc(s) {
  let o = '', i = 0; const kap = j => { let d = 0; for (; j < s.length; j++) { if (s[j] === '\\') { j++; continue; } if (s[j] === '{') d++; else if (s[j] === '}' && --d === 0) return j + 1; } return -1; };
  const ekle = new Map(); for (const m of s.matchAll(/\\[dtc]?frac(?![a-zA-Z])/g)) { let j = m.index + m[0].length; for (let k = 0; k < 2; k++) { while (s[j] === ' ') j++; if (s[j] === '{') { j = kap(j); if (j < 0) break; } else if (/\d/.test(s[j] || '')) { ekle.set(j, 1); j++; } else break; } }
  if (!ekle.size) return s; for (; i < s.length; i++) o += ekle.has(i) ? `{${s[i]}}` : s[i]; return o;
}
/** Yazılış farklarını tek biçime indir: f^{\prime}, \frac{dy}{dx}, \bar{x}, \mathbb{R}, \sum fx */
function duzle(s) {
  return kesirAc(String(s)).replace(/[−–—]/g, '-').replace(/\\placeholder(\[[^\]]*\])?\{[^{}]*\}/g, '□').replace(/\\(?:operatorname|mathrm)\*?\{\s*(?:or|veya)\s*\}/g, '\\lor ').replace(/\\(?:text|textrm|mbox)\{([^{}]*)\}/g, (m, a) => /^\s*(or|veya|ya da)\s*$/i.test(a) ? '\\lor ' : BIRIM.test(a) ? ' ' : a)
    .replace(/\\differentialD|\\mathrm\{d\}|\\dd(?![a-zA-Z])/g, 'd').replace(/\^\s*(?:\{((?:\\prime|'|\\doubleprime|\s)+)\}|((?:\\prime|\\doubleprime)))/g, (m, a, b) => "'".repeat(((a || b).match(/\\prime|'/g) || []).length + 2 * ((a || b).match(/\\doubleprime/g) || []).length)).replace(/\\prime(?![a-zA-Z])/g, "'").replace(/′/g, "'").replace(/″/g, "''")
    .replace(/\\[dt]?frac\{\s*d\s*(?:\^\s*\{?\s*2\s*\}?)\s*([A-Za-z])\s*\}\{\s*d\s*([a-z])\s*\^\s*\{?\s*2\s*\}?\s*\}/g, '\\ozel{d²$1/d$2²}').replace(/\\[dt]?frac\{\s*d\s*([A-Za-z])\s*\}\{\s*d\s*([a-z])\s*\}/g, '\\ozel{d$1/d$2}').replace(/\\[dt]?frac\{\s*d\s*\}\{\s*d\s*([a-z])\s*\}/g, '\\turevle{$1}')
    .replace(/\\(?:bar|overline)\{?\s*([a-zA-Z])\s*\}?/g, '\\ozel{$1̄}').replace(/\\(?:hat|widehat)\{\s*([a-zA-Z])\s*\}/g, '$1').replace(/\\mathbb\{?\s*R\s*\}?|\\Reals?(?![a-zA-Z])|\\R(?![a-zA-Z])/g, 'ℝ').replace(/\\(?:sum|Sigma)(?:_\{[^{}]*\})?(?:\^\{[^{}]*\})?\s*(fx|xy|[a-z])(?![a-z])\s*(\^\s*\{?2\}?)?/g, (m, a, k) => `\\ozel{Σ${a}${k ? '²' : ''}}`)
    .replace(/\\(?:mathrm|operatorname|mathit|mathbf|mathsf)\{\s*([A-Za-z]+)\s*\}/g, (m, a) => FN.has(a) ? '\\' + a + ' ' : ' ' + a).replace(/\{,\}/g, ',').replace(/\\([,;:! ])/g, ' ').replace(/(?<![A-Za-z\\])IQR(?![A-Za-z])/g, '\\ozel{IQR}').replace(/(?<![A-Za-z\\])Var\s*(?:\\left)?\(\s*([A-Z])\s*(?:\\right)?\)/g, '\\ozel{Var($1)}');
}
function parcala(s) {
  s = duzle(s);
  const o = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c) || c === '&' || c === '~') { i++; continue; }
    const sm = /^(\d+(?:[ ](?=\d{3}(?!\d))\d{3})*(?:[.,]\d+)?|[.,]\d+)/.exec(s.slice(i)); if (sm && !(/^[.,]/.test(sm[0]) && ['n', 's', ')', ']', '}', '°', '!', '%', '|'].includes(o.at(-1)?.k))) { o.push({k: 'n', h: sm[0].replace(/ /g, '').replace(',', '.')}); i += sm[0].length; continue; }
    if (c === '\\') { const oz = /^\\(ozel|turevle)\{([^{}]*)\}/.exec(s.slice(i)); if (oz) { i += oz[0].length; o.push(oz[1] === 'ozel' ? {k: 's', a: oz[2], oz: 1} : {k: 'turevle', a: oz[2]}); continue; }
      const m = /^\\([a-zA-Z]+|.)/.exec(s.slice(i)); if (!m) throw new OkuHatasi('Satır bitmemiş görünüyor.'); i += m[0].length; const a = m[1]; if (YOK.has(a)) { if (a === 'left' || a === 'right' || a === 'mleft' || a === 'mright') { if (s[i] === '.') i++; } continue; } if (a in YUNAN) o.push({k: 's', a: YUNAN[a]}); else if (a in KOMUT) { if (KOMUT[a] === ' ') continue; if (KOMUT[a] === 'e') o.push({k: 's', a: 'e'}); else o.push({k: KOMUT[a]}); } else if (['frac', 'dfrac', 'tfrac', 'cfrac'].includes(a)) o.push({k: 'frac'}); else if (['sqrt', 'log', 'ln', 'lg', 'binom', 'dbinom', 'exp', 'sum', 'int'].includes(a) || FN.has(a)) o.push({k: a === 'dbinom' ? 'binom' : a === 'lg' ? 'log' : a}); else throw new OkuHatasi(`“\\${a}” işaretini tanımıyorum.`); continue; }
    if (c === '*') { o.push({k: '·'}); i++; continue; }
    if (c === '□') throw new OkuHatasi('Boş kalan bir kutu var, onu doldur.');
    const sz = /^(sqrt|arcsin|arccos|arctan|log|ln|sin|cos|tan|exp)(?![a-z])/.exec(s.slice(i)); if (sz) { o.push({k: sz[1]}); i += sz[0].length; continue; }
    if (/[a-zA-Zçğıöşüİα-ωΑ-Ω∞ℝ]/.test(c)) { o.push({k: 's', a: c}); i++; continue; }
    if ('+-/^_(){}[]|=<>≤≥≈≠!%·×÷⇒:°\'±∓∩∪∨∈∼'.includes(c)) { o.push({k: c === ':' ? '÷' : c}); i++; continue; }
    if (c === '.' || c === ',' || c === ';') { if (i >= s.length - 1 || !s.slice(i + 1).trim()) { i++; continue; } if (c !== '.') { o.push({k: ';'}); i++; continue; } }
    throw new OkuHatasi(`“${c}” işaretini okuyamadım.`);
  }
  return o;
}
/** Olay adı tek biçime: P(B∩A) → P(A∩B) */
export const olayAdi = s => s.split('|').map(y => { for (const o of ['∩', '∪']) { const p = y.split(o); if (p.length > 1 && !/[()]/.test(y)) return p.sort().join(o); } return y; }).join('|');
const OLAY = new Set(['P', 'E', 'n']);
/** s: LaTeX. e: ortam (varsa). İçindeki işlevler f(x) gibi okunur, "P(" ile başlayan adlar olay sayılır */
export function oku(s, e = null) {
  const T = parcala(s); let p = 0, mutlak = 0, uc = T.length; const F = e && typeof e === 'object' ? new Set(Object.keys(e).filter(k => typeof e[k] === 'function' && !k.includes('('))) : new Set(), OL = e && typeof e === 'object' ? new Set(Object.keys(e).filter(k => k.includes('(')).map(k => k.split('(')[0])) : new Set();
  const bak = (n = 0) => p + n < uc ? T[p + n] : undefined, ye = k => { if (!bak() || bak().k !== k) throw new OkuHatasi(k === '}' || k === ')' ? 'Bir parantez açık kalmış.' : `Burada “${k}” bekliyordum.`); return T[p++]; };
  if (!T.length) throw new OkuHatasi('Satır boş.');
  const bas = x => x && (x.k === 'n' || x.k === 's' || x.k === '(' || x.k === '[' || x.k === '{' || (x.k === '|' && !mutlak) || ['frac', 'sqrt', 'log', 'ln', 'binom', 'exp', 'int', 'turevle'].includes(x.k) || FN.has(x.k));
  const IS = {'+': 1, '-': 1, '±': 1, '∓': 1}, isle = i => { const k = T[p++].k; return k === '-' ? (typeof i === 'number' ? -i : i === '±' ? '∓' : '±') : k === '±' ? (i === -1 ? '∓' : '±') : k === '∓' ? (i === -1 ? '±' : '∓') : i; };
  function zincir() { const c = [toplam()], o = []; if (bak() && bak().k === '⇒') { p++; return zincir(); } while (bak() && bak().k in BAG) { const k = T[p++].k; if (k === '⇒') return zincir(); o.push(k); c.push(toplam()); } return o.length ? D('bag', {c, o}) : c[0]; }
  function satir() { const L = [zincir()]; while (bak() && (bak().k === ';' || bak().k === '∨')) { p++; const x = zincir(), b = L[0]; L.push(x.t !== 'bag' && b.t === 'bag' ? D('bag', {c: [kopya(b.c[0]), x], o: [b.o[0]]}) : x); } if (p < uc) throw new OkuHatasi(T[p].k === ')' || T[p].k === ']' || T[p].k === '}' ? 'Fazladan bir parantez var.' : 'Bu satırı sonuna kadar okuyamadım.'); return L.length > 1 ? D('lis', {c: L}) : L[0]; }
  function toplam() { const c = []; let i = 1; while (bak() && bak().k in IS) i = isle(i); c.push({i, d: carpim()}); while (bak() && bak().k in IS) { i = 1; while (bak() && bak().k in IS) i = isle(i); c.push({i, d: carpim()}); } return c.length === 1 && c[0].i === 1 ? c[0].d : D('top', {c}); }
  function carpim() { const c = [{o: '', d: us()}]; for (;;) { const x = bak(); if (!x) break; if (['·', '×', '÷', '/'].includes(x.k)) { p++; let i = 1; while (bak() && (bak().k === '-' || bak().k === '+')) if (T[p++].k === '-') i = -i; let d = us(); if (i < 0) d = D('top', {c: [{i: -1, d}]}); c.push({o: x.k === '/' ? '÷' : x.k, d}); } else if (bas(x)) { if (x.k === 'n' && T[p - 1].k === 'n') throw new OkuHatasi('İki sayının arasında işlem eksik.'); c.push({o: '', d: us()}); } else break; } return c.length === 1 ? c[0].d : D('car', {c}); }
  function us() { let a = atom(); for (;;) { const x = bak(); if (x && x.k === '^') { p++; const b = grup(); if (b.t === 's' && b.ad === '°') { a = D('der', {a}); continue; } a = D('us', {a, b}); } else if (x && x.k === '!') { p++; a = D('fak', {a}); } else if (x && x.k === '%') { p++; a = D('yuz', {a}); } else if (x && x.k === '°') { p++; a = D('der', {a}); } else break; } return a; }
  function grup() { const x = bak(); if (!x) throw new OkuHatasi('Üs ya da kutu boş kalmış.'); if (x.k === '°') { p++; return D('s', {ad: '°'}); } if (x.k === '{') { p++; if (bak()?.k === '°' && bak(1)?.k === '}') { p += 2; return D('s', {ad: '°'}); } const m = mutlak; mutlak = 0; const a = toplam(); mutlak = m; ye('}'); return a; } if (x.k === '-') { p++; return D('top', {c: [{i: -1, d: grup()}]}); } if (x.k === 'n' && x.h.length > 1 && !/[.,]/.test(x.h)) { const h = x.h; T[p] = {k: 'n', h: h.slice(1)}; return D('n', {v: +h[0], h: h[0]}); } return atom(); }
  /** Ham metin: P( … ) içindeki olay */
  function olay(ad) { let d = 0, y = ''; ye('('); for (;;) { const x = bak(); if (!x) throw new OkuHatasi('Bir parantez açık kalmış.'); p++; if (x.k === '(') d++; if (x.k === ')' && !d--) break; y += x.k === 'n' ? x.h : x.k === 's' ? x.a : x.k === '{' || x.k === '}' ? '' : x.k; } return D('s', {ad: `${ad}(${olayAdi(y)})`}); }
  function ad() { const t0 = T[p++]; let a = t0.a; if (bak() && bak().k === '_') { p++; let alt = ''; if (bak()?.k === '{') { p++; let d = 1; while (p < T.length) { const x = T[p++]; if (x.k === '{') d++; if (x.k === '}' && !--d) break; alt += x.k === 'n' ? x.h : x.k === 's' ? x.a : x.k; } } else if (bak()) { const x = T[p++]; alt = x.k === 'n' ? x.h : x.a || x.k; if (x.k === 'n' && alt.length > 1) { T.splice(p, 0, {k: 'n', h: alt.slice(1)}); uc++; alt = alt[0]; } } a += '_' + alt; } while (bak() && bak().k === "'") { p++; a += "'"; }
    if (OL.has(a) && OLAY.has(a) && bak()?.k === '(') return olay(a);
    if (F.has(a) || F.has(a + '⁻¹')) { if (bak()?.k === '^') { const ucl = bak(1)?.k === '{' && bak(2)?.k === '-' && bak(3)?.h === '1' && bak(4)?.k === '}' ? 5 : bak(1)?.k === '-' && bak(2)?.h === '1' ? 3 : 0; if (ucl && (bak(ucl)?.k === '(' || !bak(ucl) || bak(ucl).k in BAG)) { p += ucl; a += '⁻¹'; } } if (bak()?.k === '(') { p++; const m = mutlak; mutlak = 0; const g = toplam(); mutlak = m; ye(')'); return D('cag', {ad: a, a: g}); } if (e && (e._x || 'x') in e && F.has(a)) return D('cag', {ad: a, a: D('s', {ad: e._x || 'x'}), yalin: true}); }
    return D('s', {ad: a}); }
  const argu = () => { if (bak() && ['(', '[', '{', '|'].includes(bak().k)) { const q = atomPar(); return bak()?.k === '°' ? (p++, D('der', {a: q})) : q; } let i = 1; if (bak()?.k === '-') { p++; i = -1; } const c = [{o: '', d: us()}]; while (bas(bak()) && !['(', '[', 'log', 'ln', 'sqrt', 'int'].includes(bak().k) && !FN.has(bak().k)) c.push({o: '', d: us()}); const d = c.length === 1 ? c[0].d : D('car', {c}); return i < 0 ? D('top', {c: [{i: -1, d}]}) : d; };
  const atomPar = () => { const x = atom(); return x.t === 'par' ? x.a : x; };
  /** ∫ … dx: gövdenin sonunu "d" + harf belirler */
  function integral() { p++; let a = null, b = null; for (let k = 0; k < 2; k++) { if (bak()?.k === '_') { p++; a = grup(); } else if (bak()?.k === '^') { p++; b = grup(); } } let q = p, d = 0; for (; q < uc; q++) { const x = T[q]; if ('([{'.includes(x.k)) d++; else if (')]}'.includes(x.k)) { if (!d) { q = uc; break; } d--; } else if (!d && x.k === 's' && x.a === 'd' && T[q + 1]?.k === 's' && q + 1 < uc) break; } if (q >= uc) throw new OkuHatasi('İntegralin sonunda dx eksik: hangi değişkene göre?'); const s0 = uc; uc = q; const g = p === q ? D('n', {v: 1, h: '1'}) : toplam(); if (p !== q) throw new OkuHatasi('İntegralin içini okuyamadım.'); uc = s0; const x = T[q + 1].a; p = q + 2; if (!a !== !b) throw new OkuHatasi('İntegralin iki sınırı da olmalı.'); return a ? D('int', {a, b, g, x}) : D('bint', {g, x}); }
  function atom() {
    const x = bak(); if (!x) throw new OkuHatasi('Satır yarım kalmış.');
    if (x.k === 'n') { p++; return D('n', {v: Number(x.h), h: x.h}); }
    if (x.k === 's') return ad();
    if (x.k === '(' && bak(1)?.k === 's' && F.has(bak(1).a) && bak(2)?.k === '°' && bak(3)?.k === 's' && F.has(bak(3).a) && bak(4)?.k === ')') { const f = bak(1).a, g = bak(3).a; p += 5; let d = null; if (bak()?.k === '(') { p++; d = toplam(); ye(')'); } else d = D('s', {ad: e._x || 'x'}); return D('cag', {ad: f + '∘' + g, a: d}); }
    if (x.k === '(' || x.k === '[' || x.k === '{') { p++; const m = mutlak; mutlak = 0; const a = toplam(), c = [a]; while (bak()?.k === ';' && x.k === '(') { p++; c.push(toplam()); } mutlak = m; if (!bak() || !')]}'.includes(bak().k)) throw new OkuHatasi('Bir parantez açık kalmış.'); p++; if (c.length > 1) return D('dem', {c});
      if (x.k === '[' && (bak()?.k === '_' || bak()?.k === '^')) { const y = p; let s1 = null, s2 = null; for (let k = 0; k < 2; k++) { if (bak()?.k === '_') { p++; s1 = grup(); } else if (bak()?.k === '^') { p++; s2 = grup(); } } if (s1 && s2) return D('snr', {g: a, a: s1, b: s2}); p = y; }
      return x.k === '{' ? a : D('par', {a}); }
    if (x.k === '|') { p++; mutlak++; const a = toplam(); mutlak--; ye('|'); return D('mut', {a}); }
    if (x.k === 'frac') { p++; const a = grup(), b = grup(); return D('kes', {a, b}); }
    if (x.k === 'binom') { p++; const a = grup(), b = grup(); return D('bin', {a, b}); }
    if (x.k === 'sqrt') { p++; let n = null; if (bak()?.k === '[') { p++; n = toplam(); ye(']'); } return D('kok', {a: bak()?.k === '(' ? atomPar() : grup(), n}); }
    if (x.k === 'log') { p++; let b = null; if (bak()?.k === '_') { p++; b = grup(); } let u = null; if (bak()?.k === '^') { p++; u = grup(); } const l = D('log', {b, a: argu()}); return u ? D('us', {a: l, b: u}) : l; }
    if (x.k === 'ln') { p++; return D('ln', {a: argu()}); } if (x.k === 'exp') { p++; return D('us', {a: D('s', {ad: 'e'}), b: argu()}); }
    if (x.k === 'int') return integral();
    if (x.k === 'turevle') { p++; return D('tur', {x: x.a, a: argu()}); }
    if (FN.has(x.k)) { p++; let u = null, k = x.k; if (bak()?.k === '^') { p++; u = grup(); if (u.t === 'top' && u.c.length === 1 && u.c[0].i === -1 && u.c[0].d.v === 1 && !k.startsWith('arc')) { u = null; k = 'arc' + k; } } const f = D('fn', {ad: k, a: argu()}); return u ? D('us', {a: f, b: u}) : f; }
    throw new OkuHatasi(x.k === ')' || x.k === ']' || x.k === '}' ? 'Parantezin içi boş ya da fazladan bir parantez var.' : `“${x.k}” işaretinden önce bir sayı ya da harf eksik.`);
  }
  return satir();
}

const DAL = ['g', 'a', 'b', 'n'], DIZI = new Set(['bag', 'lis', 'dem']);
export const yavru = a => a.t === 'top' || a.t === 'car' ? a.c.map(x => x.d) : DIZI.has(a.t) ? a.c : DAL.map(k => a[k]).filter(Boolean);
export function gez(a, f, ust = null) { f(a, ust); for (const x of yavru(a)) gez(x, f, a); }
/** Ağacın kopyasında yavruları değiştir */
export const donustur = (x, y) => { if (x.t === 'top' || x.t === 'car') x.c = x.c.map(q => ({...q, d: y(q.d)})); else if (DIZI.has(x.t)) x.c = x.c.map(y); else for (const p of DAL) if (x[p] && typeof x[p] === 'object') x[p] = y(x[p]); return x; };
export function semboller(a) { const s = new Set(), ic = new Set(); gez(a, x => { if (x.t === 'int' || x.t === 'bint' || x.t === 'tur') ic.add(x.x); if (x.t === 'snr') ic.add(degisken(x.g, {})); if (x.t === 's' && !['π', 'e', '∞', 'ℝ'].includes(x.ad)) s.add(x.ad); if (x.t === 'cag') s.add(x.ad); }); for (const x of ic) s.delete(x); return s; }
/** Bu ad ortamda karşılığı olan bir ad mı? */
export const bilir = (e, ad) => ad in e || (ad.includes('(') && e['P()']?.(ad) != null) || (ad.includes('∘') && ad.split('∘').every(f => typeof e[f] === 'function'));
export const kopya = a => { if (!a || typeof a !== 'object') return a; if (Array.isArray(a)) return a.map(kopya); const o = {}; for (const k in a) o[k] = kopya(a[k]); return o; };
const fak = n => { if (n < 0 || Math.abs(n - Math.round(n)) > 1e-9 || n > 170) return NaN; let r = 1; for (let i = 2; i <= Math.round(n); i++) r *= i; return r; };
export const komb = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; k = Math.min(k, n - k); for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
/** Üst sayı eksi ya da kesirliyse genel tanım: n(n − 1)…(n − k + 1) bölü k! (denklemin elenecek kökü böyle sınanır) */
const kombG = (n, k) => { if (Number.isInteger(n) && n >= 0) return komb(n, k); if (!Number.isInteger(k) || k < 0 || k > 80) return NaN; let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
/* Uyarlanan Gauss–Kronrod: köşeli eğrilerde (|v|) de tutar */
const GK = [[.991455371120813, .022935322010529, 0], [.949107912342759, .063092092629979, .129484966168870], [.864864423359769, .104790010322250, 0], [.741531185599394, .140653259715525, .279705391489277], [.586087235467691, .169004726639267, 0], [.405845151377397, .190350578064785, .381830050505119], [.207784955007898, .204432940075298, 0], [0, .209482141084728, .417959183673469]];
export function integre(f, a, b, d = 0) { const m = (a + b) / 2, h = (b - a) / 2; let k = 0, g = 0; for (const [x, wk, wg] of GK) { const v = x ? f(m - h * x) + f(m + h * x) : f(m); k += wk * v; g += wg * v; } k *= h; g *= h; if (Number.isNaN(k)) return NaN; if (Math.abs(k - g) < 1e-12 * Math.max(1, Math.abs(k)) || d > 26) return k; return integre(f, a, m, d + 1) + integre(f, m, b, d + 1); }
/** Sayısal türev (beş nokta): 12 basamak dolayında doğru */
export const turevle = (f, x, h = 1e-3) => (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h);
const degisken = (g, e) => { const s = semboller(g); return ['x', 't', 'u', 'r', 'θ'].find(k => s.has(k)) || e._x || 'x'; };
const isr = (i, e) => typeof i === 'number' ? i : (i === '±' ? 1 : -1) * (e['±'] || 1);
export function deger(a, e = {}) {
  switch (a.t) {
    case 'n': return a.v;
    case 's': return a.ad in e ? (typeof e[a.ad] === 'function' ? NaN : e[a.ad]) : a.ad === 'π' ? Math.PI : a.ad === 'e' ? Math.E : a.ad === '∞' ? Infinity : a.ad.includes('(') && e['P()'] ? e['P()'](a.ad) ?? NaN : NaN;
    case 'par': return deger(a.a, e);
    case 'der': return e['°'] ? deger(a.a, e) : deger(a.a, e) * Math.PI / 180;
    case 'yuz': return deger(a.a, e) / 100;
    case 'top': return a.c.reduce((s, x) => s + isr(x.i, e) * deger(x.d, e), 0);
    case 'car': { let v = 1; for (const x of a.c) { const d = deger(x.d, e); v = x.o === '÷' ? v / d : v * d; } return v; }
    case 'kes': return deger(a.a, e) / deger(a.b, e);
    case 'us': { const b = deger(a.a, e), u = deger(a.b, e); if (b < 0 && Math.abs(u - Math.round(u)) > 1e-9) { const q = 1 / u; if (Math.abs(q - Math.round(q)) < 1e-9 && Math.round(q) % 2) return -Math.pow(-b, u); return NaN; } return Math.pow(b, u); }
    case 'kok': { const x = deger(a.a, e), n = a.n ? deger(a.n, e) : 2; return x < 0 ? (n % 2 ? -Math.pow(-x, 1 / n) : x > -1e-12 ? 0 : NaN) : Math.pow(x, 1 / n); }
    case 'log': { const b = a.b ? deger(a.b, e) : 10, x = deger(a.a, e); return x <= 0 ? NaN : b === 10 ? Math.log10(x) : Math.log(x) / Math.log(b); }
    case 'ln': { const x = deger(a.a, e); return x <= 0 ? NaN : Math.log(x); }
    case 'mut': return Math.abs(deger(a.a, e));
    case 'fak': return fak(deger(a.a, e));
    case 'bin': return kombG(deger(a.a, e), deger(a.b, e));
    case 'fn': { const x = deger(a.a, e), r = e['°'] ? Math.PI / 180 : 1; if (a.ad.startsWith('arc')) return ({arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan})[a.ad](Math.abs(x) > 1 && Math.abs(x) < 1 + 1e-12 ? Math.sign(x) : x) / r; const y = ({sin: Math.sin, cos: Math.cos, tan: Math.tan})[a.ad](x * r); return Math.abs(y) < 1e-15 ? 0 : a.ad === 'tan' && Math.abs(y) > 1e14 ? NaN : y; }
    case 'cag': { const x = deger(a.a, e), p = a.ad.split('∘'); let v = x; for (const f of p.reverse()) { if (typeof e[f] !== 'function') return NaN; v = e[f](v, e); } return v; }
    case 'int': return integre(t => deger(a.g, {...e, [a.x]: t}), deger(a.a, e), deger(a.b, e));
    case 'bint': return integre(t => deger(a.g, {...e, [a.x]: t}), e._0 ?? 1, e[a.x]) + (e.C ?? e.c ?? 0);
    case 'snr': { const x = degisken(a.g, e); return deger(a.g, {...e, [x]: deger(a.b, e)}) - deger(a.g, {...e, [x]: deger(a.a, e)}); }
    case 'tur': return turevle(t => deger(a.a, {...e, [a.x]: t}), e[a.x]);
  } return NaN;
}
/* Ağaç → LaTeX. vurgu: {id: sınıf}. Öncelik: top 1, car 2, neg 1, us 4, atom 5 */
const ON = {lis: 0, bag: 0, top: 1, car: 2, kes: 5, us: 4, fak: 4, yuz: 4, log: 3, ln: 3, fn: 3, int: 1.5, bint: 1.5, tur: 3};
export const sayiTex = (h, dil = 'tr') => { let [a, b] = String(h).split('.'); if (/e/.test(h)) return bilimTex(+h, dil); if (a.replace('-', '').length > 4) a = a.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,'); return b === undefined ? a : a + (dil === 'tr' ? '{,}' : '.') + b; };
export const bilimTex = (v, dil = 'tr') => { const k = Math.floor(Math.log10(Math.abs(v))), m = +(v / 10 ** k).toPrecision(4); return (m === 1 ? '' : sayiTex(m, dil) + '\\times ') + `10^{${k}}`; };
const HARF = {'π': '\\pi', 'θ': '\\theta', 'α': '\\alpha', 'β': '\\beta', 'λ': '\\lambda', 'μ': '\\mu', 'σ': '\\sigma', '∞': '\\infty', 'Δ': '\\Delta', 'φ': '\\varphi', 'ω': '\\omega', 'ε': '\\varepsilon', 'ℝ': '\\mathbb{R}', '∩': '\\cap ', '∪': '\\cup ', '|': '\\mid ', '≤': '\\le ', '≥': '\\ge ', '<': '<', '>': '>', '≠': '\\ne ', 'Σ': '\\textstyle\\sum '};
const harfTex = s => [...s].map(c => HARF[c] || c).join('');
/** Sembol adı → LaTeX: u_10, x̄, dy/dx, P(A∩B), f⁻¹ */
export const adTex = s => { let m; if (s.startsWith('Var(')) return `\\mathrm{Var}${s.slice(3)}`; if ((m = /^d(²?)([A-Za-z])\/d([a-z])²?$/.exec(s))) return m[1] ? `\\frac{d^{2}${m[2]}}{d${m[3]}^{2}}` : `\\frac{d${m[2]}}{d${m[3]}}`; if ((m = /^([a-zA-Z])\u0304$/.exec(s))) return `\\bar{${m[1]}}`; if ((m = /^Σ(\w+)(²?)$/.exec(s))) return `\\textstyle\\sum ${m[1]}${m[2] ? '^{2}' : ''}`; if ((m = /^([PEn])\((.*)\)$/.exec(s))) return `\\mathrm{${m[1]}}\\left(${harfTex(m[2].replace(/(\d)\.(\d)/g, '$1{,}$2'))}\\right)`; if (s.endsWith('⁻¹')) return harfTex(s.slice(0, -2)) + '^{-1}'; if (s.includes('∘')) return `\\left(${s.split('∘').join('\\circ ')}\\right)`; const [a, b] = s.split('_'); return b === undefined ? harfTex(a) : `${harfTex(a)}_{${harfTex(b)}}`; };
export function tex(a, o = {}) {
  const {vurgu = {}, dil = 'tr'} = o, V = (x, s) => vurgu[x.id] ? `\\htmlClass{${vurgu[x.id]}}{${s}}` : s, on = x => ON[x.t] ?? 5, P = (x, n) => on(x) < n ? `\\left(${y(x)}\\right)` : y(x), ARG = x => ['n', 's'].includes(x.t) || (x.t === 'der' && x.a.t === 'n') ? ' ' + y(x) : `\\left(${y(x.t === 'par' ? x.a : x)}\\right)`, IS = i => i === '±' ? '\\pm ' : i === '∓' ? '\\mp ' : i < 0 ? '-' : '+';
  function y(x) { return V(x, ham(x)); }
  function ham(x) { switch (x.t) {
    case 'n': return sayiTex(x.h, dil); case 's': return adTex(x.ad); case 'par': return `\\left(${y(x.a)}\\right)`; case 'yuz': return P(x.a, 4) + '\\%'; case 'der': return P(x.a, 4) + '^{\\circ}';
    case 'top': return x.c.map((t, i) => { const g = x.vur?.[i] ?? t.v, is = i || t.i !== 1 ? IS(t.i) : ''; const s = t.d.t === 'top' ? `\\left(${y(t.d)}\\right)` : y(t.d); return g ? `\\htmlClass{${g}}{${is}${s}}` : is + s; }).join('');
    case 'car': return x.c.map((t, i) => { const pr = x.c[i - 1]?.d, neg = t.d.t === 'top', s = neg ? `\\left(${y(t.d)}\\right)` : P(t.d, t.o === '÷' ? 3 : 2); if (!i) return s; if (t.o === '÷') return '\\div ' + s; if (t.o) return (t.o === '×' ? '\\times ' : '\\cdot ') + s; const sayiS = /^\d/.test(s) || (t.d.t === 'us' && t.d.a.t === 'n'); return (sayiS || (pr && ['log', 'ln'].includes(pr.t)) || (pr?.t === 'fn' && t.d.t !== 'fn') ? '\\cdot ' : pr?.t === 's' && t.d.t === 's' ? ' ' : ['fn', 'ln', 'log'].includes(t.d.t) ? '\\,' : '') + s; }).join('');
    case 'kes': return `\\frac{${y(x.a.t === 'par' ? x.a.a : x.a)}}{${y(x.b.t === 'par' ? x.b.a : x.b)}}`; case 'us': if (x.a.t === 'fn' && !x.a.ad.startsWith('arc') && x.b.t === 'n') return V(x.a, `\\${x.a.ad}^{${y(x.b)}}${ARG(x.a.a)}`); return `${on(x.a) < 5 ? `\\left(${y(x.a)}\\right)` : y(x.a)}^{${y(x.b.t === 'par' ? x.b.a : x.b)}}`;
    case 'kok': return x.n ? `\\sqrt[${y(x.n)}]{${y(x.a)}}` : `\\sqrt{${y(x.a)}}`; case 'log': return `\\log${x.b ? `_{${y(x.b)}}` : ''}${ARG(x.a)}`; case 'ln': return `\\ln${ARG(x.a)}`;
    case 'mut': return `\\left|${y(x.a)}\\right|`; case 'fak': return P(x.a, 5) + '!'; case 'bin': return `\\binom{${y(x.a)}}{${y(x.b)}}`; case 'fn': return `${x.ad.startsWith('arc') ? `\\${x.ad.slice(3)}^{-1}` : `\\${x.ad}`}${ARG(x.a)}`;
    case 'cag': return x.yalin ? adTex(x.ad) : `${adTex(x.ad)}\\left(${y(x.a)}\\right)`; case 'int': return `\\int_{${y(x.a)}}^{${y(x.b)}}${P(x.g, 1.2)}\\,d${x.x}`; case 'bint': return `\\int ${P(x.g, 1.2)}\\,d${x.x}`; case 'snr': return `\\left[${y(x.g)}\\right]_{${y(x.a)}}^{${y(x.b)}}`; case 'tur': return `\\frac{d}{d${x.x}}\\left(${y(x.a)}\\right)`;
    case 'dem': return `\\left(${x.c.map(y).join(';\\,')}\\right)`; case 'lis': return x.c.map(y).join(',\\quad ');
    case 'bag': return x.c.map((c, i) => (i ? ({'=': '=', '<': '<', '>': '>', '≤': '\\le ', '≥': '\\ge ', '≈': '\\approx ', '≠': '\\ne ', '∈': '\\in '})[x.o[i - 1]] : '') + y(c)).join(''); } return '?'; }
  return y(a);
}
const soy = a => { while (a.t === 'par') a = a.a; return a; };
const tamMi = a => { a = soy(a); return a.t === 'n' && Number.isInteger(a.v) || a.t === 'top' && a.c.length === 1 && tamMi(a.c[0].d); };
const rasyonel = a => { a = soy(a); return a.t === 'n' || (a.t === 'top' && a.c.length === 1 && rasyonel(a.c[0].d)) || (a.t === 'kes' && tamMi(a.a) && tamMi(a.b)); };
/** Daha fazla sadeleşmeyen irrasyonel parça: π, e, √3, ln 5, e² */
const cekirdek = a => { a = soy(a); if (a.t === 's') return ['π', 'e'].includes(a.ad); if (a.t === 'kok') { const q = soy(a.a), n = a.n ? deger(a.n) : 2; if (!(q.t === 'n' || (q.t === 'kes' && tamMi(q.a) && tamMi(q.b)))) return false; const r = Math.pow(deger(q), 1 / n); return Math.abs(r - Math.round(r)) > 1e-9; } if (a.t === 'ln') { const q = soy(a.a); return q.t === 'n' && q.v !== 1 || (q.t === 'kes' && tamMi(q.a) && tamMi(q.b)); } if (a.t === 'log') { const q = soy(a.a); if (q.t !== 'n') return false; const v = deger(a); return Math.abs(v - Math.round(v)) > 1e-9; } if (a.t === 'us') { if (['π', 'e'].includes(soy(a.a).ad)) return rasyonel(a.b); if (soy(a.a).t !== 'n' || soy(a.b).t !== 'kes' || !rasyonel(a.b)) return false; const v = deger(a); return Math.abs(v - Math.round(v)) > 1e-9; } return false; };
/** Tek sayı: 12, −3/4, π, 1,2 × 10⁵ */
export const basit = a => { a = soy(a); return rasyonel(a) || (a.t === 'der' && basit(a.a)) || (a.t === 's' && ['π', 'e'].includes(a.ad)) || (a.t === 'top' && a.c.length === 1 && basit(a.c[0].d)) || (a.t === 'car' && !!bilimsel(a)) || (a.t === 'yuz' && a.a.t === 'n'); };
/** Yalnız sayıdan (ve tek işaretten) mi oluşuyor? Tam değerler de sayı sayılır: 2π/3, 3√2, 4 − ln 3 */
export const kapali = a => { a = soy(a); if (rasyonel(a) || cekirdek(a)) return true; if (a.t === 'der') return kapali(a.a); if (a.t === 'top') { if (a.c.length === 1) return kapali(a.c[0].d); return a.c.length < 5 && a.c.every(x => typeof x.i === 'number' && kapali(x.d)) && a.c.filter(x => rasyonel(x.d)).length < 2; } if (a.t === 'kes') { const p = soy(a.a), q = soy(a.b); return kapali(p) && kapali(q) && !(rasyonel(p) && rasyonel(q)); } if (a.t === 'car') { if (bilimsel(a)) return true; const s = a.c.filter(x => rasyonel(x.d)).length; return a.c.length < 5 && a.c.every(x => x.o !== '÷' && (rasyonel(x.d) || cekirdek(x.d) || (soy(x.d).t === 'top' && soy(x.d).c.length > 1 && kapali(x.d)))) && s < 2 && (!s || rasyonel(a.c[0].d)); } if (a.t === 'yuz') return a.a.t === 'n'; if (a.t === 'dem') return a.c.every(kapali); return false; };
/** İçinde yapılmamış sayı hesabı kaldı mı? 3·4x, (8−5)/(2−1), 2+3 */
export const acikHesap = a => { let v = false; const sy = x => { x = soy(x); return x.t === 'n' || (x.t === 'top' && x.c.length === 1 && soy(x.c[0].d).t === 'n') || (x.t === 'kes' && tamMi(x.a) && tamMi(x.b)); }; gez(a, x => { if (x.t === 'top' && x.c.length > 1 && x.c.filter(q => sy(q.d)).length > 1) v = true; if (x.t === 'car' && !bilimsel(x) && x.c.filter(q => sy(q.d)).length > 1) v = true; if (x.t === 'kes' && !(tamMi(x.a) && tamMi(x.b)) && sy(x.a) && sy(x.b) && !(soy(x.a).t === 'n' && soy(x.b).t === 'n')) v = true; if (x.t === 'kes' && tamMi(x.a) && tamMi(x.b)) { const m = Math.abs(deger(x.a)), n = Math.abs(deger(x.b)), eb = (p, q) => q ? eb(q, p % q) : p; if (n === 1 || eb(m, n) > 1) v = true; } if (x.t === 'us' && sy(x.a) && sy(x.b) && !(soy(x.b).t === 'kes') && soy(x.a).v !== 10) v = true; if (['fak', 'bin', 'snr', 'int', 'bint', 'tur'].includes(x.t)) v = true; if (x.t === 'kok' && sy(x.a) && !cekirdek(x)) v = true; if (x.t === 'fn' && sy(x.a.t === 'der' ? x.a.a : x.a)) v = true; }); return v; };
/** a × 10^k biçimi mi? {m, k} ya da null */
export const bilimsel = a => { a = soy(a); let i = 1; if (a.t === 'top' && a.c.length === 1) { i = a.c[0].i; a = a.c[0].d; } if (a.t !== 'car' || a.c.length !== 2 || a.c[0].d.t !== 'n' || a.c[1].o === '÷') return null; const u = a.c[1].d; if (u.t !== 'us' || u.a.t !== 'n' || u.a.v !== 10 || !(tamMi(u.b))) return null; return {m: i * a.c[0].d.v, k: deger(u.b), h: a.c[0].d.h}; };
export const dugumSay = a => { let n = 0; gez(a, x => { if (x.t !== 'par') n++; }); return n; };
export const islemVar = a => { let v = false; gez(a, x => { if (['car', 'us', 'kok', 'log', 'ln', 'bin', 'fak', 'fn', 'kes', 'int', 'bint', 'snr', 'tur'].includes(x.t) || (x.t === 'top' && x.c.length > 1)) v = true; }); return v; };
/** Hesap şeridi: metin → sayı */
export const hesap = (s, e) => deger(oku(s, e), e);
export const yuvarla = (v, b = 3) => v === 0 ? 0 : +v.toPrecision(b);
export const trSayi = (v, b) => { if (!Number.isFinite(v)) return '∞'; const m = Math.abs(v); if (m && (m >= 1e12 || m < 1e-4)) { const k = Math.floor(Math.log10(m)); return (+(v / 10 ** k).toPrecision(b || 3)).toLocaleString('tr-TR') + ' × 10' + String(k).replace(/./g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] || '⁻'); } return v.toLocaleString('tr-TR', b == null ? {maximumFractionDigits: 6} : {maximumFractionDigits: b}); };
