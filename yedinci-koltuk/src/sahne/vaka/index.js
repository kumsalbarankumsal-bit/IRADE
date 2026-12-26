import gsap from 'gsap';
import v11 from './v11.js'; import v12 from './v12.js'; import v13 from './v13.js'; import v14 from './v14.js'; import v15 from './v15.js'; import v16 from './v16.js'; import v17 from './v17.js'; import v18 from './v18.js'; import v19 from './v19.js';
import v21 from './v21.js'; import v22 from './v22.js'; import v23 from './v23.js'; import v24 from './v24.js'; import v25 from './v25.js'; import v26 from './v26.js'; import v27 from './v27.js'; import v28 from './v28.js'; import v29 from './v29.js'; import v210 from './v210.js'; import v211 from './v211.js';
import v31 from './v31.js'; import v32 from './v32.js'; import v33 from './v33.js'; import v34 from './v34.js'; import v35 from './v35.js'; import v36 from './v36.js'; import v37 from './v37.js'; import v38 from './v38.js';
import v41 from './v41.js'; import v42 from './v42.js'; import v43 from './v43.js'; import v44 from './v44.js'; import v45 from './v45.js'; import v46 from './v46.js'; import v47 from './v47.js'; import v48 from './v48.js'; import v49 from './v49.js'; import v410 from './v410.js'; import v411 from './v411.js'; import v412 from './v412.js';
import v51 from './v51.js'; import v52 from './v52.js'; import v53 from './v53.js'; import v54 from './v54.js'; import v55 from './v55.js'; import v56 from './v56.js'; import v57 from './v57.js'; import v58 from './v58.js'; import v59 from './v59.js'; import v510 from './v510.js'; import v511 from './v511.js';
/** Elle ayar verilince sürmekte olan hareket durur; yoksa eski hareket yeni değeri ezer */
const sar = f => m => { const s = f(m), a = s.api, h = a.ayar; if (h) a.ayar = (...x) => { gsap.killTweensOf(a.D); return h.apply(a, x); }; return s; };
export const VAKA_SAHNE = Object.fromEntries(Object.entries({'1.1': v11, '1.2': v12, '1.3': v13, '1.4': v14, '1.5': v15, '1.6': v16, '1.7': v17, '1.8': v18, '1.9': v19,
  '2.1': v21, '2.2': v22, '2.3': v23, '2.4': v24, '2.5': v25, '2.6': v26, '2.7': v27, '2.8': v28, '2.9': v29, '2.10': v210, '2.11': v211,
  '3.1': v31, '3.2': v32, '3.3': v33, '3.4': v34, '3.5': v35, '3.6': v36, '3.7': v37, '3.8': v38,
  '4.1': v41, '4.2': v42, '4.3': v43, '4.4': v44, '4.5': v45, '4.6': v46, '4.7': v47, '4.8': v48, '4.9': v49, '4.10': v410, '4.11': v411, '4.12': v412,
  '5.1': v51, '5.2': v52, '5.3': v53, '5.4': v54, '5.5': v55, '5.6': v56, '5.7': v57, '5.8': v58, '5.9': v59, '5.10': v510, '5.11': v511}).map(([k, f]) => [k, sar(f)]));
