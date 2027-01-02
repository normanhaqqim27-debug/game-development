import { W, H, INK, add, sub, mul, norm, mix, lerp, cl, sm, keys, rng, mk, Kamera, pita, cross, dot } from './alat.js';
import { rangka, lukisBayu } from './bayu.js';
import { langit, hutan, dahan } from './hutan.js';

export const DUR = 8, B0 = 3.55, C0 = 5.0, TUJAH = 7.0;
const c = document.getElementById('c').getContext('2d');
const lay = mk(W, H), lc = lay.getContext('2d'), tmp = mk(W, H), tc = tmp.getContext('2d'), base = mk(W, H), bc = base.getContext('2d');

// --- laluan: laju mengikut masa, diintegrasi sekali
const laju = [[0, 1500], [.48, 1300], [.58, 320], [.74, 380], [.86, 2000], [1.6, 1600], [2.24, 1400], [2.34, 320], [2.5, 380], [2.64, 2200], [3.45, 1700], [3.6, 420], [4.95, 420], [5.05, 2000], [6.6, 2300], [8, 2700]];
const N = 2400, X = [0]; for (let i = 1; i <= N; i++) X[i] = X[i - 1] + keys(laju, i / 300) / 300;
const jx = t => { const u = cl(t * 300, 0, N - 1), i = u | 0; return lerp(X[i], X[i + 1], u - i); };
const jxL = t => { let s = 0; for (let i = -8; i <= 8; i++) { const u = t + i * .045; s += u < 0 ? jx(0) + 1500 * u : u > DUR ? jx(DUR) + 2700 * (u - DUR) : jx(u); } return s / 17; };
const tinggi = [[0, 400], [.25, 330], [.5, 185], [.64, 112], [.78, 190], [1.05, 360], [1.45, 455], [1.85, 410], [2.25, 262], [2.4, 190], [2.54, 275], [2.9, 560], [3.5, 740], [4.3, 790], [5, 800], [5.6, 860], [6.6, 800], [8, 760]];
const pel = t => [jx(t), keys(tinggi, t), 0];
const T1 = [jx(.64) + 18, 0, 8], T2 = [jx(2.4) + 18, 78, 8]; dahan.push({ p: add(T1, [0, -6, 0]) }, { p: add(T2, [0, -6, 0]) });

const POS = {
  turun: { lean: 24, twist: 12, RA: [62, -128, 10], LA: [-28, -122, -14], RW: [-62, 38, 52], LW: [24, 20, -72], k: [.5, -.15] },
  cekam: { lean: 58, twist: -14, RA: [30, -92, 14], LA: [-42, -84, -16], RW: [-82, 18, 34], LW: [46, -72, -24], k: [.5, .05] },
  tolak: { lean: 42, twist: 16, RA: [-122, -104, 8], LA: [66, -48, -12], RW: [-88, -22, 34], LW: [84, 34, -28], k: [.5, .18] },
  terbang: { lean: 56, twist: -8, RA: [-128, -62, 12], LA: [40, -70, -14], RW: [-98, 10, 38], LW: [-92, 22, -42], k: [.5, .12] },
  lipat: { lean: 38, twist: 6, RA: [46, -58, 14], LA: [-112, -84, -14], RW: [-88, 4, 46], LW: [30, -40, -70], k: [.5, .05] },
  cas: { lean: 14, twist: -16, RA: [34, -78, 16], LA: [-96, -102, -16], RW: [58, -52, 34], LW: [-44, -66, -46], k: [.3, -.04] },
  cas2: { lean: 20, twist: -22, RA: [38, -76, 16], LA: [-100, -98, -16], RW: [66, -44, 32], LW: [-56, -56, -52], k: [.34, -.08] },
  ancang: { lean: 60, twist: -34, RA: [-132, -44, 14], LA: [34, -62, -18], RW: [-64, 2, 74], LW: [70, -46, -40], k: [0, -.22] },
  tujah: { lean: 66, twist: 36, RA: [-142, -20, 16], LA: [-88, -88, -18], RW: [102, -26, 26], LW: [-76, 30, -62], k: [-.05, -.2] },
};
const jadual = [[0, 'turun'], [.46, 'turun'], [.64, 'cekam'], [.84, 'tolak'], [1.15, 'terbang'], [1.5, 'lipat'], [1.95, 'terbang'], [2.2, 'turun'], [2.4, 'cekam'], [2.6, 'tolak'], [3.0, 'terbang'], [3.5, 'cas'], [4.9, 'cas2'], [5.02, 'ancang'], [6.5, 'ancang'], [TUJAH, 'tujah'], [8, 'tujah']];
const pose = t => Object.fromEntries(Object.keys(POS.turun).map(k => [k, keys(jadual.map(([a, n]) => [a, POS[n][k]]), t)]));

