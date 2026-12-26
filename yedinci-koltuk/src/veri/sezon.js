// Beş koltuk, beş sezon. Bay Yuvarlak her sezonda başka bir işareti çalıyor.
import {SEHIRLER} from './sehirler.js';
const Z = [
  {sira: 'Birinci', yazi: '−', muhur: {tex: '-', yazi: '−', ad: 'Eksi', i: 'Eksiyi', bos: '\\phantom{-}'}, geri: 'Geri alınan eksi', kasa: '1.8',
    basla: 'Dokuz şehirde eksiler çalındı. İlkinden başla.', kalan: n => `${n} şehirde eksi hâlâ kayıp.`, hazir: 'Dokuz eksinin dokuzu da yerinde. Kasa seni bekliyor.', bitti: 'Birinci sezon bitti. Eksiler evinde, sıra hafızada tutmakta.'},
  {sira: 'İkinci', yazi: ')', muhur: {tex: ')', yazi: ')', ad: 'Parantez', i: 'Parantezi', bos: '\\phantom{)}'}, geri: 'Kapanan parantez', kasa: '2.5',
    basla: 'On bir şehirde parantezler açık kaldı. İlkinden başla.', kalan: n => `${n} şehirde parantez hâlâ açık.`, hazir: 'On bir parantezin on biri de kapandı. Kasa seni bekliyor.', bitti: 'İkinci sezon bitti. Her fonksiyonun içi dışı belli.'},
  {sira: 'Üçüncü', yazi: '°', muhur: {tex: '{}^{\\circ}', yazi: '°', ad: 'Derece halkası', i: 'Halkayı', bos: '\\phantom{0}'}, geri: 'Geri alınan halka', kasa: '3.7',
    basla: 'Sekiz şehirde derece halkaları söküldü. İlkinden başla.', kalan: n => `${n} şehirde derece halkası hâlâ kayıp.`, hazir: 'Sekiz halkanın sekizi de yerinde. Kasa seni bekliyor.', bitti: 'Üçüncü sezon bitti. Her açı ölçüsünü biliyor.'},
  {sira: 'Dördüncü', yazi: '÷', muhur: {tex: 'n', yazi: 'n', ad: 'Payda', i: 'Paydayı', bos: '\\phantom{nn}'}, geri: 'Geri alınan payda', kasa: '4.5',
    basla: 'On iki şehirde paydalar silindi. Kimse “kaç kişide?” diye sormuyor.', kalan: n => `${n} şehirde payda hâlâ boş.`, hazir: 'On iki paydanın on ikisi de yerinde. Kasa seni bekliyor.', bitti: 'Dördüncü sezon bitti. Her oranın altında ne olduğu yazıyor.'},
  {sira: 'Beşinci', yazi: '′', muhur: {tex: '{}^{\\prime}', yazi: '′', ad: 'Türev işareti', i: 'İşareti', bos: '\\phantom{0}'}, geri: 'Geri alınan işaret', kasa: '5.1',
    basla: 'On bir şehirde küçücük bir işaret eksik: ya ′ ya + C. İlkinden başla.', kalan: n => `${n} şehirde küçük işaret hâlâ kayıp.`, hazir: 'On bir işaretin on biri de yerinde. Son kasa seni bekliyor.', bitti: 'Beşinci sezon bitti. Artık değişimin dilini okuyorsun.'}];
export const SEZON = Z.map((z, i) => ({...z, i, kodlar: SEHIRLER.filter(s => s.alan === i).map(s => s.kod)}));
export const sezonNo = kod => +kod[0] - 1;
