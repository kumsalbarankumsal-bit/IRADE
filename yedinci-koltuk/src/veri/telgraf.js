// Sabah telgrafı: gerçek bilgiler, Sezar kaydırmasıyla şifreli. Anahtar küçük bir matematik sorusunun cevabı.
import {rng} from '../formup/lib/util.js';
import {komb} from '../mat/ifade.js';
export const ALFABE = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ';
export const kaydir = (s, k) => [...s].map(h => { const i = ALFABE.indexOf(h); return i < 0 ? h : ALFABE[((i + k) % 29 + 29) % 29]; }).join('');
export const METIN = [
  ['AKKA’DAN KERKÜK’E BİR ÇİZGİ ÇEKTİLER. DENKLEMİ SENDE.', 'Sykes, 1915'],
  ['1494’TE İSPANYA İLE PORTEKİZ DÜNYAYI TEK BİR ÇİZGİYLE PAYLAŞTI.', 'Tordesillas Antlaşması'],
  ['CEBİR SÖZÜ HAREZMİ’NİN KİTABINDAN GELİR: KIRIĞI YERİNE KOYMAK.', 'Bağdat, 9. yüzyıl'],
  ['METTERNİCH’E GÖRE İTALYA YALNIZCA COĞRAFİ BİR DEYİMDİ.', 'Viyana, 1847'],
  ['KÜBA KRİZİ ON ÜÇ GÜN SÜRDÜ. TÜRKİYE’DEKİ FÜZELER DE GİZLİCE SÖKÜLDÜ.', '1962–1963'],
  ['DUVAR BİR BASIN TOPLANTISINDAKİ YANLIŞ CEVAPLA AÇILDI.', 'Berlin, 9 Kasım 1989'],
  ['1966 FİNALİNDE TOP ÇİZGİYİ GEÇTİ Mİ? HÂLÂ TARTIŞILIYOR.', 'Wembley'],
  ['LEICESTER’IN ŞAMPİYONLUĞUNA BAHİSÇİLER 5000’E 1 VERMİŞTİ.', '2016'],
  ['TÜRKİYE 2002’DE BRONZ MAÇIN İLK GOLÜNÜ ON BİR SANİYEDE ATTI.', 'Hakan Şükür, Daegu'],
  ['LINCOLN İSPATIN NE OLDUĞUNU ANLAMAK İÇİN ÖKLİD ÇALIŞTI.', 'Illinois'],
  ['SONRADAN BAŞKAN OLAN GARFIELD, PİSAGOR İÇİN YENİ BİR İSPAT YAZDI.', '1876'],
  ['TALLEYRAND YENİLMİŞ FRANSA’YI VİYANA’DA MASAYA OTURTTU.', '1814–1815'],
  ['KIRMIZI TELEFON DEĞİLDİ. WASHINGTON İLE MOSKOVA ARASINDAKİ HAT BİR TELEKSTİ.', '1963'],
  ['ALASKA 7,2 MİLYON DOLARA SATILDI. HEKTARI BEŞ SENTTEN UCUZDU.', '1867'],
  ['KARLOFÇA SINIRINI ÇİZENLERDEN MARSİGLİ HEM ASKER HEM BİLİMCİYDİ.', '1699'],
  ['PİRİ REİS HARİTASINI GELİBOLU’DA ÇİZDİ.', '1513'],
  ['ULUĞ BEY YILIN UZUNLUĞUNU BİR DAKİKADAN AZ HATAYLA ÖLÇTÜ.', 'Semerkant, 15. yüzyıl'],
  ['BİRUNİ DÜNYANIN YARIÇAPINI BİR TEPE VE BİR AÇIYLA BULDU.', 'Nandana, 11. yüzyıl'],
  ['ENIGMA’YI İLK KIRANLAR POLONYALI MATEMATİKÇİLERDİ.', '1932'],
  ['ZİMMERMANN TELGRAFI MARTTA YAYIMLANDI. NİSANDA ABD SAVAŞTAYDI.', '1917'],
  ['KIYIDAŞ OLMAYAN SAVAŞ GEMİSİ KARADENİZ’DE EN ÇOK 21 GÜN KALIR.', 'Montrö, 1936'],
  ['GÜVENLİK KONSEYİ: 15 ÜYE, 5 VETO. KARAR İÇİN 9 EVET GEREKİR.', 'New York'],
  ['4 EKİM’İN ERTESİ GÜNÜ 15 EKİM OLDU. ON GÜN SİLİNDİ.', 'Roma, 1582'],
  ['1927 SAYIMI TEK GÜNDE YAPILDI. SOKAĞA ÇIKMAK YASAKTI.', 'Türkiye'],
  ['ATATÜRK BİR GEOMETRİ KİTABI YAZDI. ÜÇGEN VE AÇI SÖZLERİ ORADAN YAYILDI.', '1937'],
  ['ÇİN’DE EKSİ SAYILAR SİYAH, ARTI SAYILAR KIRMIZI ÇUBUKLARLA GÖSTERİLİRDİ.', 'Dokuz Bölüm'],
  ['İSTATİSTİK DERNEĞİNE SEÇİLEN İLK KADIN NIGHTINGALE OLDU.', 'Londra, 1858'],
  ['LEIBNIZ PARİS’E FRANSA’YI MISIR’A YÖNELTME PLANIYLA GİTTİ.', '1672'],
  ['KÖNIGSBERG’İN YEDİ KÖPRÜSÜNDEN BİRER KEZ GEÇMEK İMKÂNSIZDI.', 'Euler, 1736'],
  ['SATRANÇ TAHTASININ SON KARESİNE İKİ ÜZERİ 63 BUĞDAY DÜŞER.', 'Eski bir masal'],
  ['SON MAÇTA BREZİLYA’YA BERABERLİK YETİYORDU. URUGUAY 2–1 KAZANDI.', 'Maracanã, 1950'],
  ['SÜVEYŞ’TE ASKERLER İLERLEDİ, DİPLOMASİ GERİ ÇEKTİ.', '1956'],
  ['FRANSA NATO’NUN ASKERÎ KANADINDAN ÇIKTI. KARARGÂH BRÜKSEL’E TAŞINDI.', '1966–1967'],
  ['35 ÜLKE, TEK METİN, ÜÇ SEPET.', 'Helsinki, 1975'],
  ['HARİTADAKİ HATTI BİR İNGİLİZ GENERAL YEŞİL KALEMLE ÇİZDİ.', 'Lefkoşa, 1963'],
  ['38. ENLEMİ İKİ SUBAY YARIM SAATTE SEÇTİ. KORE ORADAN BÖLÜNDÜ.', 'Washington, 1945'],
  ['HAMMURABİ GÜMÜŞ BORCUNDA FAİZİ YÜZDE YİRMİYLE SINIRLADI.', 'Babil'],
  ['HİNT RAKAMLARINI AVRUPA’YA BİR TÜCCARIN OĞLU TANITTI.', 'Fibonacci, 1202'],
  ['LAPLACE’A GÖRE LOGARİTMA GÖKBİLİMCİLERİN ÖMRÜNÜ İKİYE KATLADI.', 'Paris'],
  ['SEVR HİÇ YÜRÜRLÜĞE GİRMEDİ. LOZAN HÂLÂ YÜRÜRLÜKTE.', '1920, 1923'],
  ['EGEMEN DEVLET FİKRİ ÇOĞU ZAMAN BU ANTLAŞMAYLA BAŞLATILIR.', 'Vestfalya, 1648'],
  ['ÇALINAN HER EKSİ BİR YERDE BEKLİYOR. BUGÜN BİRİNİ GERİ AL.', 'Yedinci Koltuk'],
];
const tam = (r, a, b) => a + Math.floor(r() * (b - a + 1)), sec = (r, l) => l[Math.floor(r() * l.length)];
/** Anahtar soruları: cevap 2–27 arası tam sayı */
const SORU = [
  r => { const a = tam(r, 2, 6), b = tam(r, 2, 4); return [`(-${a})\\cdot(-${b})`, a * b]; },
  r => { const k = tam(r, 3, 9), b = 2; return [`\\log_{2}${b ** k}`, k]; },
  r => { const u = tam(r, 30, 60), d = tam(r, 2, 5), n = tam(r, 6, 14); return [`u_1=${u},\\ d=-${d},\\ u_n=${u - (n - 1) * d}\\ \\Rightarrow\\ n`, n]; },
  r => { const [n, k] = sec(r, [[6, 2], [7, 2], [5, 2], [5, 3], [4, 2], [6, 3], [8, 1], [9, 8]]); return [`\\binom{${n}}{${k}}`, komb(n, k)]; },
  r => { const p = sec(r, [[120, 15], [80, 20], [60, 35], [150, 12], [90, 30], [240, 5], [44, 25], [70, 30]]); return [`${p[0]}\\text{’in }\\%${p[1]}\\text{’i}`, p[0] * p[1] / 100]; },
  r => { const v = tam(r, 11, 25); return [`\\sqrt{${v * v}}`, v]; },
  r => { const x = tam(r, 5, 20), a = tam(r, 2, 4), b = tam(r, 3, 19); return [`${b}-${a}x=${b - a * x}\\ \\Rightarrow\\ x`, x]; },
  r => { const p = tam(r, 1, 3), s = tam(r, 2, 4); return [`2^{-${p}}\\cdot2^{${p + s}}`, 2 ** s]; },
  r => { const g = tam(r, 6, 24); return [`\\text{EBOB}(${g * 3},\\,${g * 4})`, g]; },
  r => { const q = sec(r, [[3, 4, 28], [2, 3, 36], [5, 6, 30], [3, 5, 45], [7, 8, 24], [2, 5, 55]]); return [`\\dfrac{${q[0]}}{${q[1]}}\\cdot${q[2]}`, q[0] * q[2] / q[1]]; },
  r => { const u = sec(r, [6, 8, 10, 12, 13]); return [`${u}+${u / 2 % 1 ? (u / 2).toString().replace('.', '{,}') : u / 2}+${u / 4 % 1 ? (u / 4).toString().replace('.', '{,}') : u / 4}+\\dots`, 2 * u]; },
  r => { const a = tam(r, 12, 30), b = tam(r, 3, 9); return [`-${b}-(-${a})`, a - b]; },
  r => { const a = tam(r, 2, 5), b = tam(r, 2, 5); return [`(-${a})^2-${b}\\cdot(-1)`, a * a + b]; },
];
/** Günün telgrafı: aynı gün hep aynı, cevap 2..27 */
export function telgrafAl(gun, atla = 0) {
  const h = [...gun].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), r = rng(h + atla * 7919), g0 = Math.floor(Date.parse(gun + 'T00:00:00Z') / 864e5) + atla;
  const [metin, kaynak] = METIN[((g0 * 11) % METIN.length + METIN.length) % METIN.length]; let s; for (let i = 0; i < 40; i++) { s = sec(r, SORU)(r); if (Number.isInteger(s[1]) && s[1] >= 2 && s[1] <= 27) break; }
  return {gun, metin, kaynak, soru: s[0], anahtar: s[1], sifre: kaydir(metin, s[1])};
}
const MORS = {A: '.-', B: '-...', C: '-.-.', Ç: '-.-..', D: '-..', E: '.', F: '..-.', G: '--.', Ğ: '--.-.', H: '....', I: '..', İ: '.-..-', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', Ö: '---.', P: '.--.', R: '.-.', S: '...', Ş: '.--..', T: '-', U: '..-', Ü: '..--', V: '...-', Y: '-.--', Z: '--..'};
export const mors = s => [...s].map(h => MORS[h] || '').filter(Boolean).join(' ');
