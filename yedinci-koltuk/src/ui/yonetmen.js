// Yönetmen: tuval ile arayüz arasındaki tek köprü
import {Motor} from '../sahne/motor.js';
import {kureKur} from '../sahne/kure.js';
import {VAKA_SAHNE} from '../sahne/vaka/index.js';
import {salonKur} from '../sahne/salon.js';
import {kasaKur} from '../sahne/kasa.js';
import {disliKur} from '../sahne/disli.js';
import {sahaKur} from '../sahne/saha.js';
import {telgrafhaneKur} from '../sahne/telgrafhane.js';
import {sinavKur} from '../sahne/sinav.js';
import {depoKur, depo} from '../depo.js';
import {ses} from '../ses.js';
export let motor = null;
export function motorKur(tuval) { motor = new Motor(tuval, {yalin: depo.al().ayar.yalin}); for (const [k, f] of Object.entries({kure: kureKur, salon: salonKur, kasa: kasaKur, disli: disliKur, saha: sahaKur, telgrafhane: telgrafhaneKur, sinav: sinavKur, ...VAKA_SAHNE})) motor.ekle(k, f); return motor; }
/** Ekran durumu: rota = {ad, ...} */
export const ekran = depoKur({rota: {ad: 'yukle'}, seans: null, kart: null, bildirim: null});
/** Rotanın adı: ekran bununla ayırt edilir */
export const yerAdi = r => r.ad + (r.kod || '');
let sonGit = -1e9;
/** Aynı yere arka arkaya gidilmez: çift tık ikinci bir yolculuk başlatmaz */
export const git = rota => { const r = typeof rota === 'string' ? {ad: rota} : rota, t = performance.now(); if (t - sonGit < 700 && yerAdi(r) === yerAdi(ekran.al().rota)) return; sonGit = t; ekran.yaz({rota: r}); };
export async function sahneye(ad, o = {}) { if (!motor) return; const y = await motor.git(ad, o); return y; }
export const api = () => motor?.sahne?.api;
/** Panel açıkken sahneyi boş alana ortala */
export function kaydir(acik, sure = 1.1, en = 530, y = 0, film = null) { const s = motor?.sahne; if (!s?.rig) return; const o = acik ? Math.min(.62, en / innerWidth) : 0; s.rig.git({x: film?.x ?? -o / 2, z: film?.z ?? 1 + o * .62, y: film?.y ?? y}, sure, 'power2.inOut'); }
export const sars = (g = .5, s = .35) => motor?.sarsinti(g, s);
/** Bir sonraki sahneyi arka planda hazırla */
export function onHazir(ad) { const is = () => { try { const s = motor.al(ad); motor.r.compile(s.sahne, s.kamera); } catch (e) { console.warn('ön hazırlık', e); } }; (window.requestIdleCallback || (f => setTimeout(f, 200)))(is, {timeout: 1500}); }
export function bildir(t) { ekran.yaz({bildirim: {t, z: Date.now()}}); ses.tik(1.4); setTimeout(() => ekran.yaz(d => d.bildirim?.t === t ? {bildirim: null} : null), 4200); }
