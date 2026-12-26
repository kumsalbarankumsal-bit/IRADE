// Bütün sesler burada üretiliyor: kâğıt, damga, daktilo ve doğru satır geldikçe kalabalıklaşan müzik.
import {depo} from './depo.js';
let A = null, ana, muz, yank, gur;
const ac = () => { if (A) { if (A.state === 'suspended') A.resume(); return A; } try { A = new AudioContext(); } catch { return null; }
  ana = A.createGain(); ana.gain.value = seviye; const k = A.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 4; ana.connect(k); k.connect(A.destination); muz = A.createGain(); muz.gain.value = 0; muz.connect(ana);
  const n = A.sampleRate * 2.4, b = A.createBuffer(2, n, A.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); } yank = A.createConvolver(); yank.buffer = b; const y = A.createGain(); y.gain.value = .32; yank.connect(y); y.connect(ana);
  gur = A.createBuffer(1, A.sampleRate, A.sampleRate); const g = gur.getChannelData(0); for (let i = 0; i < g.length; i++) g[i] = Math.random() * 2 - 1; return A; };
const acik = () => depo.al().ayar.ses && ac();
const zarf = (g, t, a, v, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
function ton(f, {t = A.currentTime, tur = 'sine', v = .1, a = .005, d = .3, hedef = ana, y = 0, kay = 0, lp = 0} = {}) { const o = A.createOscillator(), g = A.createGain(); o.type = tur; o.frequency.setValueAtTime(f, t); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * kay), t + a + d); zarf(g, t, a, v, d); let s = o; if (lp) { const q = A.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; o.connect(q); s = q; } s.connect(g); g.connect(hedef); if (y) { const w = A.createGain(); w.gain.value = y; g.connect(w); w.connect(yank); } o.start(t); o.stop(t + a + d + .05); }
function hisir({t = A.currentTime, v = .1, a = .002, d = .1, f = 2000, q = .8, tur = 'bandpass', kay = 0, hedef = ana, y = 0} = {}) { const s = A.createBufferSource(), g = A.createGain(), k = A.createBiquadFilter(); s.buffer = gur; s.loop = true; k.type = tur; k.frequency.setValueAtTime(f, t); if (kay) k.frequency.exponentialRampToValueAtTime(f * kay, t + a + d); k.Q.value = q; zarf(g, t, a, v, d); s.connect(k); k.connect(g); g.connect(hedef); if (y) { const w = A.createGain(); w.gain.value = y; g.connect(w); w.connect(yank); } s.start(t, Math.random() * .8); s.stop(t + a + d + .05); }
/** Şafakta sesler kısılır */
let seviye = .8; export function sesSeviye(v) { seviye = v; if (A) ana.gain.setTargetAtTime(v, A.currentTime, .5); }
export const ses = {
  tik(p = 1) { if (acik()) { hisir({v: .035, d: .025, f: 3200 * p, q: 3}); ton(1500 * p, {v: .012, d: .03, tur: 'triangle'}); } },
  kagit() { if (acik()) { hisir({v: .11, a: .05, d: .24, f: 2600, q: .5, kay: 1.8}); hisir({t: A.currentTime + .1, v: .05, a: .03, d: .16, f: 5200, q: .6, kay: .6}); } },
  damga() { if (acik()) { ton(120, {v: .5, d: .16, kay: .4}); hisir({v: .28, d: .07, f: 420, q: .7, y: .4}); hisir({t: A.currentTime + .015, v: .1, d: .05, f: 2200}); } },
  daktilo() { if (acik()) { hisir({v: .06, d: .022, f: 2300 + Math.random() * 900, q: 2}); ton(210 + Math.random() * 40, {v: .02, d: .02, tur: 'square', lp: 900}); } },
  zil() { if (acik()) ton(1975, {v: .06, d: .9, y: .5}); },
  kalem() { if (acik()) hisir({v: .035, a: .03, d: .2, f: 4200, q: .9, kay: 1.3}); },
  yanlis() { if (acik()) { ton(196, {v: .09, d: .28, tur: 'triangle', kay: .84}); ton(185, {v: .06, d: .3, tur: 'triangle', kay: .8}); hisir({v: .04, d: .12, f: 500}); } },
  yaprak(g = .5) { if (acik()) { hisir({v: .02 + .05 * g, d: .018, f: 1900 + Math.random() * 1300, q: 1.6}); hisir({t: A.currentTime + .008, v: .012 + .03 * g, d: .03, f: 700, q: 1}); } },
  disli() { if (acik()) { hisir({v: .12, d: .05, f: 1500, q: 5}); ton(620, {v: .05, d: .12, tur: 'triangle', y: .3}); } },
  gurle(s = 1.6) { if (acik()) { ton(48, {v: .35, a: s * .6, d: s * .7, kay: 1.3}); hisir({v: .16, a: s * .6, d: s * .6, f: 140, q: .4, tur: 'lowpass'}); } },
  ucus(s = 1.8) { if (acik()) hisir({v: .09, a: s * .5, d: s * .55, f: 500, q: .7, kay: 3.2, y: .5}); },
  mors(m) { if (!acik()) return; let t = A.currentTime; for (const c of m) { if (c === ' ') { t += .14; continue; } const d = c === '-' ? .13 : .045; ton(640, {t, v: .035, d, tur: 'sine'}); t += d + .06; } },
  dogru(i = 0) { if (!acik()) return; const g = GAM[M.anahtar], n = [0, 2, 4, 7, 9][i % 5]; [0, 4].forEach((k, j) => ton(hz(g + 12 + n + (j ? 7 : 0)), {t: A.currentTime + j * .06, v: .075, d: .6, tur: 'triangle', y: .6})); },
  duduk() { if (!acik()) return; const t = A.currentTime; for (const [o, d] of [[0, .16], [.24, .5]]) { ton(2650, {t: t + o, v: .05, d, tur: 'square', lp: 5200, y: .3}); ton(2790, {t: t + o, v: .04, d, tur: 'square', lp: 5200}); hisir({t: t + o, v: .03, a: .02, d, f: 3000, q: 2}); } },
  tribun(v = .12, s = 2.6) { if (acik()) { hisir({v, a: s * .3, d: s, f: 760, q: .5, y: .6, kay: 1.2}); hisir({v: v * .6, a: s * .2, d: s * .9, f: 1500, q: .8, y: .5}); } },
  zafer() { if (!acik()) return; const g = GAM[M.anahtar]; [0, 4, 7, 12, 16, 19, 24].forEach((k, j) => ton(hz(g + 12 + k), {t: A.currentTime + j * .075, v: .07, d: 1.4, tur: 'triangle', y: .8})); },
};
/* ---- müzik: 4 akorluk döngü, 6 katman ---- */
const hz = n => 440 * Math.pow(2, (n - 69) / 12), GAM = [50, 53, 48, 55, 46, 51, 57, 52, 49];
const AKOR = [[0, 3, 7, 10], [-4, 0, 3, 7], [-7, -4, 0, 3], [-2, 2, 5, 9]];
const M = {anahtar: 0, kat: 0, hedef: 0, adim: 0, sonraki: 0, z: null, ses: false};
function planla() {
  if (!A) return; const ay = depo.al().ayar, hd = ay.ses && ay.muzik && M.ses ? .55 : 0; muz.gain.setTargetAtTime(hd, A.currentTime, .6); if (!M.ses) return; if (M.sonraki < A.currentTime) M.sonraki = A.currentTime + .05;
  while (M.sonraki < A.currentTime + .25) { const t = M.sonraki, s = M.adim % 64, ol = s % 16, ak = AKOR[Math.floor(s / 16)], g = GAM[M.anahtar], K = M.kat, S = .165;
    if (ol === 0) { ak.slice(0, K > 0 ? 4 : 2).forEach((n, i) => ton(hz(g + 12 + n), {t: t + i * .02, tur: 'sawtooth', v: .022, a: .9, d: 2.2, lp: 520 + K * 160, hedef: muz, y: .5})); }
    if (K >= 1 && (ol === 0 || ol === 6 || ol === 10)) ton(hz(g - 12 + ak[0]), {t, tur: 'triangle', v: .17, d: .42, lp: 500, hedef: muz});
    if (K >= 2 && ol % 2 === 0) ton(hz(g + 24 + ak[[0, 2, 1, 3, 2, 1, 3, 2][ol / 2]]), {t, tur: 'triangle', v: .038, d: .34, hedef: muz, y: .5});
    if (K >= 3) { if (ol % 8 === 0) ton(96, {t, v: .26, d: .13, kay: .42, hedef: muz}); if (ol % 4 === 2) hisir({t, v: .022, d: .035, f: 8200, q: 1, hedef: muz}); }
    if (K >= 4 && ol % 8 === 4) hisir({t, v: .05, d: .09, f: 1800, q: .9, hedef: muz, y: .4});
    if (K >= 5 && [0, 3, 6, 11, 14].includes(ol)) ton(hz(g + 24 + [12, 10, 7, 5, 3, 7, 10, 14][(Math.floor(s / 3) + Math.floor(s / 16)) % 8]), {t, tur: 'sine', v: .05, a: .02, d: .5, hedef: muz, y: .8});
    M.sonraki += S * (ol % 2 ? .94 : 1.06); M.adim++; }
}
export const muzik = {
  basla(anahtar = 0, kat = 0) { if (!ac()) return; M.anahtar = anahtar % 9; M.kat = kat; M.ses = true; clearInterval(M.z); M.z = setInterval(planla, 60); planla(); },
  katman(n) { M.kat = Math.max(0, Math.min(5, n)); }, ekle() { M.kat = Math.min(5, M.kat + 1); }, al: () => M.kat,
  dur() { M.ses = false; if (muz) muz.gain.setTargetAtTime(0, A.currentTime, .5); setTimeout(() => { if (!M.ses) clearInterval(M.z); }, 2500); }};
if (typeof window !== 'undefined') addEventListener('pointerdown', () => ac(), {once: true});
