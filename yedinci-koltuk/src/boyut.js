// Yazı boyutu. İki aşamalı: önce bütün ekran büyür (pencere en az 1080×680'lik düzeni taşıdığı sürece),
// kalan büyütme yalnız okunan kâğıtlara verilir (--r); onlar pencereye sığar, içleri kayar.
export const BOYUTLAR = [1, 1.25, 1.5, 2, 2.5, 3];
const EN = 1080, BOY = 680;
/** Pencerenin gerçek boyu ve seçilen oran → ekran büyütmesi z, kâğıt büyütmesi r. %100, pencereye göre ölçeklenir: 4K'da da aynı oranda görünür. */
export function boyutHesap(w, h, sec) {
  const tavan = Math.max(1, Math.min(w / EN, h / BOY)), oto = Math.max(1, Math.min(w / 1440, h / 900)), ist = oto * Math.min(3, Math.max(1, sec || 1)), z = Math.min(ist, tavan);
  return {z: Math.round(z * 1000) / 1000, r: Math.round(ist / z * 1000) / 1000};
}
export function boyutKur(depo) {
  let onceki = ''; const kok = document.documentElement;
  const uygula = () => {
    const a = depo.al().ayar, K = window.koltuk, z0 = K?.buyutme?.() || 1, {z, r} = boyutHesap(innerWidth * z0, innerHeight * z0, a.boyut), im = [z, r, a.koyu, a.sakin].join();
    if (K?.buyut && Math.abs(z0 - z) > .004) K.buyut(z);
    if (im === onceki) return; onceki = im; const s = K?.buyut ? r : r * z; // tarayıcıda ekran büyütmesi yok: hepsi kâğıda
    kok.style.setProperty('--r', s); kok.style.setProperty('--r2', Math.min(s, 1.35)); kok.toggleAttribute('data-buyuk', s > 1.02); kok.toggleAttribute('data-koyu', !!a.koyu);
  };
  uygula(); depo.dinle(uygula); addEventListener('resize', uygula);
}
/** Menüden ve ⌘+ / ⌘− ile bir basamak */
export function boyutAdim(depo, y) {
  const s = depo.al().ayar.boyut || 1, i = BOYUTLAR.findIndex(b => b >= s - .01), n = y === 0 ? 1 : BOYUTLAR[Math.max(0, Math.min(BOYUTLAR.length - 1, i + y))];
  depo.yaz(d => ({ayar: {...d.ayar, boyut: n}})); return n;
}
