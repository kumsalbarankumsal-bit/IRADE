// Türkçe Q'da ^ ölü tuştur: bileşik giriş (composition) MathLive'da ne oluyor?
import {ac} from './cek.mjs'; import {onar} from '../src/mat/tus.js';
const {p, hata, kapat} = await ac('index.html?deneme&o=.2', {w: 1280, h: 800, d: 1}); await p.waitForFunction('window.hazir', null, {timeout: 25000}); await p.evaluate(`depo.yaz({vaka: {'1.2': {adim: 8}}}); git({ad: 'vaka', kod: '1.2'}); undefined`); await p.waitForSelector('math-field', {timeout: 15000}); await p.waitForTimeout(900);
const s = await p.context().newCDPSession(p), v = () => p.evaluate(`document.querySelector('math-field').value`), sil = () => p.evaluate(`(m => { m.value = ''; m.focus(); })(document.querySelector('math-field'))`);
const olu = async d => { await s.send('Input.imeSetComposition', {text: '^', selectionStart: 1, selectionEnd: 1}); await s.send('Input.insertText', {text: '^' + d}); };
await sil(); await p.keyboard.type('10'); await olu('1'); await p.keyboard.type('4*3+x'); await olu('2'); await p.keyboard.type('=5'); console.log(await v(), '→', onar(await v()));
await sil(); await p.keyboard.type('2*3'); await olu('('); await p.keyboard.type('n-1)=8'); console.log(await v());
await sil(); await p.keyboard.type('10'); await olu('-'); await p.keyboard.type('13'); console.log(await v());
await sil(); await p.keyboard.type('r'); await olu('n'); await p.keyboard.type('-1=3'); console.log(await v()); await sil(); await p.keyboard.type('u_1'); await olu('2'); await p.keyboard.type('=4'); console.log(await v()); await sil(); await p.keyboard.type('F=1000(1+0,05/12)'); await olu('('); await p.keyboard.type('12*10)=1647'); console.log(await v()); console.log(hata.length ? hata : 'temiz'); await kapat();
