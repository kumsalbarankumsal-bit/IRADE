// Natural Earth sınırları + nüfusu 15 binin üstündeki şehirler → python'a ara veri
import fs from 'fs'; import {createRequire} from 'module'; import {feature, mesh} from 'topojson-client';
const r = createRequire(import.meta.url);
const kara = r('world-atlas/land-50m.json'), ulke = r('world-atlas/countries-50m.json');
const k = feature(kara, kara.objects.land), s = mesh(ulke, ulke.objects.countries, (a, b) => a !== b);
const halka = []; for (const f of k.features) { const g = f.geometry; const P = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; for (const p of P) halka.push(p); }
const sehir = r('all-the-cities').filter(c => c.population > 15000).map(c => [+c.loc.coordinates[0].toFixed(3), +c.loc.coordinates[1].toFixed(3), c.population]).sort((a, b) => b[2] - a[2]);
fs.writeFileSync('.gecici/dunya.json', JSON.stringify({halka, sinir: s.coordinates, sehir}));
console.log('halka', halka.length, 'sınır', s.coordinates.length, 'şehir', sehir.length);
