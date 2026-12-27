// Yedinci Koltuk, ana süreç: pencere, menü, kayıt dosyası. İnternete çıkmaz.
const {app, BrowserWindow, Menu, protocol, ipcMain, dialog, session, shell, nativeTheme, screen} = require('electron');
const fs = require('fs'), path = require('path'), {pathToFileURL} = require('url');

const KOK = [path.join(__dirname, '..', 'uygulama'), path.join(__dirname, '..', 'cikti', 'uygulama')].find(k => fs.existsSync(path.join(k, 'index.html'))), SEMA = 'koltuk', MAC = process.platform === 'darwin';
app.commandLine.appendSwitch('lang', 'tr');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('force-color-profile', 'srgb');
// Chromium'un kendi arka plan istekleri de kapalı
for (const a of ['disable-component-update', 'disable-background-networking', 'disable-domain-reliability', 'disable-sync', 'no-pings', 'disable-breakpad']) app.commandLine.appendSwitch(a);
if (process.env.KOLTUK_VERI) app.setPath('userData', process.env.KOLTUK_VERI);
if (!app.requestSingleInstanceLock()) app.quit();
protocol.registerSchemesAsPrivileged([{scheme: SEMA, privileges: {standard: true, secure: true, supportFetchAPI: true, stream: true}}]);

/* ---------- kayıt: önce geçici dosyaya, sonra yerine; her günün ilk kaydından önce yedek ---------- */
const DOSYA = () => path.join(app.getPath('userData'), 'koltuk.json'), YEDEK = () => path.join(app.getPath('userData'), 'yedek');
const gecerli = s => { try { const v = JSON.parse(s); return v && typeof v === 'object' && !Array.isArray(v); } catch { return false; } };
function oku() {
  const l = [DOSYA()]; try { l.push(...fs.readdirSync(YEDEK()).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().reverse().map(f => path.join(YEDEK(), f))); } catch { /* yedek yok */ }
  for (const f of l) { try { const s = fs.readFileSync(f, 'utf8'); if (gecerli(s)) return s; if (f === DOSYA()) fs.copyFileSync(f, f + '.bozuk'); } catch { /* sıradaki */ } }
  return null;
}
let yedekGun = null;
function kaydet(s) {
  if (typeof s !== 'string' || s.length > 60e6 || !gecerli(s)) return false; const f = DOSYA(), g = new Date(), gun = `${g.getFullYear()}-${String(g.getMonth() + 1).padStart(2, '0')}-${String(g.getDate()).padStart(2, '0')}`;
  try {
    fs.mkdirSync(path.dirname(f), {recursive: true});
    if (yedekGun !== gun && fs.existsSync(f)) { fs.mkdirSync(YEDEK(), {recursive: true}); const y = path.join(YEDEK(), gun + '.json'); if (!fs.existsSync(y)) fs.copyFileSync(f, y); yedekGun = gun; for (const e of fs.readdirSync(YEDEK()).filter(x => /^\d{4}-\d\d-\d\d\.json$/.test(x)).sort().slice(0, -14)) fs.unlinkSync(path.join(YEDEK(), e)); }
    const g2 = f + '.yeni', d = fs.openSync(g2, 'w'); fs.writeSync(d, s); fs.fsyncSync(d); fs.closeSync(d); fs.renameSync(g2, f); return true;
  } catch (e) { console.error('kayıt', e); return false; }
}
const bizden = e => { try { return new URL(e.senderFrame.url).protocol === SEMA + ':'; } catch { return false; } };
ipcMain.handle('oku', e => bizden(e) ? oku() : null);
ipcMain.on('kaydet', (e, s) => { e.returnValue = bizden(e) ? kaydet(s) : false; });
ipcMain.handle('yedekAl', async (e, ad, s) => {
  if (!bizden(e) || !gecerli(s)) return false; const p = BrowserWindow.fromWebContents(e.sender);
  const r = await dialog.showSaveDialog(p, {title: 'Yedek al', defaultPath: path.join(app.getPath('documents'), path.basename(String(ad))), filters: [{name: 'Yedinci Koltuk yedeği', extensions: ['json']}]});
  if (r.canceled || !r.filePath) return false; try { fs.writeFileSync(r.filePath, s); return true; } catch (h) { dialog.showErrorBox('Yedek kaydedilemedi', String(h.message || h)); return false; }
});

