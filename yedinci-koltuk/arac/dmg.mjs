// Mac paketleri: node arac/dmg.mjs <araçlar klasörü> [arm64 x64]. Önce "node arac/derle.mjs" (geliştirme yapısı değil).
// Araçlar klasöründe: vn/ (python ortamı: numpy scipy pillow ds_store mac_alias), rcodesign, e-darwin-<mimari>.zip
import {spawn} from 'child_process'; import fs from 'fs'; import path from 'path';
const P = new URL('..', import.meta.url).pathname.replace(/\/$/, ''), [, , A, ...m] = process.argv, py = path.join(A, 'vn/bin/python'), V = path.join(P, 'varlik/mac'), mim = m.length ? m : ['arm64', 'x64'];
const kos = (k, a) => new Promise((ok, no) => { const c = spawn(k, a, {stdio: 'inherit'}); c.on('exit', s => s ? no(new Error(a[0] + ' çıkış ' + s)) : ok()); });
if (!fs.existsSync(path.join(V, 'koltuk.icns')) || !fs.existsSync(path.join(V, 'arka.tiff'))) {
  const c = path.join(A, 'cizim'), S = path.join(P, 'arac/mac/simge.py'); fs.mkdirSync(c, {recursive: true}); fs.mkdirSync(V, {recursive: true});
  await Promise.all([kos(py, [S, c, 'buyuk']), kos(py, [S, c, 'kucuk']), kos(py, [path.join(P, 'arac/mac/arka.py'), path.join(c, 'zemin.png')])]);
  await kos('node', [path.join(P, 'arac/mac/arka.mjs'), path.join(c, 'zemin.png'), path.join(c, 'arka2x.png')]); await kos(py, [S, c, 'icns', 'tiff']); for (const f of ['koltuk.icns', 'arka.tiff']) fs.copyFileSync(path.join(c, f), path.join(V, f));
}
const s = JSON.parse(fs.readFileSync(path.join(P, 'package.json'))).version, D = path.join(P, 'cikti/dmg'); fs.mkdirSync(D, {recursive: true});
await Promise.all(mim.map(a => kos(py, ['-I', path.join(P, 'arac/mac/paket.py'), '--zip', path.join(A, `e-darwin-${a}.zip`), '--proje', P, '--rcodesign', path.join(A, 'rcodesign'), '--isler', path.join(A, 'is-' + a), '--cikti', path.join(D, `Yedinci-Koltuk-${s}-${a === 'arm64' ? 'Apple-Silicon' : 'Intel'}.dmg`), '--isci', String(Math.max(1, Math.floor(4 / mim.length)))])));
