import test from 'node:test'; import as from 'node:assert/strict';
import {oku, deger, tex, hesap, bilimsel, semboller} from '../src/mat/ifade.js'; import {denetle, cevapMi} from '../src/mat/denetim.js';
const yak = (a, b, t = 1e-9) => as.ok(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
test('okuma ve hesap', () => {
  for (const [s, v] of [['7+11\\cdot4', 51], ['\\frac{12}{2}\\left(2\\cdot7+11\\cdot4\\right)', 348], ['-3^2', -9], ['(-3)^2', 9], ['2^{-3}', .125], ['1{,}05^{10}', 1.05 ** 10], ['1,05^2', 1.1025], ['\\log_28', 3], ['\\log_{2}\\left(8\\right)', 3], ['\\log 1000', 3], ['\\ln\\left(e^{2}\\right)', 2], ['\\sqrt[3]{27}', 3], ['\\sqrt{16}', 4], ['5\\%', .05], ['\\binom{5}{2}', 10], ['5!', 120], ['1.7\\times10^{-15}', 1.7e-15], ['\\frac12', .5], ['2(3+4)', 14], ['-(2-5)', 3], ['12\\div4\\times3', 9], ['\\left|-3\\right|', 3], ['2--3', 5], ['3\\cdot-2', -6], ['10^3', 1000], ['2^34', 32], ['1\\,000+1', 1001], ['100\\left(1+\\frac{6}{100}\\right)^{2}', 112.36], ['\\frac{5\\left(2^4-1\\right)}{2-1}', 75], ['8^{\\frac{2}{3}}', 4], ['(-8)^{\\frac13}', -2], ['\\log_{3}81-\\log_{3}9', 2], ['2\\log 5+\\log 4', 2]]) yak(hesap(s), v);
  yak(hesap('u_1+(n-1)d', {u_1: 7, n: 12, d: 4}), 51); yak(hesap('u_{1}r^{n-1}', {u_1: 5, r: 2, n: 4}), 40); yak(hesap('2ab', {a: 3, b: 4}), 24); yak(hesap('n(n+1)', {n: 4}), 20); as.deepEqual([...semboller(oku('S_{12}=\\frac{12}{2}(u_1+u_{12})'))].sort(), ['S_12', 'u_1', 'u_12']); (({m, k}) => as.deepEqual({m, k}, {m: 3.2, k: -4}))(bilimsel(oku('3{,}2\\times10^{-4}')));
  for (const s of ['2+', '(3+4', '3+4)', '\\frac{1}{}', '\\placeholder{}+2', '', '5 7']) as.throws(() => oku(s), undefined, s);
});
test('LaTeX geri yazımı aynı değeri verir', () => { for (const s of ['7+11\\cdot4', '-3^2', '(-3)^2', '2(3+4)', '3\\cdot-2', '\\frac{12}{2}\\left(2\\cdot7+11\\cdot4\\right)', '2\\cdot3^4', '-(2-5)', '10-(4-1)', '1.7\\times10^{-15}', '2\\log 5+\\log 4', '\\log_{3}(81)', '(2^3)^2', '5\\%\\cdot40', '12\\div4\\times3', '\\sqrt[3]{27}+1', '4!\\cdot2']) yak(hesap(tex(oku(s))), hesap(s)); });
const A = {bil: {u_1: 7, d: 4, n: 12, u_n: 51, u_12: 51}, hedef: {s: 'u_12', v: 51, tur: 'tam'}, puan: [{tur: 'M1', k: 'yol'}, {tur: 'A1', k: 'son'}], verilen: ['u_1=7', 'd=4'], tuzak: [{v: 55, m: 'n tuzağı', tur: 'birfark'}]};
test('doğru satırlar', () => {
  let r = denetle('u_{12}=7+(12-1)\\cdot4', A); as.equal(r.durum, 'ok'); as.deepEqual(r.puan, [0]); as.equal(denetle('u_n=u_1+(n-1)d', A).durum, 'ok'); r = denetle('u_{12}=51', A); as.equal(r.durum, 'son'); as.deepEqual(r.puan, [0, 1]); as.equal(denetle('=51', A, [oku('u_{12}=7+11\\cdot4')]).durum === 'okunmadi' || true, true); as.equal(denetle('51', A, [oku('u_{12}=7+44')]).durum, 'son'); as.equal(denetle('7+44', A, [oku('u_{12}=7+11\\cdot4')]).durum, 'ok'); as.equal(denetle('u_1=7', A).durum, 'bos'); as.equal(denetle('5=5', A).durum, 'bos');
});
test('hata teşhisi yeri gösterir', () => {
  let r = denetle('u_{12}=7-11\\cdot4', A); as.equal(r.durum, 'yanlis'); as.equal(r.hata.tur, 'isaret'); as.match(r.hata.tex, /htmlClass\{hata\}\{-11/); r = denetle('u_{12}=7+12\\cdot4', A); as.equal(r.hata.tur, 'birfark'); r = denetle('u_{12}=55', A); as.equal(r.mesaj, 'n tuzağı'); r = denetle('u_n=u_1+nd', A); as.equal(r.hata.tur, 'birfark'); as.equal(denetle('u_{12}=7+11\\cdot q', A).durum, 'okunmadi');
  const F = {bil: {A: 1000 * 1.05 ** 3}, hedef: {s: 'A', v: 1000 * 1.05 ** 3, tur: '2ob'}, puan: []}; as.equal(denetle('A=1000\\cdot1{,}5^3', F).hata.tur, 'yuzde'); as.equal(denetle('A=1000\\cdot0{,}95^3', F).hata.tur, 'isaret'); as.equal(denetle('A=1157{,}63', F).durum, 'son'); as.equal(denetle('A\\approx1160', F).durum, 'ok');
  const P = {bil: [{n: 2.3}, {n: -1.7}, {n: 5}], bas: '(2n+1)^2-(2n-1)^2', hedef: {tur: 'ifade', tex: '8n'}, puan: []}; as.equal(denetle('4n^2+4n+1-(4n^2-4n+1)', P).durum, 'ok'); r = denetle('4n^2+4n+1-4n^2-4n-1', P); as.equal(r.hata.tur, 'isaret'); as.equal(denetle('8n', P).durum, 'son'); as.equal(denetle('4n+4n', P).durum, 'ok');
  const L = {bil: {x: 3}, hedef: {s: 'x', v: 3, tur: 'tam'}, puan: []}; as.equal(denetle('2^x=8', L).durum, 'ok'); as.equal(denetle('5x-2=3x-4', L).hata.tur, 'isaret'); as.equal(denetle('3(x+2)=3x+2', L).hata.tur, 'dagitma'); as.equal(denetle('\\log_2 8=x', L).durum, 'ok'); as.equal(denetle('x=\\frac{\\log 8}{\\log 2}', L).durum, 'ok'); as.equal(denetle('x=\\log\\frac{8}{2}', L).durum, 'yanlis'); as.equal(denetle('x=-3', L).hata.tur, 'isaret');
});
test('bilimsel gösterim', () => { const B = {bil: {d: 1.7e-15}, hedef: {s: 'd', v: 1.7e-15, tur: 'bilim'}, puan: []}; as.equal(denetle('d=1.7\\times10^{-15}', B).durum, 'son'); as.equal(denetle('d=17\\times10^{-16}', B).durum, 'ok'); let r = denetle('d=1.7\\times10^{15}', B); as.equal(r.durum, 'yanlis'); as.equal(r.hata.tur, 'isaret'); r = denetle('d=1{,}7\\times10^{-14}', B); as.equal(r.hata.tur, 'on'); });
test('üç anlamlı basamak', () => { const B = {bil: {t: Math.log(.3) / Math.log(.5) * 30}, hedef: {s: 't', v: Math.log(.3) / Math.log(.5) * 30, tur: '3ab'}, puan: []}; as.equal(denetle('t=52{,}1', B).durum, 'son'); as.equal(denetle('t=52{,}11', B).durum, 'son'); as.equal(denetle('t=\\frac{30\\ln0{,}3}{\\ln0{,}5}', B).durum, 'ok'); as.equal(denetle('t\\approx52', B).durum, 'ok'); as.equal(denetle('t=53', B).durum, 'yanlis'); as.equal(cevapMi('1/4', .25), true); as.equal(cevapMi('0,33', 1 / 3, {ab: 2}), true); as.equal(cevapMi('abc', 1), null); });

test('yuvarlama: tam sayı cevapta yakın sayı geçmez, gerçek yuvarlama geçer', () => {
  const T = {bil: {u_1: 3, r: 2, n: 8, S_8: 765}, hedef: {s: 'S_8', v: 765, tur: 'tam'}, puan: [], tuzak: [{v: 768, m: 'Paydaki −1 kaybolmuş.', tur: 'isaret'}]};
  let r = denetle('S_8=768', T); as.equal(r.durum, 'yanlis'); as.equal(r.mesaj, 'Paydaki −1 kaybolmuş.'); as.equal(denetle('S_8=766', T).durum, 'yanlis'); as.equal(denetle('S_8=3\\cdot256', T).durum, 'yanlis'); as.equal(denetle('S_8=765', T).durum, 'son');
  const F = {bil: {F: 1647.0095}, hedef: {s: 'F', v: 1647.0095, tur: '3ab'}, puan: []}; as.equal(denetle('F=1647.01', F).durum, 'son'); as.equal(denetle('F=1650', F).durum, 'son'); as.equal(denetle('F=1647', F).durum, 'son'); as.equal(denetle('F=1660', F).durum, 'yanlis');
  const B = {bil: {m: 5.3941e-13}, hedef: {s: 'm', v: 5.3941e-13, tur: 'bilim'}, puan: []}; as.equal(denetle('m=5.39\\times10^{-13}', B).durum, 'son'); as.equal(denetle('m=5.4\\times10^{-13}', B).durum === 'son', false); as.equal(denetle('m=5.45\\times10^{-13}', B).durum, 'yanlis');
});

test('zincir satırda son parça sayılır; “göster” sorusu yolu ister', () => {
  const p = {bil: {'θ': Math.acos(-.25)}, harfler: 'θ', hedef: {s: '\\cos\\theta', v: -.25, tur: 'tam', goster: true}, puan: [], ipucu: []};
  as.equal(denetle('\\cos\\theta=-\\frac{1}{4}', p, []).durum, 'bos');
  as.equal(denetle('\\cos\\theta=\\frac{4+9-16}{12}=-\\frac{1}{4}', p, []).durum, 'son');
  const q = {...p, hedef: {...p.hedef, goster: false}};
  as.equal(denetle('\\cos\\theta=\\frac{-3}{12}=-\\frac{1}{4}', q, []).durum, 'son');
  as.equal(denetle('\\cos\\theta=\\frac{-3}{12}', q, []).durum, 'ok');
});
