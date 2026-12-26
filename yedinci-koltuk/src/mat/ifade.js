// LaTeX (MathLive) → ağaç → sayı / LaTeX. Lise matematiğinin yazım biçimini olduğu gibi okur.
let _id = 0; const D = (t, o) => ({t, id: ++_id, ...o});
export const sayi = v => v < 0 ? D('top', {c: [{i: -1, d: D('n', {v: -v, h: String(-v)})}]}) : D('n', {v, h: String(v)});
export class OkuHatasi extends Error {}
const YOK = new Set(['left', 'right', 'mleft', 'mright', 'displaystyle', 'textstyle', 'limits', 'nolimits', 'big', 'Big', 'bigl', 'bigr', 'Bigl', 'Bigr', 'mathrm', 'mathit', 'mathbf', 'operatorname', 'mathop', 'rm']);
const BAG = {'=': '=', '<': '<', '>': '>', '≤': '≤', '≥': '≥', '≈': '≈', '≠': '≠', '⇒': '⇒'}, FN = new Set(['sin', 'cos', 'tan', 'arcsin', 'arccos', 'arctan']);
const YUNAN = {pi: 'π', theta: 'θ', alpha: 'α', beta: 'β', lambda: 'λ', mu: 'μ', sigma: 'σ', Delta: 'Δ', infty: '∞', varepsilon: 'ε'};
const KOMUT = {cdot: '·', times: '×', div: '÷', le: '≤', leq: '≤', leqslant: '≤', ge: '≥', geq: '≥', geqslant: '≥', approx: '≈', thickapprox: '≈', simeq: '≈', ne: '≠', neq: '≠', lt: '<', gt: '>', Rightarrow: '⇒', implies: '⇒', to: '⇒', rightarrow: '⇒', lbrace: '{', rbrace: '}', lbrack: '[', rbrack: ']', lvert: '|', rvert: '|', vert: '|', mid: '|', exponentialE: 'e', '%': '%', '{': '(', '}': ')', ast: '·', colon: '÷', quad: ' ', qquad: ' ', ',': ' ', ';': ' ', ':': ' ', '!': ' ', ' ': ' ', degree: '°', circ: '°', prime: "'"};

