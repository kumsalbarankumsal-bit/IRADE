// IB kâğıtları: soru kütüphanesi. Kâğıt kurucu ve komut terimleri de burada.
import {SORU} from './sorular.js';
import {IB1A} from './ib/a1.js';
import {IB1B} from './ib/b1.js';
import {IB1Bb} from './ib/b1b.js';
import {IB2A} from './ib/a2.js';
import {IB2B} from './ib/b2.js';
import {IB2Bb} from './ib/b2b.js';
export const IB = [...IB1A, ...IB1B, ...IB1Bb, ...IB2A, ...IB2B, ...IB2Bb];
for (const s of IB) SORU[s.id] = s;