/* ---------- dışarı açılan bağlantılar: yalnız bu liste, sistemin tarayıcısında ---------- */
const BAG = {ornek: 'https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-analysis-and-approaches-specimen-papers-en.pdf', sayfa: 'https://www.ibo.org/programmes/diploma-programme/assessment-and-exams/sample-exam-papers/'};
ipcMain.handle('baglanti', async (e, ad) => { if (!bizden(e) || !Object.hasOwn(BAG, ad)) return false; try { await shell.openExternal(BAG[ad]); return true; } catch { return false; } });

/* ---------- pencere ---------- */
let pen = null;
const DURUM = () => path.join(app.getPath('userData'), 'pencere.json');
function pencere() {
  let d = {}; try { d = JSON.parse(fs.readFileSync(DURUM(), 'utf8')); } catch { /* ilk açılış */ }
  const a = screen.getPrimaryDisplay().workArea, en = Math.min(1440, a.width), boy = Math.min(900, a.height), icinde = d.x != null && screen.getAllDisplays().some(q => d.x >= q.workArea.x - 40 && d.y >= q.workArea.y - 40 && d.x < q.workArea.x + q.workArea.width - 200 && d.y < q.workArea.y + q.workArea.height - 200);
  pen = new BrowserWindow({width: d.w || en, height: d.h || boy, ...(icinde ? {x: d.x, y: d.y} : {}), minWidth: 1080, minHeight: 680, show: false, backgroundColor: '#07040b', title: 'Yedinci Koltuk', titleBarStyle: MAC ? 'hiddenInset' : 'default', trafficLightPosition: {x: 14, y: 13}, fullscreenable: true, autoHideMenuBar: true,
    webPreferences: {preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, backgroundThrottling: true, devTools: !app.isPackaged}});
  if (d.tam) pen.setFullScreen(true); pen.once('ready-to-show', () => pen.show());
  let z = null; const yaz = () => { clearTimeout(z); z = setTimeout(() => { if (!pen || pen.isDestroyed()) return; const b = pen.getNormalBounds(); try { fs.writeFileSync(DURUM(), JSON.stringify({x: b.x, y: b.y, w: b.width, h: b.height, tam: pen.isFullScreen()})); } catch { /* önemsiz */ } }, 400); };
  for (const o of ['resize', 'move', 'enter-full-screen', 'leave-full-screen']) pen.on(o, yaz);
  pen.on('closed', () => { pen = null; });
  pen.webContents.on('will-navigate', (e, u) => { if (!u.startsWith(SEMA + '://')) e.preventDefault(); });
  pen.webContents.setWindowOpenHandler(() => ({action: 'deny'}));
  pen.webContents.on('render-process-gone', (e, d2) => { if (d2.reason === 'clean-exit' || !pen) return; const s = dialog.showMessageBoxSync(pen, {type: 'warning', message: 'Ekran beklenmedik biçimde kapandı.', detail: 'Kaydın duruyor. Yeniden açayım mı?', buttons: ['Yeniden aç', 'Kapat'], defaultId: 0}); if (s === 0) pen.reload(); else app.quit(); });
  pen.loadURL(SEMA + '://uygulama/index.html' + (process.env.KOLTUK_SORGU || ''));
}
/** Menüden uygulamaya: sayfa değiştir */
const git = r => () => { if (!pen) pencere(); else pen.webContents.send('git', r); };
function menu() {
  const ay = {label: 'Ayarlar…', accelerator: 'CmdOrCtrl+,', click: git('ayar')};
  const T = [
    ...(MAC ? [{label: 'Yedinci Koltuk', submenu: [{role: 'about', label: 'Yedinci Koltuk Hakkında'}, {type: 'separator'}, ay, {type: 'separator'}, {role: 'hide', label: 'Yedinci Koltuk’u Gizle'}, {role: 'hideOthers', label: 'Diğerlerini Gizle'}, {role: 'unhide', label: 'Tümünü Göster'}, {type: 'separator'}, {role: 'quit', label: 'Yedinci Koltuk’tan Çık'}]}] : [{label: 'Dosya', submenu: [ay, {role: 'quit', label: 'Çık'}]}]),
    {label: 'Düzen', submenu: [{role: 'undo', label: 'Geri Al'}, {role: 'redo', label: 'Yinele'}, {type: 'separator'}, {role: 'cut', label: 'Kes'}, {role: 'copy', label: 'Kopyala'}, {role: 'paste', label: 'Yapıştır'}, {role: 'selectAll', label: 'Tümünü Seç'}]},
    {label: 'Git', submenu: [{label: 'Harita', accelerator: 'CmdOrCtrl+1', click: git('kure')}, {label: 'Pasaport', accelerator: 'CmdOrCtrl+2', click: git('pasaport')}, {label: 'Kitapçık', accelerator: 'CmdOrCtrl+3', click: git('kitapcik')}, {label: 'Dişli Odası', accelerator: 'CmdOrCtrl+4', click: git('disli')}, {label: 'VAR Odası', accelerator: 'CmdOrCtrl+5', click: git('var')}, {label: 'Telgraf', accelerator: 'CmdOrCtrl+6', click: git('telgraf')}, {label: '7 Radarı', accelerator: 'CmdOrCtrl+7', click: git('radar')}, {label: 'Kasa', accelerator: 'CmdOrCtrl+8', click: git('soygun')}, {label: 'Sınav Salonu', accelerator: 'CmdOrCtrl+9', click: git('sinav')}]},
    {label: 'Görüntü', submenu: [{role: 'togglefullscreen', label: 'Tam Ekran'}, {type: 'separator'}, {label: 'Yazıyı Büyüt', accelerator: 'CmdOrCtrl+Plus', click: git({boyut: 1})}, {label: 'Yazıyı Büyüt', accelerator: 'CmdOrCtrl+=', visible: false, acceleratorWorksWhenHidden: true, click: git({boyut: 1})}, {label: 'Yazıyı Küçült', accelerator: 'CmdOrCtrl+-', click: git({boyut: -1})}, {label: 'Yazıyı Sıfırla', accelerator: 'CmdOrCtrl+0', click: git({boyut: 0})}, ...(app.isPackaged ? [] : [{type: 'separator'}, {role: 'reload', label: 'Yeniden Yükle'}, {role: 'toggleDevTools', label: 'Geliştirici'}])]},
    {label: 'Pencere', role: 'window', submenu: [{role: 'minimize', label: 'Küçült'}, {role: 'zoom', label: 'Yakınlaştır'}, {role: 'close', label: 'Kapat'}]},
    {label: 'Yardım', role: 'help', submenu: [{label: 'Kayıt Klasörünü Göster', click: () => { const f = DOSYA(); if (fs.existsSync(f)) shell.showItemInFolder(f); else shell.openPath(app.getPath('userData')); }}]}];
  Menu.setApplicationMenu(Menu.buildFromTemplate(T));
}

