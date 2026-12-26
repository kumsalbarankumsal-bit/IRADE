// İkinci, üçüncü, dördüncü ve beşinci sezonun kasaları. Her biri 12 puanlık, beş parçalı bir Section B sorusu.
import {rng} from '../formup/lib/util.js';
import {tuzakGecer} from './sorular.js';
import {tam, sec, M, A, c, eksi, art, cok, fE, tersE} from './kur.js';
const son = A('son', 'sonuç');
const bagla = (P, V) => P.map((p, i) => ({...p, konu: V[i], tuzak: (p.tuzak || []).filter(t => tuzakGecer(t, p))}));

/* ---------- 2: parantezler ---------- */
const V2 = ['2.6', '2.6', '2.7', '2.11', '2.5'];
function kasa2(tohum) {
  const r = rng(tohum), h = tam(r, 2, 5), n = tam(r, 2, 4), C = h * h - n * n, p = h - n, q = h + n, m = sec(r, [2, 4, -2]), F = x => (x - h) ** 2 - n * n;
  const u = tam(r, 1, h - 1), v = n * n + tam(r, 1, 4), G = x => F(x + u) + v, K = [1, -2 * (h - u), (h - u) ** 2 - n * n + v];
  // Teğet: x² − (2h + m)x + C − k = 0 ve (2h + m)² − 4(C − k) = 0
  const B = 2 * h + m, k = C - B * B / 4, X = [-n * n + .8, -n * n + 2.6, -n * n + 5.1], kural = cok([1, -2 * h, C]), sabit = C ? art(C) : '';
  return {tohum, hm: false, konu: '2.6', puanTop: 12, giris: {
    en: `Let $f(x)=${kural}$, for $x\\in\\mathbb{R}$.`, tr: `$x\\in\\mathbb{R}$ için $f(x)=${kural}$ olsun.`}, parca: bagla([
    {en: `Show that $f(x)=(x-${h})^2-${n * n}$.`, tr: `$f(x)=(x-${h})^2-${n * n}$ olduğunu göster.`, bil: fE(F), harfler: 'x, f', hedef: {tur: 'ifade', s: 'f(x)', tex: `(x-${h})^2-${n * n}`, ya: [kural], esnek: 1, goster: true}, puan: [M('yol', 'kareye tamamlamak'), A('son', 'verilen sonuca varmak')],
      ipucu: ['“Show that”: sonuç belli, puan yolda. x’in önündeki sayının yarısı kaç?', `$(x-${h})^2$ açılınca fazladan ${h * h} geliyor. Onu geri çıkar.`, `$f(x)=(x-${h})^2-${h * h}${sabit}$`],
      cozum: [c(`f(x)=x^2-${2 * h}x+${h * h}-${h * h}${sabit}`, `Yarısının karesi, ${h * h}, eklendi ve çıkarıldı.`), c(`f(x)=(x-${h})^2-${n * n}`, 'İlk üç terim tam kare. Kalan sabitler toplandı.')]},
    {en: 'Solve the equation $f(x)=0$.', tr: '$f(x)=0$ denklemini çöz.', bil: x => ({x, f: F}), harfler: 'x, f', hedef: {tur: 'kokler', s: 'x', v: [p, q]}, puan: [M('yol', 'çözüm yolu'), A({kok: p}, 'bir kök'), A({kok: q}, 'öbür kök')],
      ipucu: ['Az önce gösterdiğin biçimi kullan.', `$(x-${h})^2=${n * n}$`, `Karekökün iki cevabı var: $x-${h}=\\pm${n}$`],
      cozum: [c(`(x-${h})^2=${n * n}`, 'Tepe biçimi sıfıra eşitlendi.'), c(`x-${h}=\\pm${n}`, 'Karekökün iki işareti var.'), c(`x=${p},\\ x=${q}`, 'İki kök.')]},
    {en: `The line $y=${m}x+k$ is a tangent to the graph of $f$. Find the value of $k$.`, tr: `$y=${m}x+k$ doğrusu $f$ grafiğine teğet. $k$ değerini bul.`, bil: {k, 'Δ': 0, x: B / 2, y: m * B / 2 + k, f: F}, harfler: 'k, x, Δ', hedef: {s: 'k', v: k, tur: 'tam'}, puan: [M('yol', 'ikisini eşitlemek'), A(z => JSON.stringify(z).includes('"k"') && !JSON.stringify(z).includes('"x"'), 'yalnız k kalan denklem'), son],
      ipucu: ['Teğet: tek kesişim. Eşitle, hepsini bir tarafa topla.', `$${cok([1, -B, 0])}${sabit}-k=0$`, `$\\Delta=(${-B})^2-4\\cdot1\\cdot(${C}-k)=0$`], tuzak: [{v: -k, m: 'k karşıya geçerken işareti değişiyor: sabit terim ' + `${eksi(C).replace('-', '−')} − k.`, tur: 'isaret'}],
      cozum: [c(`${kural}=${m}x+k`, 'Teğet noktasında iki yükseklik aynı.'), c(`(${-B})^2-4\\cdot1\\cdot\\left(${C}-k\\right)=0`, `Bir tarafa toplayınca a = 1, b = −${B}, c = ${String(C).replace('-', '−')} − k. Teğet: diskriminant sıfır.`), c(`k=${eksi(k)}`, `4k = ${String(4 * C - B * B).replace('-', '−')}.`)]},
    {en: `The graph of $f$ is translated ${u} unit${u > 1 ? 's' : ''} to the left and ${v} units up to give the graph of $g$. Find $g(x)$ in the form $x^2+bx+c$.`, tr: `$f$ grafiği ${u} birim sola, ${v} birim yukarı kaydırılınca $g$ grafiği oluyor. $g(x)$’i $x^2+bx+c$ biçiminde bul.`, bil: fE(G, {f: F, g: G}), harfler: 'x, f, g', hedef: {tur: 'ifade', s: 'g(x)', tex: cok(K), esnek: 1, kosul: z => !JSON.stringify(z).includes('"par"'), kosulM: 'Doğru. Şimdi kareyi aç: x² + bx + c biçimi isteniyor.'}, puan: [M('yol', 'dönüşümü yazmak'), son],
      ipucu: ['Sola kaymak içeriye artı yazılır.', `$g(x)=f(x+${u})+${v}$. Tepe biçimini kullan, daha kısa.`, `$g(x)=(x${art(u - h)})^2-${n * n}+${v}$`], tuzak: [{tex: cok([1, -2 * (h + u), (h + u) ** 2 - n * n + v]), m: 'Bu sağa kaydırılmış hâli. Sola gitmek için x yerine x + a yazılır.', tur: 'ic'}],
      cozum: [c(`g(x)=f(x+${u})+${v}`, 'Sola gitmek içeriye artı, yukarı çıkmak dışarıya artı.'), c(`g(x)=(x${art(u - h)})^2-${n * n}+${v}`, 'Tepe biçiminde x yerine x + ' + u + '.'), c(`g(x)=${cok(K)}`, 'Kare açıldı, sabitler toplandı.')]},
    {en: `The domain of $f$ is now restricted to $x\\ge${h}$. Find $f^{-1}(x)$.`, tr: `$f$’nin tanım kümesi artık $x\\ge${h}$ ile sınırlı. $f^{-1}(x)$’i bul.`, ...tersE(F, x => h + Math.sqrt(x + n * n), X), harfler: 'x, y, f, f⁻¹', hedef: {tur: 'ifade', s: 'f^{-1}(x)', tex: `\\sqrt{x+${n * n}}+${h}`, esnek: 2}, puan: [M('yol', 'x ile y’yi değiştirmek'), son],
      ipucu: ['Tepe biçiminden başla: x orada bir kez geçiyor.', `$x=(y-${h})^2-${n * n}$`, `$y\\ge${h}$ olduğu için karekökün artısı alınır.`], tuzak: [{tex: `${h}-\\sqrt{x+${n * n}}`, m: `Kökün eksisi, ${h}’den küçük değerler verir. Tanım kümesi x ≥ ${h} olduğu için artısı alınır.`, tur: 'isaret'}],
      cozum: [c(`x=(y-${h})^2-${n * n}`, 'x ile y yer değiştirdi.'), c(`x+${n * n}=(y-${h})^2`, 'Sabit karşıya geçti.'), c(`f^{-1}(x)=\\sqrt{x+${n * n}}+${h}`, `Karekök alındı, ${h} geri eklendi.`)]}], V2)};
}
export const KASA2 = {halka: [['Göster ki', 'tepe biçimi'], ['Kökler', 'ikinci derece'], ['Teğet', 'diskriminant'], ['Kaydırma', 'dönüşümler'], ['Geri dönüş', 'ters fonksiyon']], vize: V2, soru: kasa2,
  giris: 'Gece yarısı. Bay Yuvarlak’ın ikinci kasası, şifre malikânesinin altında.', kapi: 'On bir şehirden çalınan bütün kapanış parantezleri burada.', mektup: 'Açtığın her parantezi kapatıyorsun, stajyer. Bîrûnî’nin kulesinde hava daha ince. B. Y.', eksik: 'Son iki halka dönüşüm ile ters fonksiyon istiyor.', yolcu: 'Parantezleri yolcula', yer: 'Bletchley, kasa'};
export const KASA3 = null, KASA4 = null, KASA5 = null;
