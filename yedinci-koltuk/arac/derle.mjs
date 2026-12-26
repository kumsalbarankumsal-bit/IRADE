import {build, context} from 'esbuild'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const K = path.dirname(path.dirname(fileURLToPath(import.meta.url))), CIK = K + '/cikti/uygulama', izle = process.argv.includes('--izle'), gel = izle || process.argv.includes('--gelistir');
fs.rmSync(CIK, {recursive: true, force: true}); fs.mkdirSync(CIK, {recursive: true});
const ay = {entryPoints: {uygulama: K + '/src/giris.jsx', ...(gel ? {dene: K + '/src/dene.js'} : {})}, bundle: true, outdir: CIK, format: 'esm', splitting: false, target: 'chrome140', jsx: 'automatic', minify: !gel, sourcemap: false, define: {'process.env.NODE_ENV': gel ? '"development"' : '"production"'},
  loader: {'.png': 'file', '.woff2': 'file', '.woff': 'dataurl', '.ttf': 'empty', '.svg': 'text', '.jpg': 'file', '.webp': 'file'}, assetNames: 'v/[name]-[hash]', legalComments: 'none', logLevel: 'warning', metafile: true};
const kok = f => fs.existsSync(f); if (!kok(ay.entryPoints.uygulama)) delete ay.entryPoints.uygulama; if (gel && !kok(K + '/src/dene.js')) delete ay.entryPoints.dene;
fs.writeFileSync(CIK + '/index.html', fs.existsSync(K + '/src/index.html') ? fs.readFileSync(K + '/src/index.html') : '');
fs.writeFileSync(CIK + '/dene.html', '<!doctype html><meta charset=utf-8><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}canvas{position:fixed;inset:0;width:100%;height:100%}</style><canvas id=t></canvas><script type=module src=dene.js></script>');
fs.cpSync(K + '/node_modules/mathlive/fonts', CIK + '/v/mathlive', {recursive: true});
const r = await build(ay); const b = Object.entries(r.metafile.outputs).map(([k, v]) => [path.basename(k), Math.round(v.bytes / 1024)]).filter(x => x[1] > 60); console.log('derlendi', b.map(x => x.join(' ') + ' KB').join(' | '));
