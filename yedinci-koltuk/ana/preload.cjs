// Ekran ile ana süreç arasındaki dar kapı: oku, kaydet, yedek al, izinli bağlantıyı tarayıcıda aç, menüden sayfa değiştir.
const {contextBridge, ipcRenderer, webFrame} = require('electron');
contextBridge.exposeInMainWorld('koltuk', {
  oku: () => ipcRenderer.invoke('oku'),
  kaydet: s => ipcRenderer.sendSync('kaydet', s),
  yedekAl: (ad, s) => ipcRenderer.invoke('yedekAl', ad, s),
  baglanti: ad => ipcRenderer.invoke('baglanti', ad),
  menuden: f => { const g = (e, r) => f(r); ipcRenderer.on('git', g); return () => ipcRenderer.removeListener('git', g); },
  buyut: z => { if (z >= .5 && z <= 12) webFrame.setZoomFactor(z); },
  buyutme: () => webFrame.getZoomFactor(),
  mac: process.platform === 'darwin',
});
