// Ekran ile ana süreç arasındaki dar kapı: oku, kaydet, yedek al, menüden sayfa değiştir.
const {contextBridge, ipcRenderer} = require('electron');
contextBridge.exposeInMainWorld('koltuk', {
  oku: () => ipcRenderer.invoke('oku'),
  kaydet: s => ipcRenderer.sendSync('kaydet', s),
  yedekAl: (ad, s) => ipcRenderer.invoke('yedekAl', ad, s),
  menuden: f => { const g = (e, r) => f(r); ipcRenderer.on('git', g); return () => ipcRenderer.removeListener('git', g); },
  mac: process.platform === 'darwin',
});
