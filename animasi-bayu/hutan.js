// Hutan senja: batang, dahan dan rumpun daun sel yang diunjur dalam ruang 3D.
import { W, H, INK, add, rng, mk, lerp, cl, polyP, kapsul, pita } from './alat.js';
const TON = [ // dekat -> jauh: [gelap, tengah, cerah, rim]
  ['#14293f', '#1f4a4c', '#2f6e54', '#ffb44f'], ['#1f3d55', '#2c6460', '#4d8c5b', '#ffc35c'],
  ['#4a4870', '#5d7473', '#8c9a66', '#ffd27a'], ['#8d5b7c', '#b27a78', '#d99c70', '#ffe09a']];
function rumpun(seed, [g, m, l, rim], tebal) {
  const R = rng(seed), cv = mk(560, 440), c = cv.getContext('2d'), bl = [];
  for (let i = 0; i < 17; i++) { const a = R() * 6.28, r = Math.sqrt(R()); bl.push([280 + Math.cos(a) * r * 165, 235 + Math.sin(a) * r * 95, 55 + R() * 42]); }
  const lob = (x, y, r, k, col) => { c.fillStyle = col; for (let j = 0; j < 15; j++) { const a = j / 15 * 6.28 + R() * .3, q = r * k; c.save(); c.translate(x + Math.cos(a) * q * .72, y + Math.sin(a) * q * .72); c.rotate(a + (R() - .5)); c.beginPath(); c.moveTo(-q * .3, 0); c.quadraticCurveTo(q * .1, -q * .26, q * .52, 0); c.quadraticCurveTo(q * .1, q * .26, -q * .3, 0); c.fill(); c.restore(); } c.beginPath(); c.arc(x, y, r * k * .82, 0, 7); c.fill(); };
  if (tebal) for (const [x, y, r] of bl) lob(x, y, r + tebal, 1, INK);
  for (const [x, y, r] of bl) lob(x, y, r, 1, g);
  bl.sort((a, b) => b[1] - a[1]);
  for (const [x, y, r] of bl) { lob(x - r * .1, y - r * .2, r, .74, m); if (y < 300) lob(x - r * .18, y - r * .36, r, .46, l); }
  // cahaya matahari hanya pada pinggir atas-kiri siluet
  const t = mk(560, 440), q = t.getContext('2d'); q.drawImage(cv, 0, 0); q.globalCompositeOperation = 'destination-out'; q.drawImage(cv, 9, 12); q.globalCompositeOperation = 'source-in'; q.fillStyle = rim; q.fillRect(0, 0, 560, 440);
  c.globalCompositeOperation = 'source-atop'; c.globalAlpha = .85; c.drawImage(t, tebal ? 5 : 0, tebal ? 6 : 0); c.globalAlpha = 1;
  c.fillStyle = l; for (let i = 0; i < 46; i++) { c.save(); c.translate(90 + R() * 380, 80 + R() * 230); c.rotate(R() * 6.3); c.beginPath(); c.ellipse(0, 0, 11 + R() * 7, 4, 0, 0, 7); c.fill(); c.restore(); }
  return cv;
}
export const DAUN = TON.map((t, i) => [0, 1, 2, 3].map(k => rumpun(100 + i * 10 + k, t, [7, 5, 0, 0][i])));
export const pokok = [], dahan = [];
{ const R = rng(9);
  for (let x = -1800; x < 21500; x += 78) {
    const near = R() < .1, s = R() < .58 ? -1 : 1, z = s * (near ? 300 + R() * 200 : 420 + R() ** 1.4 * 2900);
    pokok.push({ x: x + R() * 120, z, r: 30 + R() * 48, y: 420 + R() * 700, m: R() * 9 | 0, d: [[0, 60, 30, 1.35, 1]].concat(Array.from({ length: 5 }, () => [R() * 340 - 170, R() * 620 - 480, R() * 300 - 150, .9 + R() * 1.1, R() * 4 | 0])) });
  } }
