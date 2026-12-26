// Bir şehrin sahnesini arayüzsüz dener: node arac/sahnegez.mjs 2.1 "a.ayar({m:1})" "a.bak('ust',.01)" …  → .gecici/sg-2.1.png  (kod "a" ile api'yi, "R" ile kamerayı görür)
import {ac} from './cek.mjs'; import {execFileSync} from 'node:child_process';
const [, , kod, ...L] = process.argv, [w, h] = (process.env.BOY || '960x600').split('x').map(Number), sut = process.env.SUT || '2', {p, hata, kapat} = await ac(`dene.html?s=${kod}`, {w, h, d: 1}), f = [];
try { await p.waitForFunction('window.hazir', null, {timeout: 40000}); await p.waitForTimeout(250);
  for (const [i, js] of (L.length ? L : ['0']).entries()) { await p.evaluate(`(async () => { const a = m.sahne.api, R = m.sahne.rig, s = m.sahne; ${process.env.PANEL ? 'R.kes({x: -.2, z: 1.24});' : ''} ${js}; })()`); await p.waitForTimeout(+(process.env.BEKLE || 120)); await p.evaluate(async n => { for (let i = 0; i < n; i++) { window.kare(.05); await new Promise(r => setTimeout(r, 12)); } }, +(process.env.KARE || 6)); const y = `.gecici/sg-${kod}-${i}.png`; await p.screenshot({path: y, timeout: 40000}); f.push(y); }
  const cikti = await p.evaluate('window.__yaz'); if (cikti != null) console.log(typeof cikti === 'string' ? cikti : JSON.stringify(cikti));
} catch (e) { hata.push(String(e).slice(0, 700)); }
console.log(kod, f.length, 'kare', hata.length ? [...new Set(hata)].slice(0, 4).join('\n') : 'temiz'); await kapat(); if (f.length) execFileSync('python3', ['arac/mont.py', `.gecici/sg-${kod}.png`, sut, String(process.env.EN || 1000), ...f]);
