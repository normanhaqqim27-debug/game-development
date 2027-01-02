// Laluan, pose dan kamera: sama dengan versi 2D dalam ../animasi-bayu.
import { add, lerp, cl, sm, keys, rng, Kamera } from '../animasi-bayu/alat.js';
export const DUR = 8, B0 = 3.55, C0 = 5.0, TUJAH = 7.0;
// --- laluan: laju mengikut masa, diintegrasi sekali
export const laju = [[0, 1500], [.48, 1300], [.58, 320], [.74, 380], [.86, 2000], [1.6, 1600], [2.24, 1400], [2.34, 320], [2.5, 380], [2.64, 2200], [3.45, 1700], [3.6, 420], [4.95, 420], [5.05, 2000], [6.6, 2300], [8, 2700]];
const N = 2400, X = [0]; for (let i = 1; i <= N; i++) X[i] = X[i - 1] + keys(laju, i / 300) / 300;
const jx = t => { const u = cl(t * 300, 0, N - 1), i = u | 0; return lerp(X[i], X[i + 1], u - i); };
const jxL = t => { let s = 0; for (let i = -8; i <= 8; i++) { const u = t + i * .045; s += u < 0 ? jx(0) + 1500 * u : u > DUR ? jx(DUR) + 2700 * (u - DUR) : jx(u); } return s / 17; };
export const tinggi = [[0, 400], [.25, 330], [.5, 185], [.64, 112], [.78, 190], [1.05, 360], [1.45, 455], [1.85, 410], [2.25, 262], [2.4, 190], [2.54, 275], [2.9, 560], [3.5, 740], [4.3, 790], [5, 800], [5.6, 860], [6.6, 800], [8, 760]];
export const pel = t => [jx(t), keys(tinggi, t), 0];
export const T1 = [jx(.64) + 18, 0, 8], T2 = [jx(2.4) + 18, 78, 8];

const POS = {
  turun: { lean: 24, twist: 12, RA: [62, -128, 10], LA: [-28, -122, -14], RW: [-62, 38, 52], LW: [24, 20, -72], k: [.28, -.15] },
  cekam: { lean: 58, twist: -14, RA: [30, -92, 14], LA: [-42, -84, -16], RW: [-82, 18, 34], LW: [46, -72, -24], k: [.28, .05] },
  tolak: { lean: 42, twist: 16, RA: [-122, -104, 8], LA: [66, -48, -12], RW: [-88, -22, 34], LW: [84, 34, -28], k: [.28, .18] },
  terbang: { lean: 56, twist: -8, RA: [-128, -62, 12], LA: [40, -70, -14], RW: [-98, 10, 38], LW: [-92, 22, -42], k: [.28, .12] },
  lipat: { lean: 38, twist: 6, RA: [46, -58, 14], LA: [-112, -84, -14], RW: [-88, 4, 46], LW: [30, -40, -70], k: [.28, .05] },
  cas: { lean: 14, twist: -16, RA: [34, -78, 16], LA: [-96, -102, -16], RW: [58, -52, 34], LW: [-44, -66, -46], k: [.3, -.04] },
  cas2: { lean: 20, twist: -22, RA: [38, -76, 16], LA: [-100, -98, -16], RW: [66, -44, 32], LW: [-56, -56, -52], k: [.34, -.08] },
  ancang: { lean: 60, twist: -34, RA: [-132, -44, 14], LA: [34, -62, -18], RW: [-64, 2, 74], LW: [70, -46, -40], k: [0, -.22] },
  tujah: { lean: 66, twist: 36, RA: [-142, -20, 16], LA: [-88, -88, -18], RW: [102, -26, 26], LW: [-76, 30, -62], k: [-.05, -.2] },
};
const jadual = [[0, 'turun'], [.46, 'turun'], [.64, 'cekam'], [.84, 'tolak'], [1.15, 'terbang'], [1.5, 'lipat'], [1.95, 'terbang'], [2.2, 'turun'], [2.4, 'cekam'], [2.6, 'tolak'], [3.0, 'terbang'], [3.5, 'cas'], [4.9, 'cas2'], [5.02, 'ancang'], [6.5, 'ancang'], [TUJAH, 'tujah'], [8, 'tujah']];
export const pose = t => Object.fromEntries(Object.keys(POS.turun).map(k => [k, keys(jadual.map(([a, n]) => [a, POS[n][k]]), t)]));

export const kuasa = t => t < 3.68 ? .16 + .05 * Math.sin(t * 9) : t < C0 ? .16 + 1.0 * sm(3.68, 4.25, t) : 1.1 + .25 * sm(5, 6.5, t) + .9 * sm(TUJAH - .1, 7.7, t);
export function kamera(t) {
  const p = pel(t), lx = lerp(jx(t), jxL(t), .5), R = rng((t * 30 | 0) + 3), g = a => [(R() - .5) * a, (R() - .5) * a, 0];
  if (t < B0) { // jejak sudut rendah, mengiring dari sisi lalu menyapu ke hadapan
    const u = t / B0, land = Math.exp(-Math.abs(t - .66) * 12) + Math.exp(-Math.abs(t - 2.42) * 12), ly = keys(tinggi, t - .07) * .8 + 50;
    const pos = add([lx + lerp(150, 330, sm(.9, 3.2, t)), ly - lerp(160, 265, sm(1.9, 3.2, t)), lerp(500, 380, u)], g(land * 16));
    return new Kamera(pos, add([lx + lerp(0, 35, u), p[1] * .55 + ly * .45 + 34, 0], g(land * 10)), 1400, lerp(-.07, .13, sm(.4, 3.1, t)) + Math.sin(t * 2.2) * .025, 850);
  }
  if (t < C0) { const u = (t - B0) / (C0 - B0), e = sm(0, 1, u), q = kuasa(t); // dekat: muka dan tapak tangan
    return new Kamera(add(add(p, [lerp(262, 232, e), lerp(66, 76, e), lerp(112, 128, e)]), g(q * 2.6)), add(p, [lerp(38, 42, e), lerp(92, 96, e), 12]), lerp(1250, 1480, e), lerp(.1, -.05, e), 830); }
  const u = (t - C0) / (DUR - C0), th = sm(TUJAH - .22, TUJAH + .12, t); // menuju lensa
  return new Kamera(add(add(p, [lerp(430, 360, sm(0, .6, u)) - th * 8 + 42 * sm(0, .12, t - TUJAH), lerp(-150, -92, u), lerp(-105, 62, sm(0, .7, u))]), g(4 + 14 * Math.exp(-Math.abs(t - TUJAH) * 7))), add(p, [20, 62, lerp(0, 8, th)]), lerp(1180, 1050, th), lerp(-.2, .1, sm(0, .75, u)), 800);
}

