# Yedinci Koltuk — tasarım ve yapım planı

macOS uygulaması (Electron, DMG). Tek öğrenci için: IB Matematik AA SL, Kasım 2027, hedef 7 (80/100).
Kullanıcı "kur bakalım, en sonda dmg gönder, istediğini ekle, motion/arayüz/animasyon/grafikte sınırları zorla" dedi.
Fikir sayfasında söz verilen ilk teslim: küre + pasaport + tek düğme; Harezmî'nin koltuğu EKSİKSİZ (9 şehir, 9 vaka,
altında temel onarım); Satır Satır, morötesi lamba, ilk soygun; gerçek veriyle dolan 7 Radarı.

## Ton
- Türkçe, sıcak, yalın. Utandırmaz, saklamaz. "Harikasın / garanti" yok. Emoji yok. XP yok; tek rütbe tahmini not.
- Matematik önce olay olarak yaşanır, adı sonra gelir. Terimler Türkçe + İngilizce. Sınav soruları İngilizce,
  Türkçesi morötesi lambada.
- Gerçek IB sorusu/amblemi yok; sorular özgün. Tarihî kişilerin hayat bilgisi gerçek, konuşmaları kurgu.

## Sanat yönü: "Gravür"
Banknot kazıması (intaglio). 3B dünya mürekkep çizgileriyle çiziliyor; çizgi kalınlığı ışığa göre değişiyor.
Arayüz "evrak": kâğıt, damga, vize, telgraf, dosya. Hareket dili: evrak kayar, katlanır, damgalanır, basılır.
Tek kesintisiz dünya: küre → şehre dalış → vaka sahnesi → vize → pasaport. Sahne kesmesi yok, guilloché geçişi var.
Yazı: Bodoni Moda (başlık), Instrument Sans (arayüz), KaTeX/Computer Modern (matematik), Caveat (el yazısı).
Palet: bordo #2a0616/#4a0a20, gece #0b1020, petrol #083f43, nane #c9f7df, gül #e58fb0, turuncu #ff8a5c, kâğıt #fbf6ea, altın #e7cf9a.
Her vakanın kendi mürekkep takımı var.

## Hikâye, 1. sezon: "Eksiler nereye gitti?"
Dünyadaki belgelerden eksi işaretleri kayboluyor. Hırsız: her sayıyı kendi lehine yuvarlayan kurgu delege **Bay Yuvarlak**.
Harezmî seni stajyer olarak çağırıyor. Her vakada bir eksi bulunuyor (9). Final: kasa soygunu; eksiler dünyaya geri uçuyor.
(İşaret hatası en sık görülen hata; hikâye bunu işliyor.)

