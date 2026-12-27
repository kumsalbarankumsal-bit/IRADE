// Sahne deneme tezgâhı: ?s=kure&...
import {Motor} from './sahne/motor.js';
import {kureKur} from './sahne/kure.js';
import {VAKA_SAHNE} from './sahne/vaka/index.js';
import {salonKur} from './sahne/salon.js';
import {kasaKur} from './sahne/kasa.js';
import {disliKur} from './sahne/disli.js';
import {sahaKur} from './sahne/saha.js';
import {telgrafhaneKur} from './sahne/telgrafhane.js';
import {sinavKur} from './sahne/sinav.js';
const q = new URLSearchParams(location.search), m = new Motor(document.querySelector('#t'), {yalin: q.has('yalin')}); window.m = m; m.sabit = true;
const kurucu = {kure: kureKur, salon: salonKur, kasa: kasaKur, disli: disliKur, saha: sahaKur, telgrafhane: telgrafhaneKur, sinav: sinavKur, ...VAKA_SAHNE}; for (const [k, f] of Object.entries(kurucu)) m.ekle(k, f);
window.git = (ad, o) => m.git(ad, o); await m.git(q.get('s') || 'kure', {sure: 0}); window.hazir = true;
window.kare = (dt = .016) => m.kareCiz(dt);