const kuasa = t => t < 3.68 ? .16 + .05 * Math.sin(t * 9) : t < C0 ? .16 + 1.0 * sm(3.68, 4.25, t) : 1.1 + .25 * sm(5, 6.5, t) + .9 * sm(TUJAH - .1, 7.7, t);
function kamera(t) {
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

// --- tenaga angin: pita heliks terbuka yang berpusar dan melecur ke belakang
function tenaga(K, o, t, q, back, paksi) {
  const P = K.p(o), R = rng(31), r0 = (13 + 9 * q); c.save(); c.globalCompositeOperation = 'lighter';
  const gl = (r, a) => { const g = c.createRadialGradient(P.x, P.y, 0, P.x, P.y, r); g.addColorStop(0, `rgba(190,240,255,${a})`); g.addColorStop(.22, `rgba(70,165,255,${a * .6})`); g.addColorStop(1, 'rgba(20,60,255,0)'); c.fillStyle = g; c.fillRect(P.x - r, P.y - r, r * 2, r * 2); };
  gl(r0 * P.k * 4.5, .42 * cl(q + .2)); c.globalCompositeOperation = 'source-over';
  const n = 6 + Math.round(q * 7), rb = [], kc = Math.min(1, 7.5 / P.k);
  for (let i = 0; i < n; i++) {
    const ax = norm(add(paksi, [R() - .5, R() - .5, R() - .5], .55)), e1 = norm(cross(ax, [.3, 1, .2])), e2 = cross(ax, e1), sp = 13 + R() * 10, ph = R() * 6.28, rr = r0 * (.5 + R() * .9) * kc, tail = (.45 + .55 * (i % 3) / 2) * (62 + 60 * R()) * (.25 + .75 * q) * kc, ps = [];
    for (let k = 0; k <= 54; k++) { const u = k / 54, a = ph + t * sp - u * 5.6, rad = rr * (.3 + u * 1.3) * (1 + .13 * Math.sin(t * 31 + u * 11 + i)); ps.push(K.p(add(add(add(o, e1, Math.cos(a) * rad), e2, Math.sin(a) * rad), paksi, tail * u))); }
    rb.push([ps, (1.3 + R() * 2.1) * kc]);
  }
  const s = .75 + q * .55; for (const [m, col] of [[1.35, '#1746c9'], [.95, '#2f9bff'], [.5, '#9be9ff'], [.2, '#ffffff']]) { c.fillStyle = col; for (const [ps, w] of rb) c.fill(pita(ps, u => w * s * m * Math.sin(Math.PI * Math.min(1, u * 1.05 + .06)) ** .8)); }
  // teras berbentuk bintang pusar
  c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 - t * 15, r = r0 * P.k * (i % 2 ? .2 : .5 + .22 * Math.sin(t * 37 + i * 2)); c[i ? 'lineTo' : 'moveTo'](P.x + Math.cos(a) * r, P.y + Math.sin(a) * r); } c.fill();
  // percikan dan kilat kecil
  const S = rng((t * 20 | 0) * 7 + 1); c.lineJoin = 'round'; for (let i = 0; i < 1 + q; i++) { let a = S() * 6.28, r = r0 * .8 * P.k, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; const pts = [[x, y]]; for (let k = 0; k < 5; k++) { a += (S() - .5) * 1.5; r = r0 * .26 * Math.min(P.k, 6) * (.5 + S()); x += Math.cos(a) * r; y += Math.sin(a) * r; pts.push([x, y]); } for (const [w, col] of [[7, '#2f7dff'], [2.6, '#eaffff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.stroke(); } }
  for (let i = 0; i < 26 * q; i++) { const ph = R(), u = (t * (1.6 + R()) + ph) % 1, a = R() * 6.28, d = r0 * (.6 + u * 3.2), p = K.p(add(add(o, [0, Math.sin(a) * d, Math.cos(a) * d]), back, u * 110 * q)); c.fillStyle = u < .5 ? '#d9fbff' : '#46a8ff'; c.beginPath(); c.arc(p.x, p.y, (1 - u) * 2.6 * p.k, 0, 7); c.fill(); }
  c.globalCompositeOperation = 'lighter'; gl(r0 * P.k * 2.4, .38); c.restore();
}
function garisLaju(t, cx, cy, n, r0, warna, a, ang) { // jejari (ang undefined) atau selari
  const R = rng((t * 24 | 0) * 101 + 17); c.save(); c.fillStyle = warna; c.globalAlpha = a; c.beginPath();
  for (let i = 0; i < n; i++) {
    if (ang === undefined) { const g = R() * 6.283, r = r0 * (1 + R() * .7), w = .003 + R() * .009, L = 2300; c.moveTo(cx + Math.cos(g) * r, cy + Math.sin(g) * r); c.lineTo(cx + Math.cos(g - w) * L, cy + Math.sin(g - w) * L); c.lineTo(cx + Math.cos(g + w) * L, cy + Math.sin(g + w) * L); }
    else { const u = R() * 2400 - 1200, v = (R() - .5) * 2300, L = 260 + R() * 900, w = 1 + R() * 3.6, x = W / 2 + Math.cos(ang) * u - Math.sin(ang) * v, y = H / 2 + Math.sin(ang) * u + Math.cos(ang) * v, dx = Math.cos(ang) * L / 2, dy = Math.sin(ang) * L / 2, nx = -Math.sin(ang) * w, ny = Math.cos(ang) * w; c.moveTo(x - dx, y - dy); c.lineTo(x + nx, y + ny); c.lineTo(x + dx, y + dy); c.lineTo(x - nx, y - ny); }
  } c.fill(); c.restore();
}
// daun sebenar dalam ruang dunia, berulang dalam kotak di sekeliling kamera
const daunR = rng(50), D = Array.from({ length: 150 }, () => [daunR() * 1500, daunR() * 900, daunR() * 900, daunR() * 6.28, .7 + daunR() * .9, daunR()]);
function daun(K, t, dekat, muka) {
  for (const [x, y, z, ph, s, h] of D) {
    const w = (v, o, L) => ((v - o) % L + L) % L - L / 2 + o, q = [w(x, K.pos[0], 1500), w(y - t * 60, K.pos[1], 900), w(z + Math.sin(t * 3 + ph) * 20, K.pos[2], 900)], p = K.p(q); if (p.z < 28 || (p.z < 230) !== dekat) continue;
    const e = K.p(add(q, [-10 - 22 * cl(keys(laju, t) / 2000), 0, 0])), l = 8.5 * s * Math.min(p.k, 17), dx = p.x - e.x, dy = p.y - e.y, st = cl(Math.hypot(dx, dy) / l * .35, 0, 1.7); if (p.x < -l * 4 || p.x > W + l * 4 || p.y < -l * 4 || p.y > H + l * 4 || (dekat && Math.hypot(p.x - muka.x, p.y - muka.y) < l * 1.6 + 45 * muka.k)) continue;
    c.save(); c.translate(p.x, p.y); if (p.k > 7) c.filter = `blur(${Math.min(7, p.k * .45)}px)`;
    c.rotate(Math.atan2(dy, dx)); c.scale(1 + st, 1); c.rotate(ph + t * (5 + h * 7)); c.scale(1, .45 + .5 * Math.abs(Math.sin(t * 9 + ph)));
    const f = new Path2D(`M${-l} 0Q${-l * .1} ${-l * .72} ${l} 0Q${-l * .1} ${l * .72} ${-l} 0Z`); if (p.k > 1.4) { c.strokeStyle = INK; c.lineWidth = Math.min(7, 1.2 * p.k); c.stroke(f); }
    c.fillStyle = h < .4 ? '#2f7a58' : h < .75 ? '#7fae4c' : '#ffa33a'; c.fill(f); c.fillStyle = h < .4 ? '#57a566' : h < .75 ? '#c2d160' : '#ffd66b'; c.fill(new Path2D(`M${-l} 0Q${-l * .1} ${-l * .72} ${l} 0Z`)); c.restore();
  }
}
function rim(cam, L, q, P, k) { // cahaya sisi tajam gaya sel + pantulan biru dari tapak tangan
  bc.clearRect(0, 0, W, H); bc.drawImage(lay, 0, 0);
  const jalur = (dx, dy, col, a, b) => { tc.globalCompositeOperation = 'source-over'; tc.filter = 'none'; tc.clearRect(0, 0, W, H); tc.drawImage(base, 0, 0); tc.globalCompositeOperation = 'destination-out'; tc.filter = `blur(${b}px)`; tc.drawImage(base, dx, dy); tc.drawImage(base, dx, dy); tc.filter = 'none'; tc.globalCompositeOperation = 'source-in'; tc.fillStyle = col; tc.fillRect(0, 0, W, H); lc.globalCompositeOperation = 'source-atop'; lc.globalAlpha = a; lc.drawImage(tmp, 0, 0); lc.globalAlpha = 1; };
  const w = 4 + 2.1 * k; jalur(-L[0] * w, -L[1] * w, '#ffb648', .95, 1.1); jalur(-L[0] * w * .45, -L[1] * w * .45, '#fff0b8', .9, .8);
  const r = 105 * k * (.5 + .5 * q), g = lc.createRadialGradient(P.x, P.y, 0, P.x, P.y, r); g.addColorStop(0, `rgba(110,205,255,${.5 * cl(q)})`); g.addColorStop(.45, `rgba(50,130,255,${.24 * cl(q)})`); g.addColorStop(1, 'rgba(40,90,255,0)'); lc.fillStyle = g; lc.fillRect(0, 0, W, H); lc.globalCompositeOperation = 'source-over';
}
export function lakar(t) {
  const shot = t < B0 ? 0 : t < C0 ? 1 : 2, K = kamera(t), ps = pose(t), q = kuasa(t), v = keys(laju, t);
  const vy = (keys(tinggi, t + .02) - keys(tinggi, t - .02)) / .04, back = norm([-Math.max(v, 900), -vy * .75 + 90, shot === 1 ? -260 : 0]);
  const w1 = sm(.5, .6, t) * (1 - sm(.74, .84, t)), w2 = sm(2.27, 2.36, t) * (1 - sm(2.5, 2.6, t)), tn = w1 > w2 ? [T1, w1] : [T2, w2];
  const J = rangka({ ...ps, pel: pel(t), kepala: ps.k, RE: shot === 1 ? [-.25, -1, .35] : undefined, tanam: { R: { p: add(tn[0], [6, 10, 2]), w: tn[1] }, L: { p: add(tn[0], [-44, 12, -14]), w: tn[1] * .9 } } });
  const mth = [[-.5, .2, -1], [-1, .26, -.75], [-1, .24, .3]][shot], lg = K.arah(norm(mth)), Pd = K.p(J.dada), L = (([x, y]) => { const d = Math.hypot(x, y) || 1; return [x / d, y / d]; })([lg.x - Pd.x, Math.min(-120, lg.y - Pd.y)]);
  const serang = sm(TUJAH - .35, TUJAH, t), telapak = shot === 1 ? [.15, 1, .1] : serang > 0 ? norm(mix([0, .6, .8], [.55, .8, .1], serang)) : [0, .35, 1];
  const d = norm(sub(J.wR, J.eR)), pn = norm(sub(telapak, mul(d, dot(telapak, d)))), pusat = add(add(J.wR, d, 20 + 12 * serang), pn, 13 + 9 * q), PP = K.p(pusat), paksi = shot === 1 ? norm([-.1, 1, .75]) : norm(add(back, shot ? [.45, .75, .95] : [0, .35, 0]));
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.filter = 'none';
  langit(c, K, norm(mth), t);
  hutan(c, K, t, Pd.z, () => {
    if (shot === 1) { c.fillStyle = `rgba(24,20,74,${.5 * sm(3.68, 4.2, t)})`; c.fillRect(0, 0, W, H); garisLaju(t, PP.x, PP.y, 90, 420, '#8fdcff', .5 * sm(3.68, 4, t)); }
    const A = K.p(J.pel), F = K.p(add(J.pel, [-120, 0, 0])), ang = Math.atan2(A.y - F.y, A.x - F.x);
    if (shot === 0) garisLaju(t, 0, 0, 34, 0, '#fff3d0', .55 * cl((v - 500) / 1200), ang);
    if (shot === 2) { const V = K.arah([-1, 0, 0]); garisLaju(t, V.x, V.y, 80, 330, '#fff0cc', .6); }
    daun(K, t, false, null);
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H);
    lukisBayu(lc, K, J, { t, angin: back, cahaya: L, telapak, buka: shot === 0 ? .55 : 1, mata: shot === 1 ? lerp(.8, 1.12, sm(3.7, 3.9, t)) : 1, mulut: shot === 2 ? sm(6.5, 6.9, t) * 1.15 : 0, kakiR: .6, kakiL: .6 });
    rim(K, L, q, PP, Pd.k); 
    const dekat = PP.z < Pd.z + 12 || shot; if (!dekat) tenaga(K, pusat, t, q, back, paksi);
    c.drawImage(lay, 0, 0); if (dekat) tenaga(K, pusat, t, q, back, paksi);
  });
  daun(K, t, true, K.p(J.kep));
  if (shot === 0) { const A = K.p(J.pel), F = K.p(add(J.pel, [-120, 0, 0])); garisLaju(t + 9, 0, 0, 7, 0, '#ffffff', .5 * cl((v - 700) / 1200), Math.atan2(A.y - F.y, A.x - F.x)); }
  if (shot === 2) garisLaju(t + 5, PP.x, PP.y, 46, 760, INK, .55);
  // debu hentakan pada dahan
  for (const [T, p] of [[.62, T1], [2.38, T2]]) { const u = (t - T) / .4; if (u > 0 && u < 1) for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI, P = K.p(add(p, [Math.cos(a) * 95 * u ** .5, Math.sin(a) * 42 * u ** .5, 15])); c.fillStyle = `rgba(255,226,180,${(1 - u) * .85})`; c.beginPath(); c.arc(P.x, P.y, (1 - u) * 9 * P.k, 0, 7); c.fill(); } }
  // gred hangat dan vignet
  c.globalCompositeOperation = 'soft-light'; let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(90,60,190,.35)'); g.addColorStop(.5, 'rgba(255,170,80,.3)'); g.addColorStop(1, 'rgba(30,20,90,.55)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  // bingkai hentaman
  const f = Math.round(t * 60), i0 = Math.round(3.68 * 60), i1 = Math.round(TUJAH * 60);
  for (const k of [i0, i1]) if (f >= k && f < k + 4) { c.globalCompositeOperation = 'saturation'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'color-dodge'; c.fillStyle = '#8a8a8a'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#9fd4ff'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; garisLaju(t, PP.x, PP.y, 130, 240, INK, .95); }
  const kilat = .55 * Math.exp(-Math.max(0, t - 3.74) * 9) * (t >= 3.74) ; if (kilat > .02) { c.fillStyle = `rgba(200,240,255,${kilat})`; c.fillRect(0, 0, W, H); }
  const e = sm(7.45, 7.95, t); if (e) { g = c.createRadialGradient(PP.x, PP.y, 0, PP.x, PP.y, 60 + 2300 * e * e); g.addColorStop(0, '#fff'); g.addColorStop(.55, `rgba(225,248,255,${cl(e * 1.5)})`); g.addColorStop(.8, `rgba(80,170,255,${e * .8})`); g.addColorStop(1, 'rgba(40,90,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
}
window.lakar = lakar; window.sedia = true;
if (!new URLSearchParams(location.search).has('render')) { const t0 = performance.now(); (function f() { lakar(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(f); })(); }
