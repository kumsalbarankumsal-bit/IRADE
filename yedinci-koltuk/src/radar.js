// 7 Radarı: gerçek cevaplardan sınav tahmini. Bilmediğini saklamaz, aralık verir.
import {SEHIRLER} from './veri/sehirler.js';
export const SAAT = [19, 21, 25, 27, 28]; // öğretim saatleri; sınavdaki ağırlığın yaklaşığı
export const SINIR = [[7, 80], [6, 67], [5, 53], [4, 37], [3, 24], [2, 12], [1, 0]]; // Kasım 2024 sınırları (3–2 yaklaşık)
const ONCUL = {1: .14, 2: .22, 3: .32, 4: .44, 5: .57, 6: .70, 7: .82}, BAS = 2.2;
const AD = [9, 11, 8, 12, 11];
/** @returns {{toplam,alt,ust,not,konu:[{kod,p,n,ag}],olculen,puanKayip,ia}} */
export function radar(d, t = Date.now()) {
  const p0 = ONCUL[d.kur?.not] ?? .3; let or = 0, vr = 0, ol = 0; const konu = SEHIRLER.map(s => {
    const k = d.kanit[s.kod], ag = SAAT[s.alan] / 120 / AD[s.alan], f = k ? Math.pow(.5, (t - k.son) / 864e5 / 90) : 0, a = p0 * BAS + (k ? k.a * f : 0), b = (1 - p0) * BAS + (k ? k.b * f : 0), n = a + b, p = a / n, v = p * (1 - p) / (n + 1);
    or += ag * p; vr += ag * ag * v; const kn = k ? k.a * f + k.b * f : 0; if (kn >= 2) ol++; return {kod: s.kod, p, n: kn, ag}; });
  const ia = d.kur?.ia ?? 13, ortak = .085 * (1 - Math.min(.75, ol / 51)), ss = Math.sqrt(vr + ortak * ortak), kagit = or * 80, top = kagit + ia, h = 1.28 * ss * 80;
  return {toplam: top, alt: Math.max(0, top - h), ust: Math.min(100, top + h), not: notu(top), notAlt: notu(top - h), notUst: notu(top + h), konu, olculen: ol, kayip: 160 * (1 - or), izin: 2 * ia, ia, kagit};
}
export const notu = v => (SINIR.find(x => v >= x[1]) || [1])[0];
/** Tek puanın en ucuz olduğu yer: ağırlık × açık × ölçülmemişlik */
export const firsat = R => [...R.konu].map(k => ({...k, deger: k.ag * (1 - k.p) * 160})).sort((a, b) => b.deger - a.deger);
export const kalanGun = (t = Date.now()) => Math.max(0, Math.ceil((Date.UTC(2027, 10, 8) - t) / 864e5));
/** IA teslimine kalan gün; tarih girilmediyse 0 */
export const iaGun = (d, t = Date.now()) => d.kur?.iaT ? Math.max(0, Math.ceil((new Date(d.kur.iaT + 'T18:00') - t) / 864e5)) : 0;
export const PASAPORT = n => n >= 7 ? ['siyah', '#14161d', 'Büyükelçi'] : n >= 6 ? ['yeşil', '#123c2f', 'Müsteşar'] : n >= 5 ? ['yeşil', '#1d5240', 'Başkâtip'] : n >= 4 ? ['gri', '#4a4f58', 'Kâtip'] : n >= 3 ? ['gri', '#5a5c60', 'Ataşe'] : ['bordo', '#5a0f27', 'Stajyer'];
