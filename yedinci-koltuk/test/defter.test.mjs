// Sınav defteri: çözüm satırları ekranda yazılmış gibi okunur, tam puan çıkmalı; kayıt, kanıt ve VAR bağlantısı
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= {getItem: () => null, setItem() {}};
const {depo, depoAc} = await import('../src/depo.js'); await depoAc();
const S = await import('../src/sinav.js');
for (const kagit of [1, 2]) test(`Paper ${kagit}: çözüm anahtarı yazılınca tam puan`, () => { for (let n = 0; n < 6; n++) { const k = S.yeniKagit({kagit, mod: 'ekran'}); k.sorular.forEach((s, i) => S.soruAl(s).parca.forEach((p, j) => { k.cevap[i + '.' + j] = p.cozum.map(x => ({t: x.t})); })); const r = S.otoPuan(k); k.puan = r.puan; k.oku = r.oku; const o = S.ozetle(k); const eks = o.Q.filter(q => q.al < q.top).map(q => q.id + ' ' + q.P.map(p => p.al + '/' + p.top).join(' ')); assert.deepEqual(eks, []); assert.equal(o.al, 80); assert.equal(o.alan.reduce((t, x) => t + x[1], 0), 80); k.gecen.yazma = 4000; const kay = S.kagidiKapat(k); assert.equal(kay.al, 80); assert.equal(depo.al().sinav.acik, null); } });
test('üstü çizili satır okunmaz, yanlış satır VAR odasına gider', () => {
  const k = S.yeniKagit({kagit: 2, mod: 'ekran'}), i = 0, p = S.soruAl(k.sorular[0]).parca[0]; const once = depo.al().hata.length;
  k.cevap['0.0'] = [{t: p.cozum.at(-1).t, c: true}]; assert.deepEqual(S.otoPuan(k).puan['0.0'], []);
  const s = p.hedef.s || 'x'; k.cevap['0.0'] = [{t: s + '=123456{,}7'}]; const r = S.otoPuan(k); assert.equal(r.oku['0.0'][0].durum, 'yanlis'); Object.assign(k, r); S.kagidiKapat(k); assert.ok(depo.al().hata.length > once || depo.al().hata[0].n > 1); void i;
});
test('kâğıt kipinde sebep seçilince pozisyon açılır, süre yetmedi ise açılmaz', () => {
  const k = S.yeniKagit({kagit: 1}); const n0 = depo.al().hata.reduce((t, h) => t + h.n, 0); k.neden['0.0'] = 'formul'; k.neden['1.0'] = 'sure'; S.kagidiKapat(k); assert.equal(depo.al().hata.reduce((t, h) => t + h.n, 0), n0 + 1); assert.equal(depo.al().hata[0].tur, 'formul');
});
test('not ve üst nota kalan', () => { assert.deepEqual([S.notSonuc(64, 80).not, S.notSonuc(63, 80).not, S.notSonuc(63, 80).ust.puan, S.notSonuc(0, 80).not, S.notSonuc(80, 80).ust], [7, 6, 1, 1, null]); });
test('arşiv 80 kâğıtla sınırlı, eski cevaplar tutulmaz', () => { for (let i = 0; i < 8; i++) S.kagidiKapat({...S.yeniKagit({kagit: 1, tur: 'A'}), cevap: {'0.0': [{t: 'x'}]}}); const K = depo.al().sinav.kayit; assert.ok(K.length <= 80 && K[0].cevap && !K[6].cevap); });