function parcala(s) {
  s = String(s).replace(/[−–—]/g, '-').replace(/\\placeholder(\[[^\]]*\])?\{[^{}]*\}/g, '□').replace(/\\(?:text|textrm|mbox)\{([^{}]*)\}/g, (m, a) => /^\s*(olduğundan|ise|ve|yani|so|and|or|veya|to|dp|sf)?\s*$/i.test(a) ? ' ' : a).replace(/\{,\}/g, ',').replace(/\\([,;:! ])/g, ' ');
  const o = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c) || c === '&' || c === '~') { i++; continue; }
    const sm = /^(\d+(?:[ ](?=\d{3}(?!\d))\d{3})*(?:[.,]\d+)?|[.,]\d+)/.exec(s.slice(i)); if (sm) { o.push({k: 'n', h: sm[0].replace(/ /g, '').replace(',', '.')}); i += sm[0].length; continue; }
    if (c === '\\') { const m = /^\\([a-zA-Z]+|.)/.exec(s.slice(i)); if (!m) throw new OkuHatasi('Satır bitmemiş görünüyor.'); i += m[0].length; const a = m[1]; if (YOK.has(a)) { if (a === 'left' || a === 'right' || a === 'mleft' || a === 'mright') { if (s[i] === '.') i++; } continue; } if (a in YUNAN) o.push({k: 's', a: YUNAN[a]}); else if (a in KOMUT) { if (KOMUT[a] === ' ') continue; if (KOMUT[a] === 'e') o.push({k: 's', a: 'e'}); else o.push({k: KOMUT[a]}); } else if (['frac', 'dfrac', 'tfrac', 'cfrac'].includes(a)) o.push({k: 'frac'}); else if (['sqrt', 'log', 'ln', 'lg', 'binom', 'dbinom', 'exp', 'sum'].includes(a) || FN.has(a)) o.push({k: a === 'dbinom' ? 'binom' : a === 'lg' ? 'log' : a}); else throw new OkuHatasi(`“\\${a}” işaretini tanımıyorum.`); continue; }
    if (c === '*') { o.push({k: '·'}); i++; continue; }
    if (c === '□') throw new OkuHatasi('Boş kalan bir kutu var, onu doldur.');
    const sz = /^(sqrt|log|ln|sin|cos|tan|exp)(?![a-z])/.exec(s.slice(i)); if (sz) { o.push({k: sz[1]}); i += sz[0].length; continue; }
    if (/[a-zA-Zçğıöşüİα-ωΑ-Ω∞]/.test(c)) { o.push({k: 's', a: c}); i++; continue; }
    if ('+-/^_(){}[]|=<>≤≥≈≠!%·×÷⇒:°\''.includes(c)) { o.push({k: c === ':' ? '÷' : c}); i++; continue; }
    if (c === '.' || c === ',' || c === ';') { if (i >= s.length - 1 || !s.slice(i + 1).trim()) { i++; continue; } }
    throw new OkuHatasi(`“${c}” işaretini okuyamadım.`);
  }
  return o;
}
export function oku(s) {
  const T = parcala(s); let p = 0, mutlak = 0; const bak = (n = 0) => T[p + n], ye = k => { if (!T[p] || T[p].k !== k) throw new OkuHatasi(k === '}' || k === ')' ? 'Bir parantez açık kalmış.' : `Burada “${k}” bekliyordum.`); return T[p++]; }; const KAPA = {'(': ')', '[': ']', '{': '}'};
  if (!T.length) throw new OkuHatasi('Satır boş.');
  const bas = x => x && (x.k === 'n' || x.k === 's' || x.k === '(' || x.k === '[' || x.k === '{' || (x.k === '|' && !mutlak) || ['frac', 'sqrt', 'log', 'ln', 'binom', 'exp'].includes(x.k) || FN.has(x.k));
  function satir() { const c = [toplam()], o = []; if (bak() && bak().k === '⇒') { p++; return satir(); } while (bak() && bak().k in BAG) { const k = T[p++].k; if (k === '⇒') { const g = satir(); return g; } o.push(k); c.push(toplam()); } if (p < T.length) throw new OkuHatasi(T[p].k === ')' || T[p].k === ']' || T[p].k === '}' ? 'Fazladan bir parantez var.' : 'Bu satırı sonuna kadar okuyamadım.'); return o.length ? D('bag', {c, o}) : c[0]; }
  function toplam() { const c = []; let i = 1; while (bak() && (bak().k === '+' || bak().k === '-')) if (T[p++].k === '-') i = -i; c.push({i, d: carpim()}); while (bak() && (bak().k === '+' || bak().k === '-')) { i = 1; while (bak() && (bak().k === '+' || bak().k === '-')) if (T[p++].k === '-') i = -i; c.push({i, d: carpim()}); } return c.length === 1 && c[0].i === 1 ? c[0].d : D('top', {c}); }
  function carpim() { const c = [{o: '', d: us()}]; for (;;) { const x = bak(); if (!x) break; if (['·', '×', '÷', '/'].includes(x.k)) { p++; let i = 1; while (bak() && (bak().k === '-' || bak().k === '+')) if (T[p++].k === '-') i = -i; let d = us(); if (i < 0) d = D('top', {c: [{i: -1, d}]}); c.push({o: x.k === '/' ? '÷' : x.k, d}); } else if (bas(x)) { if (x.k === 'n' && T[p - 1].k === 'n') throw new OkuHatasi('İki sayının arasında işlem eksik.'); c.push({o: '', d: us()}); } else break; } return c.length === 1 ? c[0].d : D('car', {c}); }
  function us() { let a = atom(); for (;;) { const x = bak(); if (x && x.k === '^') { p++; const b = grup(); if (b.t === 's' && b.ad === '°') continue; a = D('us', {a, b}); } else if (x && x.k === '!') { p++; a = D('fak', {a}); } else if (x && x.k === '%') { p++; a = D('yuz', {a}); } else if (x && x.k === '°') p++; else break; } return a; }
  function grup() { const x = bak(); if (!x) throw new OkuHatasi('Üs ya da kutu boş kalmış.'); if (x.k === '{') { p++; const m = mutlak; mutlak = 0; const a = toplam(); mutlak = m; ye('}'); return a; } if (x.k === '-') { p++; return D('top', {c: [{i: -1, d: grup()}]}); } if (x.k === 'n' && x.h.length > 1 && !/[.,]/.test(x.h)) { const h = x.h; if (h.length > 1) { T[p] = {k: 'n', h: h.slice(1)}; return D('n', {v: +h[0], h: h[0]}); } } return atom(); }
  function ad() { let a = T[p++].a; if (bak() && bak().k === '_') { p++; let alt = ''; if (bak()?.k === '{') { p++; let d = 1; while (p < T.length) { const x = T[p++]; if (x.k === '{') d++; if (x.k === '}' && !--d) break; alt += x.k === 'n' ? x.h : x.k === 's' ? x.a : x.k; } } else if (bak()) { const x = T[p++]; alt = x.k === 'n' ? x.h : x.a || x.k; if (x.k === 'n' && alt.length > 1) { T.splice(p, 0, {k: 'n', h: alt.slice(1)}); alt = alt[0]; } } a += '_' + alt; } while (bak() && bak().k === "'") { p++; a += "'"; } return D('s', {ad: a}); }
  const argu = () => { if (bak() && '([{|'.includes(bak().k) && bak().k !== undefined && ['(', '[', '{', '|'].includes(bak().k)) return atomPar(); let i = 1; if (bak()?.k === '-') { p++; i = -1; } const c = [{o: '', d: us()}]; while (bas(bak()) && !['(', '[', 'log', 'ln', 'sqrt'].includes(bak().k)) c.push({o: '', d: us()}); const d = c.length === 1 ? c[0].d : D('car', {c}); return i < 0 ? D('top', {c: [{i: -1, d}]}) : d; };
  const atomPar = () => { const x = atom(); return x.t === 'par' ? x.a : x; };
  function atom() {
    const x = bak(); if (!x) throw new OkuHatasi('Satır yarım kalmış.');
    if (x.k === 'n') { p++; return D('n', {v: Number(x.h), h: x.h}); }
    if (x.k === 's') return ad();
    if (x.k === '(' || x.k === '[' || x.k === '{') { p++; const m = mutlak; mutlak = 0; const a = toplam(); mutlak = m; if (!bak() || !')]}'.includes(bak().k)) throw new OkuHatasi('Bir parantez açık kalmış.'); p++; return x.k === '{' ? a : D('par', {a}); }
    if (x.k === '|') { p++; mutlak++; const a = toplam(); mutlak--; ye('|'); return D('mut', {a}); }
    if (x.k === 'frac') { p++; const a = grup(), b = grup(); return D('kes', {a, b}); }
    if (x.k === 'binom') { p++; const a = grup(), b = grup(); return D('bin', {a, b}); }
    if (x.k === 'sqrt') { p++; let n = null; if (bak()?.k === '[') { p++; n = toplam(); ye(']'); } return D('kok', {a: bak()?.k === '(' ? atomPar() : grup(), n}); }
    if (x.k === 'log') { p++; let b = null; if (bak()?.k === '_') { p++; b = grup(); } let u = null; if (bak()?.k === '^') { p++; u = grup(); } const l = D('log', {b, a: argu()}); return u ? D('us', {a: l, b: u}) : l; }
    if (x.k === 'ln') { p++; return D('ln', {a: argu()}); } if (x.k === 'exp') { p++; return D('us', {a: D('s', {ad: 'e'}), b: argu()}); }
    if (FN.has(x.k)) { p++; let u = null; if (bak()?.k === '^') { p++; u = grup(); } const f = D('fn', {ad: x.k, a: argu()}); return u ? D('us', {a: f, b: u}) : f; }
    throw new OkuHatasi(x.k === ')' || x.k === ']' || x.k === '}' ? 'Parantezin içi boş ya da fazladan bir parantez var.' : `“${x.k}” işaretinden önce bir sayı ya da harf eksik.`);
  }
  return satir();
}