const TUR = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.ttf': 'font/ttf', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml'};
app.whenReady().then(() => {
  nativeTheme.themeSource = 'dark';
  app.setAboutPanelOptions({applicationName: 'Yedinci Koltuk', applicationVersion: app.getVersion(), version: '', copyright: 'IB Matematik AA SL, Kasım 2027. Kurgu bir masa, gerçek sorular.'});
  protocol.handle(SEMA, async i => {
    const u = new URL(i.url); if (u.host !== 'uygulama') return new Response('yok', {status: 404});
    const y = path.normalize(path.join(KOK, decodeURIComponent(u.pathname))); if (y !== KOK && !y.startsWith(KOK + path.sep)) return new Response('yok', {status: 403});
    try { const b = await fs.promises.readFile(y); return new Response(b, {headers: {'content-type': TUR[path.extname(y)] || 'application/octet-stream', 'cache-control': 'no-cache'}}); } catch { return new Response('yok', {status: 404}); }
  });
  // dışarıya hiçbir istek çıkmaz, hiçbir izin verilmez
  session.defaultSession.setSpellCheckerEnabled(false); if (!MAC) session.defaultSession.setSpellCheckerLanguages([]);
  session.defaultSession.webRequest.onBeforeRequest((d, f) => f({cancel: /^(https?|wss?|ftp):/i.test(d.url)}));
  session.defaultSession.setPermissionRequestHandler((w, izin, f) => f(['fullscreen', 'clipboard-sanitized-write'].includes(izin)));
  menu(); pencere();
  app.on('activate', () => { if (!pen) pencere(); });
});
app.on('second-instance', () => { if (pen) { if (pen.isMinimized()) pen.restore(); pen.focus(); } });
app.on('window-all-closed', () => app.quit());
