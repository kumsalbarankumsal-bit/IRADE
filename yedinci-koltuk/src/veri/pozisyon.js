// VAR arşivi: herkesin yaptığı 26 klasik hata. h(…) bozuk parçayı işaretler.
const h = t => `\\htmlClass{hata}{${t}}`;
const P = (konu, tur, ad, y, d, n, on = '') => ({konu, tur, ad, y, d, n, on});
export const POZISYON = [
  P('temel', 'isaret', 'Eksi çarpı eksi', `-3\\cdot(-4)=${h('-12')}`, '-3\\cdot(-4)=12', 'İki eksi çarpılınca artı olur. Üç kişinin dörder liralık borcunu silersen on iki lira kazandırmış olursun.'),
  P('temel', 'parantez', 'Parantezin önündeki eksi', `5-(2x-3)=5-2x${h('-3')}`, '5-(2x-3)=5-2x+3', 'Eksi, parantezin içindeki bütün terimlerin işaretini çevirir. İkinci terim unutulmuş.'),
  P('temel', 'parantez', 'Eksinin karesi', `(-3)^{2}=${h('-9')}`, '(-3)^{2}=9', 'Kare, parantezin tamamına ait: eksi üç çarpı eksi üç. Parantez olmasaydı sonuç eksi dokuz olurdu.'),
  P('temel', 'kesir', 'Kesirleri toplama', `\\dfrac{1}{2}+\\dfrac{1}{3}=${h('\\dfrac{2}{5}')}`, '\\dfrac{1}{2}+\\dfrac{1}{3}=\\dfrac{5}{6}', 'Paydalar toplanmaz. Önce ortak payda: üç altıda bir ile iki altıda bir, toplam altıda beş.'),
  P('temel', 'kesir', 'Kesre bölme', `\\dfrac{2}{3}\\div\\dfrac{4}{5}=\\dfrac{2}{3}\\cdot${h('\\dfrac{4}{5}')}`, '\\dfrac{2}{3}\\div\\dfrac{4}{5}=\\dfrac{2}{3}\\cdot\\dfrac{5}{4}', 'Bölmeyi çarpmaya çevirince ikinci kesir ters döner.'),
  P('temel', 'yuzde', 'Zam ve indirim', `100\\cdot1{,}2\\cdot0{,}8=${h('100')}`, '100\\cdot1{,}2\\cdot0{,}8=96', 'Yüzde 20 indirim, zamlı fiyatın yüzde 20’si. İkisi birbirini götürmez.'),
  P('temel', 'sira', 'İşlem sırası', `2+3\\cdot4=${h('20')}`, '2+3\\cdot4=14', 'Önce çarpma, sonra toplama. Toplama önce yapılsın isteseydik parantez koyardık.'),
  P('1.1', 'isaret', 'Küçük sayının üssü', `0{,}00047=4{,}7\\times10^{${h('4')}}`, '0{,}00047=4{,}7\\times10^{-4}', 'Birden küçük sayılarda üs eksi olur. Virgül sağa dört basamak yürüdü.'),
  P('1.1', 'us', 'Üssün paylaşılması', `(3\\times10^{4})^{2}=${h('3')}\\times10^{8}`, '(3\\times10^{4})^{2}=9\\times10^{8}', 'Kare, çarpımın iki parçasına da uygulanır. Üçün de karesi alınmalı.'),
  P('1.2', 'birfark', 'Kaç adım var?', `u_{10}=u_1+${h('10')}d`, 'u_{10}=u_1+9d', 'Birinci terimden onuncuya dokuz adımda varılır. Sınavda en sık kaçan puan budur.'),
  P('1.2', 'isaret', 'Azalan dizi', `20,\\;17,\\;14,\\;\\dots\\;\\Rightarrow\\;d=${h('3')}`, '20,\\;17,\\;14,\\;\\dots\\;\\Rightarrow\\;d=-3', 'Fark, sonraki eksi önceki: 17 − 20. Azalan dizide d eksidir.'),
  P('1.2', 'birfark', 'Toplam formülü', `S_{10}=\\dfrac{10}{2}\\left(2u_1+${h('10')}d\\right)`, 'S_{10}=\\dfrac{10}{2}\\left(2u_1+9d\\right)', 'Parantezin içinde n − 1 var. Son terim, baştan dokuz adım uzakta.'),
  P('1.3', 'birfark', 'Geometrik dizide üs', `u_1=3,\\;r=2:\\quad u_5=3\\cdot2^{${h('5')}}`, 'u_1=3,\\;r=2:\\quad u_5=3\\cdot2^{4}', 'Beşinci terime dört çarpmayla gelinir: 3, 6, 12, 24, 48.'),
  P('1.3', 'isaret', 'İşaret değiştiren dizi', `3,\\;-6,\\;12,\\;\\dots\\;\\Rightarrow\\;r=${h('2')}`, '3,\\;-6,\\;12,\\;\\dots\\;\\Rightarrow\\;r=-2', 'Oran, eksi altı bölü üç. Terimler işaret değiştiriyorsa r eksidir.'),
  P('1.3', 'isaret', 'Payda ters', `S_6=\\dfrac{5\\,(2^{6}-1)}{${h('1-2')}}`, 'S_6=\\dfrac{5\\,(2^{6}-1)}{2-1}', 'Pay r’li yazıldıysa payda da r − 1 olur. İkisini de ters çevirebilirsin ama yalnız birini çeviremezsin.'),
  P('1.4', 'yuzde', 'Yüzdeyi çevirmemek', `1000\\left(1+\\dfrac{${h('6')}}{12}\\right)^{60}`, '1000\\left(1+\\dfrac{0{,}06}{12}\\right)^{60}', 'Yüzde altı, 0,06 demek. Kitapçıkta r/100 yazar; bölmeyi unutunca para bir ayda yarı yarıya büyüyor.', '1000 lira, yıllık %6, aylık bileşik, 5 yıl:'),
  P('1.4', 'us', 'Dönem sayısı', `1000\\left(1+\\dfrac{0{,}06}{12}\\right)^{${h('5')}}`, '1000\\left(1+\\dfrac{0{,}06}{12}\\right)^{60}', 'Faiz ayda bir işliyor. Beş yılda beş değil, altmış dönem var.', '1000 lira, yıllık %6, aylık bileşik, 5 yıl:'),
  P('1.4', 'isaret', 'Değer kaybı', `V=20\\,000\\cdot(${h('1{,}15')})^{t}`, 'V=20\\,000\\cdot(0{,}85)^{t}', 'Değer kaybında oran çıkarılır: 1 − 0,15.', 'Araba her yıl değerinin %15’ini kaybediyor:'),
  P('1.5', 'log', 'Logaritma bölme değildir', `\\log_{2}8=${h('4')}`, '\\log_{2}8=3', 'Soru şu: ikinin kaçıncı kuvveti sekiz eder? İki üzeri üç.'),
  P('1.5', 'us', 'Üsleri çarpmak', `a^{3}\\cdot a^{4}=a^{${h('12')}}`, 'a^{3}\\cdot a^{4}=a^{7}', 'Çarpımda üsler toplanır. Üsler, üssün üssü alınırken çarpılır.'),
  P('1.6', 'dagitma', 'Karenin ortası', `(n+1)^{2}=${h('n^{2}+1')}`, '(n+1)^{2}=n^{2}+2n+1', 'Ortadaki 2n kaybolmuş. İspatın çoğu bu satırda yıkılır.'),
  P('1.7', 'log', 'Logaritmaları toplamak', `\\log x+\\log y=\\log(${h('x+y')})`, '\\log x+\\log y=\\log(xy)', 'Logaritmaların toplamı, içerilerin çarpımıdır. Cetvel de böyle çalışıyordu.'),
  P('1.7', 'us', 'Eksi üs', `27^{-\\frac{1}{3}}=${h('-3')}`, '27^{-\\frac{1}{3}}=\\dfrac{1}{3}', 'Eksi üs sayıyı eksi yapmaz, ters çevirir: bir bölü küp kök 27.'),
  P('1.8', 'islem', 'Sonsuz toplamın şartı', `u_1=4,\\;r=1{,}5:\\quad S_{\\infty}=${h('\\dfrac{4}{1-1{,}5}')}`, '|r|\\ge1\\;\\Rightarrow\\;S_{\\infty}\\text{ yok}', 'Terimler büyüyorsa toplam bir sayıya yaklaşmaz. Formül ancak |r| < 1 iken geçerli.'),
  P('1.9', 'parantez', 'İki x’in karesi', `(2x+1)^{4}:\\quad\\dbinom{4}{2}\\,${h('2x^{2}')}\\cdot1^{2}`, '(2x+1)^{4}:\\quad\\dbinom{4}{2}\\,(2x)^{2}\\cdot1^{2}', 'İkinin de karesi alınmalı. Parantezi yazarsan unutmazsın.'),
  P('1.9', 'isaret', 'Son terimin işareti', `(1-x)^{3}=1-3x+3x^{2}${h('+')}x^{3}`, '(1-x)^{3}=1-3x+3x^{2}-x^{3}', 'Eksi x’in küpü eksidir. İşaretler sırayla değişir.'),
];
/** Bitmiş vakalara ve temele göre açık pozisyonlar; önce çözülmemişler */
export function pozisyonlar(d) { const a = POZISYON.map((p, i) => ({...p, i})).filter(p => p.konu === 'temel' || d.vaka[p.konu]?.bitti), c = d.pozisyon || {}; return a.sort((x, y) => (c[x.i] || 0) - (c[y.i] || 0) || x.i - y.i); }