export const yavru = a => a.t === 'top' || a.t === 'car' ? a.c.map(x => x.d) : a.t === 'bag' ? a.c : [a.a, a.b, a.n].filter(Boolean);
export function gez(a, f, ust = null) { f(a, ust); for (const x of yavru(a)) gez(x, f, a); }
export function semboller(a) { const s = new Set(); gez(a, x => { if (x.t === 's' && !['π', 'e', '∞'].includes(x.ad)) s.add(x.ad); }); return s; }
export const kopya = a => { if (!a || typeof a !== 'object') return a; if (Array.isArray(a)) return a.map(kopya); const o = {}; for (const k in a) o[k] = kopya(a[k]); return o; };
const fak = n => { if (n < 0 || Math.abs(n - Math.round(n)) > 1e-9 || n > 170) return NaN; let r = 1; for (let i = 2; i <= Math.round(n); i++) r *= i; return r; };
export const komb = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; k = Math.min(k, n - k); for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
export function deger(a, e = {}) {
  switch (a.t) {
    case 'n': return a.v;
    case 's': return a.ad in e ? e[a.ad] : a.ad === 'π' ? Math.PI : a.ad === 'e' ? Math.E : a.ad === '∞' ? Infinity : NaN;
    case 'par': return deger(a.a, e);
    case 'yuz': return deger(a.a, e) / 100;
    case 'top': return a.c.reduce((s, x) => s + x.i * deger(x.d, e), 0);
    case 'car': { let v = 1; for (const x of a.c) { const d = deger(x.d, e); v = x.o === '÷' ? v / d : v * d; } return v; }
    case 'kes': return deger(a.a, e) / deger(a.b, e);
    case 'us': { const b = deger(a.a, e), u = deger(a.b, e); if (b < 0 && Math.abs(u - Math.round(u)) > 1e-9) { const q = 1 / u; if (Math.abs(q - Math.round(q)) < 1e-9 && Math.round(q) % 2) return -Math.pow(-b, u); return NaN; } return Math.pow(b, u); }
    case 'kok': { const x = deger(a.a, e), n = a.n ? deger(a.n, e) : 2; return x < 0 ? (n % 2 ? -Math.pow(-x, 1 / n) : NaN) : Math.pow(x, 1 / n); }
    case 'log': { const b = a.b ? deger(a.b, e) : 10, x = deger(a.a, e); return x <= 0 ? NaN : b === 10 ? Math.log10(x) : Math.log(x) / Math.log(b); }
    case 'ln': { const x = deger(a.a, e); return x <= 0 ? NaN : Math.log(x); }
    case 'mut': return Math.abs(deger(a.a, e));
    case 'fak': return fak(deger(a.a, e));
    case 'bin': return komb(deger(a.a, e), deger(a.b, e));
    case 'fn': { const x = deger(a.a, e); return ({sin: Math.sin, cos: Math.cos, tan: Math.tan, arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan})[a.ad](x); }
  } return NaN;
}
/* Ağaç → LaTeX. vurgu: {id: sınıf}. Öncelik: top 1, car 2, neg 1, us 4, atom 5 */
const ON = {bag: 0, top: 1, car: 2, kes: 5, us: 4, fak: 4, yuz: 4, log: 3, ln: 3, fn: 3};
export const sayiTex = (h, dil = 'tr') => { let [a, b] = String(h).split('.'); if (/e/.test(h)) return bilimTex(+h, dil); if (a.replace('-', '').length > 4) a = a.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,'); return b === undefined ? a : a + (dil === 'tr' ? '{,}' : '.') + b; };
export const bilimTex = (v, dil = 'tr') => { const k = Math.floor(Math.log10(Math.abs(v))), m = +(v / 10 ** k).toPrecision(4); return (m === 1 ? '' : sayiTex(m, dil) + '\\times ') + `10^{${k}}`; };
export function tex(a, o = {}) {
  const {vurgu = {}, dil = 'tr'} = o, V = (x, s) => vurgu[x.id] ? `\\htmlClass{${vurgu[x.id]}}{${s}}` : s, on = x => ON[x.t] ?? 5, P = (x, n) => on(x) < n ? `\\left(${y(x)}\\right)` : y(x);
  const adTex = s => { const [a, b] = s.split('_'), A = {'π': '\\pi', 'θ': '\\theta', 'α': '\\alpha', 'β': '\\beta', 'λ': '\\lambda', 'μ': '\\mu', 'σ': '\\sigma', '∞': '\\infty', 'Δ': '\\Delta'}, t = x => [...x].map(c => A[c] || c).join(''); return b === undefined ? t(a) : `${t(a)}_{${t(b)}}`; };
  function y(x) { return V(x, ham(x)); }
  function ham(x) { switch (x.t) {
    case 'n': return sayiTex(x.h, dil); case 's': return adTex(x.ad); case 'par': return `\\left(${y(x.a)}\\right)`; case 'yuz': return P(x.a, 4) + '\\%';
    case 'top': return x.c.map((t, i) => { const g = x.vur?.[i] ?? t.v, is = t.i < 0 ? '-' : i ? '+' : ''; const s = t.d.t === 'top' ? `\\left(${y(t.d)}\\right)` : y(t.d); return g ? `\\htmlClass{${g}}{${is}${s}}` : is + s; }).join('');
    case 'car': return x.c.map((t, i) => { const pr = x.c[i - 1]?.d, neg = t.d.t === 'top', s = neg ? `\\left(${y(t.d)}\\right)` : P(t.d, t.o === '÷' ? 3 : 2); if (!i) return s; if (t.o === '÷') return '\\div ' + s; if (t.o) return (t.o === '×' ? '\\times ' : '\\cdot ') + s; const sayiS = /^\d/.test(s) || (t.d.t === 'us' && t.d.a.t === 'n'); return (sayiS || (pr && ['log', 'ln', 'fn'].includes(pr.t)) ? '\\cdot ' : pr?.t === 's' && t.d.t === 's' ? ' ' : '') + s; }).join('');
    case 'kes': return `\\frac{${y(x.a.t === 'par' ? x.a.a : x.a)}}{${y(x.b.t === 'par' ? x.b.a : x.b)}}`; case 'us': return `${on(x.a) < 5 ? `\\left(${y(x.a)}\\right)` : y(x.a)}^{${y(x.b.t === 'par' ? x.b.a : x.b)}}`;
    case 'kok': return x.n ? `\\sqrt[${y(x.n)}]{${y(x.a)}}` : `\\sqrt{${y(x.a)}}`; case 'log': return `\\log${x.b ? `_{${y(x.b)}}` : ''}${['n', 's'].includes(x.a.t) ? ' ' + y(x.a) : `\\left(${y(x.a)}\\right)`}`; case 'ln': return `\\ln${['n', 's'].includes(x.a.t) ? ' ' + y(x.a) : `\\left(${y(x.a)}\\right)`}`;
    case 'mut': return `\\left|${y(x.a)}\\right|`; case 'fak': return P(x.a, 5) + '!'; case 'bin': return `\\binom{${y(x.a)}}{${y(x.b)}}`; case 'fn': return `\\${x.ad}\\left(${y(x.a)}\\right)`;
    case 'bag': return x.c.map((c, i) => (i ? ({'=': '=', '<': '<', '>': '>', '≤': '\\le ', '≥': '\\ge ', '≈': '\\approx ', '≠': '\\ne '})[x.o[i - 1]] : '') + y(c)).join(''); } return '?'; }
  return y(a);
}
/** Yalnız sayıdan (ve tek işaretten) mi oluşuyor? */
export const kapali = a => { while (a.t === 'par') a = a.a; if (a.t === 'n' || (a.t === 's' && ['π', 'e'].includes(a.ad))) return true; if (a.t === 'top' && a.c.length === 1) return kapali(a.c[0].d); if (a.t === 'kes') return tamMi(a.a) && tamMi(a.b); if (a.t === 'car') return bilimsel(a); if (a.t === 'yuz') return a.a.t === 'n'; return false; };
const tamMi = a => { while (a.t === 'par') a = a.a; return a.t === 'n' && Number.isInteger(a.v) || a.t === 'top' && a.c.length === 1 && tamMi(a.c[0].d); };
/** a × 10^k biçimi mi? {m, k} ya da null */
export const bilimsel = a => { while (a.t === 'par') a = a.a; let i = 1; if (a.t === 'top' && a.c.length === 1) { i = a.c[0].i; a = a.c[0].d; } if (a.t !== 'car' || a.c.length !== 2 || a.c[0].d.t !== 'n' || a.c[1].o === '÷') return null; const u = a.c[1].d; if (u.t !== 'us' || u.a.t !== 'n' || u.a.v !== 10 || !(tamMi(u.b))) return null; return {m: i * a.c[0].d.v, k: deger(u.b), h: a.c[0].d.h}; };
export const dugumSay = a => { let n = 0; gez(a, x => { if (x.t !== 'par') n++; }); return n; };
export const islemVar = a => { let v = false; gez(a, x => { if (['car', 'us', 'kok', 'log', 'ln', 'bin', 'fak', 'fn', 'kes'].includes(x.t) || (x.t === 'top' && x.c.length > 1)) v = true; }); return v; };
/** Hesap şeridi: metin → sayı */
export const hesap = (s, e) => deger(oku(s), e);
export const yuvarla = (v, b = 3) => v === 0 ? 0 : +v.toPrecision(b);
export const trSayi = (v, b) => { if (!Number.isFinite(v)) return '∞'; const m = Math.abs(v); if (m && (m >= 1e12 || m < 1e-4)) { const k = Math.floor(Math.log10(m)); return (+(v / 10 ** k).toPrecision(b || 3)).toLocaleString('tr-TR') + ' × 10' + String(k).replace(/./g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] || '⁻'); } return v.toLocaleString('tr-TR', b == null ? {maximumFractionDigits: 6} : {maximumFractionDigits: b}); };
