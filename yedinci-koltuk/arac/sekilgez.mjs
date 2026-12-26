// Sınav şekillerini tek sayfada çeker: node arac/sekilgez.mjs 3. [örnek] [sütun] [atla] [m|hep] → .gecici/sk-3.png
import {ac} from './cek.mjs';
const [, , on = '3.', n = '1', s = '5', d = '0', ek = ''] = process.argv, {p, hata, kapat} = await ac(`sekil.html?on=${on}&n=${n}&s=${s}&d=${d}${ek ? '&' + ek : ''}`, {w: 1600, h: 1000, d: 1});
try { await p.waitForFunction('window.hazir', null, {timeout: 30000}); await p.screenshot({path: `.gecici/sk-${on.replace(/\.$/, '')}.png`, fullPage: true, timeout: 40000}); } catch (e) { hata.push(String(e).slice(0, 500)); }
console.log(on, hata.length ? [...new Set(hata)].slice(0, 5).join('\n') : 'temiz'); await kapat();