const fog = ['#14293f', '#39425f', '#7c5a78', '#c9816f'];
const aras = z => z < 620 ? 0 : z < 1250 ? 1 : z < 2200 ? 2 : 3;
export function langit(c, K, mth, t) {
  const hz = K.arah([K.z[0], 0, K.z[2]]).y, g = c.createLinearGradient(0, hz - 1500, 0, hz + 380);
  for (const [s, k] of [[0, '#2b2a68'], [.28, '#6a3f86'], [.5, '#cf5b74'], [.68, '#ff8f4f'], [.8, '#ffd07a'], [1, '#ff9a5c']]) g.addColorStop(s, k);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const s = K.arah(mth); if (s.z > 0) {
    const q = c.createRadialGradient(s.x, s.y, 60, s.x, s.y, 900); q.addColorStop(0, 'rgba(255,240,180,.95)'); q.addColorStop(.3, 'rgba(255,190,100,.5)'); q.addColorStop(1, 'rgba(255,140,80,0)'); c.fillStyle = q; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(s.x, s.y, 128, 0, 7); c.fill();
  }
  const R = rng(5); for (let i = 0; i < 7; i++) { // awan sel
    const x = ((R() * 2400 - t * 30 - K.z[2] * 0) % 2000) - 400, y = hz - 330 - R() * 950, w = 130 + R() * 260, b = [];
    for (let k = 0; k < 7; k++) b.push([x + (k / 6 - .5) * w * 2, y - R() * w * .34 * Math.sin((k + .5) / 7 * 3.1), w * (.06 + .3 * Math.sin((k + .5) / 7 * 3.1) * (.6 + .6 * R()))]);
    for (const [dy, col] of [[0, 'rgba(150,60,110,.55)'], [-9, 'rgba(255,170,120,.85)'], [-20, 'rgba(255,226,170,.9)']]) { c.fillStyle = col; c.beginPath(); for (const [a, d, r] of b) { const rr = r * (1 + dy / 60); c.moveTo(a + rr, d + dy); c.ellipse(a, d + dy, rr * 1.5, rr * .7, 0, 0, 7); } c.fill(); }
  }
}
export function hutan(c, K, t, zN, lukisN) {
  const L = [];
  for (const p of pokok) {
    const a = K.p([p.x, 0, p.z]); if (a.z < 60 || a.z > 4200 || Math.abs(a.x - W / 2) > 900 + 420 * a.k) continue;
    L.push([a.z, () => {
      const i = aras(a.z), A = K.p([p.x, -1500, p.z]), B = K.p([p.x + 20, p.y * .62 + 60, p.z]); if (A.z < 20 || B.z < 20) return;
      const q = polyP([{ x: A.x - p.r * 1.5 * a.k, y: A.y }, { x: a.x - p.r * a.k, y: a.y }, { x: B.x - p.r * .5 * a.k, y: B.y }, { x: B.x + p.r * .5 * a.k, y: B.y }, { x: a.x + p.r * a.k, y: a.y }, { x: A.x + p.r * 1.5 * a.k, y: A.y }]);
      if (i < 2) { c.strokeStyle = INK; c.lineWidth = i ? 5 : 9; c.stroke(q); }
      c.fillStyle = ['#33243f', '#4b3853', '#80576f', '#c17a70'][i]; c.fill(q); c.save(); c.clip(q);
      c.translate(-p.r * .75 * a.k * 1.6, 0); c.fillStyle = ['#5b3a45', '#7c5056', '#a86a68', '#dd9a74'][i]; c.fill(q); c.translate(-p.r * .55 * a.k, 0); c.fillStyle = ['#e88a45', '#f0a050', '#ffb469', '#ffc67c'][i]; c.fill(q); c.restore();
      if (i < 2) { c.strokeStyle = INK; c.lineWidth = 2.5 + 2 * (1 - i); const R = rng(p.m); for (let k = 0; k < 9; k++) { const u = R() * 1.2 - .6, y = a.y + (R() * 1300 - 650) * a.k; c.beginPath(); c.moveTo(a.x + u * p.r * a.k, y); c.lineTo(a.x + (u + .06) * p.r * a.k, y + 90 * a.k); c.stroke(); } }
      for (const [dx, dy, dz, s, k] of p.d) { const d = K.p([p.x + dx, p.y * .62 + dy, p.z + dz]); if (d.z < 40) continue; const w = 560 * s * d.k * 1.05, h = w * .786; if (d.x + w < 0 || d.x - w > W || d.y + h < 0 || d.y - h > H) continue; c.drawImage(DAUN[i][k], d.x - w / 2, d.y - h / 2, w, h); }
    }]);
  }
  // kanopi di bawah: lautan daun supaya terasa tinggi
  for (let gx = Math.floor((K.pos[0] - 2600) / 260); gx < (K.pos[0] + 2600) / 260; gx++) for (let gz = -9; gz < 4; gz++) {
    const R = rng(gx * 131 + gz * 7919), q = [gx * 260 + R() * 200, -400 - R() * 200, gz * 290 + R() * 180], a = K.p(q); if (a.z < 150 || a.z > 3600) continue; const w = 620 * a.k, h = w * .8; if (a.x + w < 0 || a.x - w > W || a.y - h > H || a.y + h < 0) continue;
    L.push([a.z + 30, () => c.drawImage(DAUN[aras(a.z)][(gx * gx + gz * gz) & 3], a.x - w / 2, a.y - h / 2, w, h)]);
  }
  for (const d of dahan) { const a = K.p(d.p); if (a.z < 60 || a.z > 3000) continue;
    L.push([Math.max(a.z, zN) + 30, () => {
      const q0 = K.p(add(d.p, [-210, -70, -190])), q1 = K.p(add(d.p, [-30, -26, -8])), q2 = K.p(add(d.p, [190, -34, -40])); if (Math.min(q0.z, q1.z, q2.z) < 30) return;
      const s1 = kapsul(q0, q1, 46 * q0.k, 25 * q1.k), s2 = kapsul(q1, q2, 25 * q1.k, 11 * q2.k);
      c.strokeStyle = INK; c.lineWidth = 12; c.stroke(s1); c.stroke(s2); for (const s of [s1, s2]) { c.fillStyle = '#4b2f3f'; c.fill(s); c.save(); c.clip(s); c.translate(0, -13 * a.k); c.fillStyle = '#8a5547'; c.fill(s); c.translate(0, -12 * a.k); c.fillStyle = '#ffa850'; c.fill(s); c.restore(); }
    }]); }
  L.push([zN, lukisN]); L.sort((a, b) => b[0] - a[0]).forEach(l => l[1]());
}
