// Kasa soygununu baştan sona oynar: her parçanın çözüm satırlarını alana yazar
import {spawnSync} from 'node:child_process';
import {KASA} from '../src/veri/kasa.js'; import {VAKALAR} from '../src/veri/vakalar.js';
const [ad = 'ks', parca = '5', sezon = '1'] = process.argv.slice(2), n = +parca, sz = +sezon - 1, t = 2, tohum = (t * 2654435761 >>> 0) % 1000003 + 1, q = KASA[sz].soru(tohum), a = [];
const yaz = s => { a.push('js:(()=>{const f=[...document.querySelectorAll("math-field")].at(-1);f.value=' + JSON.stringify(s) + ';f.focus()})();undefined', 'tus:Enter', 'bekle:260'); };
a.push("js:git('soygun');undefined", 'bekle:3000', 'cek', 'tikla:.dip .dg.bas', 'bekle:900', 'cek', 'tus:Enter', 'bekle:500', 'tus:Enter', 'bekle:500', 'tus:Enter', 'bekle:2300', 'cek');
q.parca.slice(0, n).forEach((p, i) => { p.cozum.forEach(s => yaz(s.t)); a.push('bekle:1500'); if (i === 0 || (i === n - 1)) a.push('cek'); a.push('bekle:1400'); });
if (n === 5) a.push('bekle:5200', 'cek', 'bekle:3600', 'cek', 'bekle:6500', 'cek', 'tikla:.dip .dg.bas', 'bekle:3600', 'cek'); else a.push('bekle:2600', 'cek');
const hep = VAKALAR.filter(x => x.sezon === sz).map(x => x.kod), v = Object.fromEntries((n === 5 ? hep : hep.filter(k => !KASA[sz].vize.slice(n).includes(k))).map(k => [k, {bitti: 1766000000000}]));
const r = spawnSync('node', ['arac/gez.mjs', ad, '1280x800', ...a], {env: {...process.env, DEPO: JSON.stringify({tanitim: 'x', kur: {ad: 'Baran', not: 4}, vaka: v, sezon: sz})}, encoding: 'utf8', timeout: 150000});
console.log(r.stdout.split('\n').slice(-3).join('\n'), r.stderr.slice(-600));
