// "BARANCA RAPOR": seans sonucunu, ders oturumlarında kullanılan biçimde metne döker
const tr = (x, b = 0) => Number(x).toLocaleString('tr-TR', {maximumFractionDigits: b});
const BOL = ['Sayı ve cebir', 'Fonksiyonlar', 'Geometri ve trigonometri', 'İstatistik ve olasılık', 'Analiz', 'Hız', 'Sınav'];
/** L: [{tur, ad, bolum, ok, ip, sn, tahmin, kod}] */
export function raporMetni({L, tur, sn, kurtarilan = 0}) {
  const n = L.length, ok = L.filter(x => x.ok).length, ks = [...new Set(L.map(x => BOL[x.bolum] || x.bolum))].join(', '), s = ['BARANCA RAPOR', `Tarih: ${new Date().toLocaleDateString('tr-TR')} | Tür: ${tur} | Konu: Matematik AA SL (${ks}) | Tahmin: - | Skor: ${ok}/${n}`, `Kurtarılan: ${kurtarilan} | İpucu: ${L.filter(x => x.ip).length} | Emin değilim: 0 | Süre: ${tr(sn / 60, 1)} dk`, 'No | Bölüm | Soru | Tür | Sonuç | Seçim | Kod | İpucu | Emin? | sn'];
  L.forEach((x, i) => s.push([i + 1, BOL[x.bolum] || x.bolum, x.ad, x.tur, x.ok ? 'D' : 'Y', x.secim || '-', x.kod || '-', x.ip ? 1 : 0, '-', Math.round(x.sn || 0)].join(' | '))); return s.join('\n');
}
export async function panoya(t) { try { await navigator.clipboard.writeText(t); return true; } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); let o = false; try { o = document.execCommand('copy'); } catch { o = false; } a.remove(); return o; } }
