// Uygulamada gezinti: node arac/gez.mjs ad 1280x800@1 "js:…" "bekle:500" "tikla:css" "yaz:metin" "tus:Enter" "cek" …
import {ac} from './cek.mjs';
const [, , ad, boy, ...adim] = process.argv, [, w, h, d] = boy.match(/(\d+)x(\d+)@?([\d.]*)/), o = process.env.OLCEK || '.4';
const {p, hata, kapat} = await ac(`index.html?deneme&o=${o}`, {w: +w, h: +h, d: +(d || 1), ek: process.env.DEPO ? `localStorage.setItem('yedinci-koltuk', ${JSON.stringify(process.env.DEPO)})` : undefined}); let n = 0; const t0 = Date.now();
try { await p.waitForFunction('window.hazir', null, {timeout: 25000});
  for (const a of adim) { const [t, ...r] = a.split(':'), v = r.join(':');
    if (t === 'js') { const c = await p.evaluate(v); if (c !== undefined) console.log(ad, '→', JSON.stringify(c)?.slice(0, 1500)); } else if (t === 'bekle') await p.waitForTimeout(+v); else if (t === 'tikla') await p.locator(v).first().click({timeout: 6000}); else if (t === 'zorla') await p.locator(v).first().dispatchEvent('click'); else if (t === 'yaz') { for (const s of v.split('')) await p.keyboard.type(s); } else if (t === 'tus') await p.keyboard.press(v); else if (t === 'fare') { const [x, y] = v.split(',').map(Number); await p.mouse.move(x, y, {steps: 4}); } else if (t === 'bas') await p.mouse.down(); else if (t === 'birak') await p.mouse.up(); else if (t === 'cek') { await p.screenshot({path: `.gecici/${ad}-${n}.png`, timeout: 45000}); n++; } }
} catch (e) { hata.push(`(${n}. çekimden sonra) ` + String(e).slice(0, 500)); try { await p.screenshot({path: `.gecici/${ad}-hata.png`, timeout: 20000}); } catch { /* yok */ } }
console.log(ad, n, 'kare', ((Date.now() - t0) / 1000).toFixed(1) + ' sn', hata.length ? [...new Set(hata)].slice(0, 6).join('\n') : 'temiz'); await kapat();