## Vakalar (AA SL 1.1–1.9)
1.1 Cenevre – bilimsel gösterim (10'un kuvvetleriyle sonsuz yakınlaşma; protonun eksi üssü çalınmış)
1.2 Kiel 1908 – aritmetik dizi/seri (her yıl 4 zırhlı; filoyu ters çevirip toplama)
1.3 Budapeşte 1946 – geometrik dizi/seri (15 saatte iki kat; para kulesi)
1.4 Buenos Aires 2001 – bileşik faiz, amortisman
1.5 Valdivia 1960 – üs kuralları, logaritmaya giriş (sismograf)
1.6 Lahey – ispat (duruşma, "İtiraz!")
1.7 Çernobil – üs/log kuralları (yarı ömür; eksi olmazsa radyasyon artar)
1.8 Frankfurt – sonsuz geometrik seri (kendine benzer sarmal)
1.9 Brüksel – binom (Paskal üçgeni, oy yolları)
2. sezon, Leonhard Euler – Fonksiyonlar (2.1–2.11): çalınan işaret kapanan parantez. Final: k1.
3. sezon, Bîrûnî – Geometri ve trigonometri (3.1–3.8): çalınan işaret derece halkası. Final: k2.
4. sezon, Florence Nightingale – İstatistik ve olasılık (4.1–4.12): çalınan işaret payda. Final: k3.
5. sezon, Gottfried Leibniz – Kalkülüs (5.1–5.11): çalınan işaret türev çizgisi, dy/dx ve +C. Final: k4.
Beş kasa açılınca kapanış filmi: işaretler dünyaya iner, altı delege yedinci koltuğa bakar, mühürlü mektup.
Akış: Olay (elle keşif) → Ad (TR+EN, kitapçıktaki yeri) → Film (canlanan çözüm) → İmza (Satır Satır, rehberli)
→ Sınav (İngilizce + lamba, puanlı) → Vize basılır, eksi bulunur, şehir yanar, hafızaya girer.

## Özellikler
Küre/ana ekran · Tek düğme (2/12/50 dk) · Pasaport (3B kitap, gravür vesikalık, imza, guilloché) · Satır Satır + müzik
· Dişliler (temel onarım; birbirini döndüren dişli çarklar) · Soygun (3B kasa) · VAR Odası (kendi hataların)
· 7 Radarı · Kitapçık refleksi · Sabah telgrafı (şifreli, hikâyeyi sürdürür) · "Canım istemiyor" · 03:30 şafak / 18:15 perde
· Zaman kapsülü · Her şehirde formül turu (sezgi + dört formül) + hız provası · Kâğıt modu (kendi kâğıdını puanla)
· Hesap makinesi (grafik, liste, binom/normal) · Koltuk seçimi: sezonlar istenen sırayla açılır

## Teknik
Electron 45.8.2 (macOS 13+), arm64 + x64 ayrı DMG. three.js (WebGL2) tek tuval, üstünde React + motion; sinema için gsap.
KaTeX; giriş için MathLive. Veri: userData/koltuk.json (IPC, atomik yazma + yedek). Ağ isteği yok.
macOS'ta deneme imkânı yok (GitHub Actions API kapalı) → aynı Electron sürümü Linux'ta sınanır; kullanıcıya açıkça söylenir.
İmza yok → rcodesign ile ad-hoc; ilk açılış: Sistem Ayarları > Gizlilik ve Güvenlik > Yine de Aç.
Dosyalar: ana/ (Electron), src/ (uygulama), arac/ (derleme, dmg, ekran görüntüsü), test/.
Kod dili Türkçe adlar; yorumlar kısa. İndirilen Electron zip'leri: scratchpad/kur/e-*.zip

## Haritanın ilk açılışı
Haritaya ilk gelişte beş koltuk sırayla tanıtılır (`src/ui/tanitim.jsx`): adı gelir, işareti kapılıp götürülür, şehirleri kasanın şehrinden çıkan izlerle yanar. Bir kez oynar (`tanitim` alanı); eski kayıtla açılınca ilk cümle değişir. Haritadaki uçuş izleri indikten sonra geri sarılıp silinir.

## Sınav salonu (1.2.0)
IB AA SL kâğıdının biçimi: 80 puan, 90 dakika, önce 5 dakika okuma. Section A: 5–8 puanlık altı soru, 40 puan. Section B: 13–16 puanlık üç soru, 40 puan. Paper 1 hesap makinesiz.
- `src/veri/ib.js`: 89 özgün soru tipi (P1 A 28, P1 B 17, P2 A 32, P2 B 12) ve `kagitKur`: konu payları 2021–2026 kâğıtlarının paylarına yakın, son kâğıtlarda çıkan tipler geri planda.
- `src/sinav.js`: yarım kâğıt, süre, otomatik puanlama, not, arşiv; kanıt radara, hatalar VAR odasına. Testi `test/defter.test.mjs`.
- `src/ui/sinav.jsx`: menü, okuma ve yazma, puan cetveli, puanlama masası, hüküm, sonuç, arşiv. `src/ui/dolap.jsx`: soru dolabı. `src/ui/dil.jsx`: sınavın dili (komutlar, kalıplar, puan harfleri); çalışma kipinde komutların altı noktalı (`src/ui/komut.jsx`), sınavda kapalı.
- `src/kagitpdf.js` + `src/ui/kagidim.jsx`: kendi PDF'in. Soruyu "[Maximum mark: n]" yazısından bulur, şeridini keser, anahtarı eşler. Dosya IndexedDB'de kalır, bilgisayardan çıkmaz. pdf.js `v/pdfjs/` altında, yalnız gerekince yüklenir.
- Gerçek IB soruları telifli: uygulamaya kopyalanmaz. Kullanıcı kendi elindeki kâğıdı getirir; menüde IB'nin ücretsiz örnek kâğıtlarına bağlantı var (sistem tarayıcısında açılır, `ana/main.cjs` içindeki iki adresle sınırlı).
- 7 sınırı 100 üzerinden 80 (Kasım 2023–2025 oturumları); Mayıs 2026'da 73–75'e indi. Uygulama 80'i hedefler.

## Yazı boyutu (1.2.1)
`src/boyut.js`: %100 pencereye göre ölçeklenir. Seçilen oran önce bütün ekrana verilir (düzen 1080×680 altına inmeden), kalanı `--r` ile yalnız kâğıtlara. Menüdeki Büyüt/Küçült aynı ayarı değiştirir.
