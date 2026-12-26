// Kasa soygununu baştan sona oynar: her parçanın çözüm satırlarını alana yazar
import {spawnSync} from 'node:child_process';
import {kasaSoru} from '../src/veri/kasa.js';
const [ad = 'ks', parca = '5', bak = 'hepsi'] = process.argv.slice(2), n = +parca, t = 2, tohum = (t * 2654435761 >>> 0) % 1000003 + 1, q = kasaSoru(tohum), a = [];
const yaz = s => { a.push('js:(()=>{const f=[...document.querySelectorAll("math-field")].at(-1);f.value=' + JSON.stringify(s) + ';f.focus()})();undefined', 'tus:Enter', 'bekle:260'); };
a.push("js:git('soygun');undefined", 'bekle:3000', 'cek', 'tikla:.dip .dg.bas', 'bekle:900', 'cek', 'tus:Enter', 'bekle:500', 'tus:Enter', 'bekle:500', 'tus:Enter', 'bekle:2300', 'cek');
q.parca.slice(0, n).forEach((p, i) => { p.cozum.forEach(s => yaz(s.t)); a.push('bekle:1500'); if (i === 0 || (i === n - 1)) a.push('cek'); a.push('bekle:1400'); });
if (n === 5) a.push('bekle:5200', 'cek', 'bekle:3600', 'cek', 'bekle:6500', 'cek', 'tikla:.dip .dg.bas', 'bekle:3600', 'cek'); else a.push('bekle:2600', 'cek');
const v = Object.fromEntries((n === 5 ? ['1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '1.7', '1.8', '1.9'] : ['1.1', '1.2', '1.3', '1.4']).map(k => [k, {bitti: 1766000000000}]));
const r = spawnSync('node', ['arac/gez.mjs', ad, '1280x800', ...a], {env: {...process.env, DEPO: JSON.stringify({kur: {ad: 'Baran', not: 4}, vaka: v})}, encoding: 'utf8', timeout: 150000});
console.log(r.stdout.split('\n').slice(-3).join('\n'), r.stderr.slice(-600));
