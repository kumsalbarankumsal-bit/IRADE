import gsap from 'gsap';
import v11 from './v11.js'; import v12 from './v12.js'; import v13 from './v13.js'; import v14 from './v14.js'; import v15 from './v15.js'; import v16 from './v16.js'; import v17 from './v17.js'; import v18 from './v18.js'; import v19 from './v19.js';
import v21 from './v21.js'; import v22 from './v22.js'; import v23 from './v23.js'; import v24 from './v24.js'; import v25 from './v25.js'; import v26 from './v26.js'; import v27 from './v27.js'; import v28 from './v28.js'; import v29 from './v29.js'; import v210 from './v210.js'; import v211 from './v211.js';
/** Elle ayar verilince sürmekte olan hareket durur; yoksa eski hareket yeni değeri ezer */
const sar = f => m => { const s = f(m), a = s.api, h = a.ayar; if (h) a.ayar = (...x) => { gsap.killTweensOf(a.D); return h.apply(a, x); }; return s; };
export const VAKA_SAHNE = Object.fromEntries(Object.entries({'1.1': v11, '1.2': v12, '1.3': v13, '1.4': v14, '1.5': v15, '1.6': v16, '1.7': v17, '1.8': v18, '1.9': v19,
  '2.1': v21, '2.2': v22, '2.3': v23, '2.4': v24, '2.5': v25, '2.6': v26, '2.7': v27, '2.8': v28, '2.9': v29, '2.10': v210, '2.11': v211}).map(([k, f]) => [k, sar(f)]));
