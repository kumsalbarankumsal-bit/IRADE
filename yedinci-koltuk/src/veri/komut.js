// Sınavın dili: soru kökündeki İngilizce komut senden tam olarak ne istiyor? Açıklamalar kendi sözlerimiz.
/** [İngilizce, Türkçe, ne ister, işlem, arama, kendi örneğimiz] · işlem: yok, yol, hepsi, cumle, cizim */
export const KOMUT = [
  ['Write down', 'Yaz', 'Cevap elinin altında: şekilde, tabloda ya da bir önceki şıkta duruyor. Uzun bir hesaba girdiysen dur, gözden kaçırdığın bir şey var.', 'yok', /Write down/],
  ['State', 'Belirt', 'Tek bir ad, değer ya da koşul yaz. Açıklaması istenmez.', 'yok', /\bState\b/, 'State the domain of $f$.'],
  ['Find', 'Bul', 'Cevabı oraya giden yolla birlikte yaz. Sonuç yanlış çıksa bile doğru yol puan getirir.', 'yol', /\bFind\b/],
  ['Calculate', 'Hesapla', 'Sonucu bir sayı olan “Find”. Ara adımları göster.', 'yol', /\bCalculate\b/, 'Calculate the standard deviation of the data.'],
  ['Determine', 'Belirle', 'Tek bir doğru cevap var. Onu bul ve neden o olduğunu göster.', 'yol', /\bDetermine\b/, 'Determine whether the line $L$ passes through $\\mathrm{P}$.'],
  ['Solve', 'Çöz', 'Bütün çözümleri bul. Aralık verildiyse dışarıda kalanları at.', 'yol', /\bSolve\b|\bsolve\b/],
  ['Show that', 'Olduğunu göster', 'Cevap zaten yazılı, puanı yol alır. Baştan başlayıp verilen sonuca var; sonuçtan geriye yürüme. Gösteremesen de sonraki şıkta o sonucu kullanabilirsin.', 'hepsi', /Show that/],
  ['Verify', 'Doğrula', 'Verilen değeri yerine koy ve eşitliğin tuttuğunu göster.', 'yol', /\bVerify\b/, 'Verify that $x=2$ is a solution of the equation.'],
  ['Prove', 'Kanıtla', 'Her satır bir öncekinden çıkmalı. Birkaç sayı denemek kanıt sayılmaz.', 'hepsi', /\bProve\b/, 'Prove that the sum of two consecutive odd integers is a multiple of $4$.'],
  ['Hence', 'Buradan', 'Az önce bulduğunu kullanmak zorundasın. Başka yoldan gidersen puanı kaybedebilirsin.', 'yol', /\b[Hh]ence\b(?!,? or)/],
  ['Hence or otherwise', 'Buradan ya da başka yolla', 'Az önce bulduğun en kısa yol. Başka yol da kabul edilir.', 'yol', /Hence,? or otherwise/, 'Hence or otherwise, find the minimum value of $f$.'],
  ['Deduce', 'Sonucunu çıkar', 'Eldekine bakıp sonuca var. Yeni bir hesap pek gerekmez.', 'yol', /\bDeduce\b/, 'Deduce the number of solutions of $f(x)=3$.'],
  ['Express', 'Şu biçimde yaz', 'Cevap bir sayı değil, istenen harflerle ya da istenen kalıpta bir ifade.', 'yol', /\bExpress\b/],
  ['Estimate', 'Yaklaşık bul', 'Grafikten ya da regresyon doğrusundan yaklaşık değer yeter.', 'yol', /\bEstimate\b/, 'Estimate the median from the cumulative frequency curve.'],
  ['Sketch', 'Taslağını çiz', 'Cetvel gerekmez, biçim doğru olsun: eksenleri kestiği yerler, tepe ve asimptot yazılı dursun.', 'cizim', /\bSketch\b/, 'Sketch the graph of $f$, for $0\\le x\\le 6$.'],
  ['Draw', 'Çiz', 'Ölçekli ve cetvelle. Noktalar tam yerinde.', 'cizim', /\bDraw\b/, 'Draw a box and whisker diagram to represent the data.'],
  ['Justify', 'Gerekçele', 'Bir cümleyle nedenini yaz: hangi sayı hangisinden büyük, hangi kural geçerli. R puanı bu cümlenindir.', 'cumle', /\bJustify\b|Give a reason/, 'State whether the events are independent. Justify your answer.'],
  ['Explain', 'Açıkla', 'Neden böyle olduğunu kendi cümlenle anlat ve sorudaki duruma bağla.', 'cumle', /\bExplain\b/, 'Explain why the model is not suitable for large values of $t$.'],
  ['Interpret', 'Yorumla', 'Sayının gerçek hayatta ne dediğini birimiyle söyle.', 'cumle', /\bInterpret\b/, 'Interpret the gradient of the regression line in context.'],
];
export const ISLEM = {yok: 'İşlem göstermen istenmez', yol: 'Yolunu göster', hepsi: 'Puanın tamamı yolda', cumle: 'Bir cümle yaz', cizim: 'Çizim ister'};
/** Komut olmayan ama puan götüren kalıplar */
export const KALIP = [
  ['exact value', 'Kesin değer', 'π, √ ve ln olduğu gibi kalsın. Ondalığa çevirirsen son puan gider.', /exact (?:value|area|form|length|coordinates|solutions?|height|answer|gradient)s?/],
  ['three significant figures', 'Üç anlamlı basamak', 'Baştaki sıfırlar sayılmaz: $0.045678$ sayısı $0.0457$ olur. Yuvarlamayı yalnız en sonda yap; ara değerleri makinede sakla.', /(?:three|3) significant figures/],
  ['in terms of', 'Şunun cinsinden', 'Cevapta yalnız adı geçen harfler bulunsun, sayı aramıyorsun.', /in terms of/],
  ['in the form', 'Şu kalıpta', 'Doğru sonucu başka biçimde bırakmak yetmez. Son satırı istenen kalıba sok.', /in the form/],
  ['least number', 'En küçük tam sayı', 'Eşitsizliği çöz, sonra tam sayıya yukarı yuvarla. İki komşu sayıyı deneyip göster.', /least (?:number|integer)|least value of \$?n\b/],
  ['diagram not to scale', 'Şekil ölçekli değil', 'Şekle bakıp ölçme; yalnız üstünde yazan sayılara güven.', /diagram not to scale/],
];
/** Puanlama anahtarındaki harfler */
export const PUANDILI = [
  ['M1', 'Yöntem', 'Doğru yolu seçtiğini gösteren satır. Hesapta şaşsan da senindir.', '2x+6=10', [['2x=10-6', 'M1'], ['x=8', '✕']]],
  ['A1', 'Cevap', 'Doğru sonuç ya da doğru ara değer. Çoğu kez önündeki M’ye bağlıdır: yol görünmezse o da gidebilir.', '2x+6=10', [['2x=10-6', 'M1'], ['x=2', 'A1']]],
  ['R1', 'Gerekçe', 'Nedenini yazdığın cümle.', '\\text{Is the point a maximum?}', [['f\'\'(1)=-6<0', 'M1'], ['\\text{negative, so it is a maximum}', 'R1']]],
  ['(M1)', 'Parantezli puan', 'Satırı yazmasan da doğru sonuçtan anlaşılıyorsa verilir.', '2x+6=10', [['x=2', '(M1)A1']]],
  ['AG', 'Answer given', 'Sonuç soruda zaten yazılı. Ona puan yok; puan oraya giden satırlarda.', '\\text{Show that }x=2', [['2x=10-6', 'M1'], ['x=\\tfrac{4}{2}', 'A1'], ['x=2', 'AG']]],
  ['FT', 'Follow through', 'Önceki şıkta yanıldın ama o sayıyla doğru devam ettin: sonraki puanlar sende kalır.', '\\text{(a) }d\\quad\\text{(b) }u_{10}', [['d=4', '✕'], ['u_{10}=2+9\\cdot4', 'M1'], ['u_{10}=38', 'A1 FT']]],
];
const HEP = [...KOMUT.map(([en, tr, ne, is, re]) => ({en, tr, ne, is, re})), ...KALIP.map(([en, tr, ne, re]) => ({en, tr, ne, re}))];
const BUL = new RegExp([/Hence,? or otherwise/, ...HEP.map(k => k.re)].map(r => `(?:${r.source.replace(/\\\$\?n\\b/, 'n')})`).join('|'), 'g');
const hangi = s => /^Hence,? or/.test(s) ? HEP.find(k => k.en === 'Hence or otherwise') : HEP.find(k => k.re.test(s));
/** Düz metni komutlarından böler: ['…', {en, tr, ne, is, yaz}, '…'] */
export function komutBol(t) { const o = []; let son = 0; for (const m of t.matchAll(BUL)) { const k = hangi(m[0]); if (!k) continue; if (m.index > son) o.push(t.slice(son, m.index)); o.push({...k, yaz: m[0]}); son = m.index + m[0].length; } if (!o.length) return null; if (son < t.length) o.push(t.slice(son)); return o; }
