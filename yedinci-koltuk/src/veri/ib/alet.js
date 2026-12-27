// IB kâğıdı sorularının ortak aletleri. Bütün sorular özgündür: biçim ve konu dağılımı sınavdan, metin ve sayılar buradan.
import {N, uc, M, A, eksi, art, ebob, ks} from '../kur.js'; import {deger} from '../../mat/ifade.js';
export const R = (k, ad) => ({tur: 'R1', k, ad}), yol = M('yol', 'yöntem'), son = A('son', 'sonuç'), kokP = (v, ad) => A({kok: v}, ad || 'bir kök');
const J = b => JSON.stringify(b);
/** Satırda şu türden bir düğüm var mı? integral, köşeli parantez, kesir … */
export const duv = (...t) => b => t.every(q => J(b).includes(`"t":"${q}"`)), yokt = (...t) => b => t.every(q => !J(b).includes(`"t":"${q}"`)), adli = (...t) => b => t.every(q => J(b).includes(`"ad":"${q}"`));
export const mInt = M(duv('int'), 'integrali kurmak'), aSnr = A(duv('snr'), 'ters türev'), mSnr = M(duv('snr'), 'ters türev');
const parcalar = b => (b.t === 'lis' ? b.c : [b]).flatMap(x => x.c || [x]);
/** Satırda bu sayılardan biri tek başına bir taraf mı? */
export const sayili = (...v) => b => parcalar(b).some(q => { let u; try { u = deger(q); } catch { return false; } return v.some(w => Math.abs(u - w) < 1e-6 * Math.max(1, Math.abs(w))); });
/** Harfler: var(...) hepsi geçiyor, yoksa(...) hiçbiri geçmiyor */
export const yokad = (...t) => b => t.every(q => !J(b).includes(`"ad":"${q}"`)), hepsi = (...f) => b => f.every(g => g(b)), biri = (...f) => b => f.some(g => g(b));
/** Olasılık cümlesi kuruldu mu? */
export const mP = M(b => /P\([XYZ]/.test(J(b)), 'olasılık cümlesi');
export const R1 = Math.PI / 180, sn = d => Math.sin(d * R1), cs = d => Math.cos(d * R1), tn = d => Math.tan(d * R1), dg = v => v / R1;
export const D = v => `${eksi(v)}^{\\circ}`, D3 = v => `${uc(v)}^{\\circ}`, nT = v => `(${v.map(eksi).join(',\\ ')})`, y3 = v => String(((Math.round(v) % 360) + 360) % 360).padStart(3, '0');
export const MD = 'Hesap makinen radyanda kalmış. MODE ekranında DEGREE seç.', MR = 'Hesap makinen derecede kalmış. Bu soru radyan istiyor: MODE ekranında RADIAN seç.';
/** √n sadeleşmiş: 12 → [2, 3] */
export const kokS = n => { let k = 1, m = n; for (let i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; k *= i; } return [k, m]; };
/** p√m / q */
export const kokT = (p, m, q = 1) => { const g = ebob(p, q) || 1, i = p < 0 ? '-' : '', P = Math.abs(p) / g, Q = q / g, u = m === 1 ? N(P) : `${P === 1 ? '' : N(P)}\\sqrt{${m}}`; return Q === 1 ? i + u : `${i}\\frac{${u}}{${N(Q)}}`; };
/** √n / q sadeleşmiş yazım */
export const kokN = (n, q = 1) => { const [k, m] = kokS(n); return kokT(k, m, q); };
/** π’nin katı: piT(5, 6) → 5π/6 */
export const piT = (p, q = 1) => { const g = ebob(p, q) || 1, P = Math.abs(p) / g, Q = q / g, i = p < 0 ? '-' : '', u = `${P === 1 ? '' : N(P)}\\pi`; return P === 0 ? '0' : Q === 1 ? i + u : `${i}\\frac{${u}}{${N(Q)}}`; };
/** Grafik penceresi: eğriler ve sıfır içeride */
export const cerceve = (fs, a, b, pay = 1) => { const v = fs.flatMap(f => Array.from({length: 61}, (_, i) => f(a + (b - a) * i / 60))).filter(Number.isFinite); return [Math.floor(Math.min(0, ...v)) - pay, Math.ceil(Math.max(0, ...v)) + pay]; };
/** (x-2)(x+3) · köklerden biri 0 olsa da düzgün */
export const carp = (p, q, x = 'x') => { const L1 = v => v === 0 ? x : `(${x}${art(-v)})`; return p === 0 ? L1(p) + L1(q) : q === 0 ? L1(q) + L1(p) : L1(p) + L1(q); };
/** Aradaki kök: hesap makinesinin yaptığı iş */
export const kokBul = (f, a, b) => { let u = f(a); for (let i = 0; i < 90; i++) { const m = (a + b) / 2, v = f(m); if ((v < 0) === (u < 0)) { a = m; u = v; } else b = m; } return (a + b) / 2; };
/** Tepe noktası: altın oranla arama (f tek tepeli) */
export const tepeBul = (f, a, b) => { const g = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 90; i++) { const c = b - g * (b - a), d = a + g * (b - a); if (f(c) > f(d)) b = d; else a = c; } return (a + b) / 2; };
export const kosA = (a, b, k) => dg(Math.acos((a * a + b * b - k * k) / (2 * a * b)));
/** Hesap ekranından gelen uzun sayı: ara adımda yuvarlanmadığını gösterir */
export const U4 = v => uc(v, 5), pU = v => (v < 0 ? '' : '+') + uc(v, 5), y4 = v => +v.toFixed(6), y2 = v => +v.toFixed(2), top = l => l.reduce((a, v) => a + v, 0);
/** Tam çıktıysa =, çıkmadıysa ≈ ve 3 anlamlı basamak */
export const yak = (ad, v) => Math.abs(v - Math.round(v)) < 1e-9 ? `${ad}=${eksi(Math.round(v))}` : `${ad}\\approx${uc(v)}`;
/** a ln b yazımı: katsayı 1 ise görünmez */
export const kln = (k, b) => `${k === 1 ? '' : k === -1 ? '-' : eksi(k)}\\ln ${b}`, sadeK = (p, q) => [p / ebob(p, q), q / ebob(p, q)], ksT = ks;
/** IB kutusu: her dosya kendi sorularını toplar. bolum A kısa, B uzun; kagit 1 hesap makinesiz, 2 makineli */
export const kutuIB = (kagit, bolum) => { const L = []; return {L, S: (id, ad, konu, zorluk, uret) => L.push({id: `ib${kagit}${bolum}-${id}`, ib: {kagit, bolum, ad}, konu, alan: +konu[0] - 1, hm: kagit === 2, zorluk, uret})}; };
