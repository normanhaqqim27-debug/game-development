// Watak kartun 2D rata. Unit: 100 = 1 meter, asalan di antara tapak kaki, y negatif ke atas.
import { mk } from './lukis.js';
const P = 5.6; // piksel seunit
const el = (c, x, y, rx, ry, col, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, 7); c.fill(); };
const pt = (c, col, d) => { c.fillStyle = col; c.fill(new Path2D(d)); };
const ln = (c, col, w, d) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };

// bentuk mulut: a=terbuka luas, i=lebar, u=bulat, m=tutup
function mulut(c, x, y, k, open, shape, mood, inner = '#6b1f38') {
  if (open < .12) {
    const s = mood === 'senyum' ? 5 : mood === 'datar' ? 0 : 2.5;
    return ln(c, '#4a2036', 2.1 * k, mood === 'sinis' ? `M${x - 8 * k} ${y + 1}Q${x} ${y + 6 * k} ${x + 10 * k} ${y - 3 * k}` : `M${x - 8 * k} ${y}Q${x} ${y + s * 1.6 * k} ${x + 8 * k} ${y}`);
  }
  const w = { a: 9, i: 11, u: 5.5 }[shape] * k, h = { a: 11, i: 6, u: 8 }[shape] * open * k;
  c.save(); c.beginPath(); c.moveTo(x - w, y - h * .35);
  c.quadraticCurveTo(x, y - h * .75, x + w, y - h * .35); c.bezierCurveTo(x + w, y + h, x - w, y + h, x - w, y - h * .35); c.closePath();
  c.fillStyle = inner; c.fill(); c.clip();
  el(c, x, y + h * .85, w * .8, h * .5, '#f0787c');
  if (shape !== 'u') { c.fillStyle = '#fff6e6'; c.fillRect(x - w * .7, y - h * .8, w * 1.4, h * .42); }
  c.restore();
}

export function mia(c, o) {
  const { walk = 0, ph = 0, bob = 0, tilt = 0, look = 0, lookY = 0, blink = 0, open = 0, shape = 'a', mood = 'biasa', brow = 0, armR = 0, armL = 0, breath = 0 } = o;
  const K = '#ffc93c', K2 = '#eaa21f', SK = '#f3b98c', SK2 = '#dc9468', H = '#2c2140', H2 = '#40305c';
  const l = Math.max(0, Math.sin(ph)) * walk, r = Math.max(0, -Math.sin(ph)) * walk;
  // kaki
  for (const [s, lift] of [[-1, l], [1, r]]) {
    const y = -lift * 13, k = 1 + lift * .1;
    c.fillStyle = s < 0 ? '#2f4f7d' : '#35598c'; c.beginPath(); c.roundRect(s * 11 - 8, -46 - bob, 16, 34 + bob + y, 5); c.fill();
    c.save(); c.translate(s * 11.5, y); c.scale(k, k);
    pt(c, '#d8433f', 'M-9 -22H9V-7Q13 -4 13 0H-13Q-13 -4 -9 -7Z'); c.fillStyle = '#a92c3c'; c.fillRect(-13, -3.4, 26, 3.4); c.fillStyle = '#ef6f5c'; c.fillRect(-10, -23, 20, 4.5);
    c.restore();
  }
  c.save(); c.translate(0, -bob); c.rotate(Math.sin(ph) * .025 * walk);
  const sway = Math.sin(ph) * .5 * walk;
  // lengan belakang badan
  const arm = (s, a) => {
    c.save(); c.translate(s * 20, -79); c.rotate(-s * (.22 + a));
    el(c, 0, 38, 6.4, 6.6, SK);
    c.fillStyle = s < 0 ? K2 : '#f7b92d'; c.beginPath(); c.roundRect(-7.5, -5, 15, 39, 7.5); c.fill();
    c.fillStyle = '#c97f17'; c.fillRect(-7.5, 29, 15, 3.4); c.restore();
  };
  arm(-1, armL + sway * .6);
  // baju hujan
  const b = breath * .8;
  pt(c, K, `M-17 ${-88 - b}Q0 ${-94 - b} 17 ${-88 - b}Q25 -76 29 -36Q0 -28 -29 -36Q-25 -76 -17 ${-88 - b}Z`);
  pt(c, K2, `M-17 ${-88 - b}Q-25 -76 -29 -36Q-20 -33.4 -11 -32.5Q-16 -62 -9 -90Z`);
  ln(c, '#c97f17', 1.5, 'M1 -88Q3 -60 2 -32');
  for (const y of [-74, -59, -44]) el(c, 7, y, 2.3, 2.3, '#8a4a1c');
  ln(c, '#7c3f52', 4, 'M-15 -88Q6 -66 25 -52'); // tali beg
  c.fillStyle = '#9c4d5e'; c.beginPath(); c.roundRect(17, -56, 18, 17, 4); c.fill(); c.fillStyle = '#7c3a50'; c.beginPath(); c.roundRect(17, -56, 18, 8, 4); c.fill(); el(c, 26, -47.5, 1.8, 1.8, '#ffd76a');
  arm(1, armR - sway * .6);
  // kepala
  c.translate(0, -90); c.rotate(tilt);
  const X = look * 7, Y = lookY * 4;
  el(c, 0, -2, 21, 8, '#f2b42a'); el(c, 0, -5, 15, 5, '#c97f17');
  pt(c, H, 'M-37 -34Q-41 -76 0 -78Q41 -76 37 -34Q39 -12 31 -5Q0 2 -31 -5Q-39 -12 -37 -34Z');
  el(c, -30 + X * .3, -27, 5.5, 7, SK2); el(c, 30 + X * .3, -27, 5.5, 7, SK2);
  pt(c, SK, `M${-28 + X * .3} -42Q-31 -3 ${X * .5} -1Q31 -3 ${28 + X * .3} -42Q0 -66 ${-28 + X * .3} -42Z`);
  c.save(); c.globalAlpha = .5; el(c, -17 + X, -17 + Y, 6, 3.8, '#ee7f6c'); el(c, 17 + X, -17 + Y, 6, 3.8, '#ee7f6c'); c.restore();
  // mata
  for (const s of [-1, 1]) {
    const x = s * 12.5 + X, y = -28 + Y, h = 7.6 * (1 - blink) * (mood === 'datar' ? .62 : mood === 'kagum' ? 1.18 : 1);
    if (h < 1.6) ln(c, '#2c2140', 2.2, `M${x - 5.5} ${y}Q${x} ${y + 3} ${x + 5.5} ${y}`);
    else {
      el(c, x, y, 6.6, h + .8, '#fffaf0'); c.save(); c.beginPath(); c.ellipse(x, y, 6.6, h + .8, 0, 0, 7); c.clip();
      el(c, x + look * 2.6, y + lookY * 2, 4.5, 6, '#3a2348'); el(c, x + look * 2.6 + 1.6, y - 2.2 + lookY * 2, 1.7, 1.9, '#fff');
      if (mood === 'datar') { c.fillStyle = SK2; c.fillRect(x - 8, y - 10, 16, 6.8); } c.restore();
      ln(c, '#2c2140', 2, mood === 'datar' ? `M${x - 7} ${y - 3.4}H${x + 7}` : `M${x - 6.6} ${y - h * .5}Q${x} ${y - h - 2.6} ${x + 6.6} ${y - h * .5}`);
    }
    const by = -41.5 + Y - brow * 3.5 - (s > 0 && mood === 'tanya' ? 2.5 : 0);
    ln(c, H, 2.6, `M${x - 6} ${by + (s < 0 ? 1 : 0)}Q${x} ${by - 2.4} ${x + 6} ${by + (s > 0 ? 1 : 0)}`);
  }
  el(c, X * 1.35, -19.5 + Y, 2.2, 1.6, SK2);
  mulut(c, X * 1.1, -10 + Y, .85, open, shape, mood === 'kagum' ? 'senyum' : mood);
  // rambut depan
  pt(c, H, `M-37 -30Q-42 -77 0 -79Q42 -77 37 -30Q34 -42 ${29 + X * .3} -47Q22 -46 ${15 + X * .4} -53Q8 -45 ${-3 + X * .4} -52Q-12 -44 ${-19 + X * .3} -49Q-31 -44 -37 -30Z`);
  pt(c, H2, 'M-26 -61Q-14 -74 6 -72Q-10 -68 -19 -57Z');
  pt(c, '#ee5b56', 'M21 -62L34 -69Q38 -60 35 -54Z'); pt(c, '#d8433f', 'M21 -62L13 -73Q23 -78 27 -72Z'); el(c, 22, -63, 3.6, 3.6, '#ffd76a');
  c.restore();
}

export function oyen(c, o) {
  const { walk = 0, ph = 0, bob = 0, tilt = 0, look = 0, lookY = 0, blink = 0, open = 0, shape = 'a', mood = 'sinis', tail = 0, armR = 0, armL = 0, sq = 1, breath = 0, wink = 0 } = o;
  const O = '#f28a30', O2 = '#d0651f', O3 = '#b04f1c', C = '#ffe6bf';
  c.save(); c.scale(1 / Math.sqrt(sq), sq);
  // ekor
  c.save(); c.translate(-14, -14 - bob);
  ln(c, O, 10, `M0 0C-16 4 ${-29 - tail * 3} ${-8} ${-22 + tail * 5} ${-27}`); ln(c, O3, 10, `M${-22.4 + tail * 4.7} -24L${-22 + tail * 5} -27`); c.restore();
  const l = Math.max(0, Math.sin(ph)) * walk, r = Math.max(0, -Math.sin(ph)) * walk;
  for (const [s, k] of [[-1, l], [1, r]]) { c.fillStyle = s < 0 ? O2 : O; c.beginPath(); c.roundRect(s * 10 - 6.5, -22 - bob, 13, 20 + bob - k * 9, 6); c.fill(); el(c, s * 11, -4 - k * 9, 9, 5, C); }
  c.translate(0, -bob);
  const arm = (s, a) => { c.save(); c.translate(s * 15, -40); c.rotate(-s * (.3 + a)); c.fillStyle = s < 0 ? O2 : O; c.beginPath(); c.roundRect(-5, -4, 10, 25, 5); c.fill(); el(c, 0, 20, 5.6, 5.2, C); c.restore(); };
  arm(-1, armL);
  pt(c, O, `M-14 -46Q-23 -22 -18 -11Q0 -4 18 -11Q23 -22 14 -46Z`);
  pt(c, O2, 'M-14 -46Q-23 -22 -18 -11Q-14 -9.3 -9 -8.4Q-15 -28 -7 -46Z'); el(c, 2, -22 - breath * .4, 10.5, 13.5, C);
  arm(1, armR);
  pt(c, '#2c9a92', 'M-17 -46Q0 -36 17 -46L15 -39Q0 -30 -15 -39Z'); el(c, 1, -34.5, 3.8, 3.8, '#ffd44d'); ln(c, '#a8741c', 1, 'M1 -34V-31.6');
  // kepala
  c.translate(0, -44); c.rotate(tilt);
  const X = look * 5, Y = lookY * 3;
  for (const s of [-1, 1]) { pt(c, s < 0 ? O2 : O, `M${s * 30} -22L${s * 31} -56Q${s * 16} -52 ${s * 8} -40Z`); pt(c, '#f7a59a', `M${s * 26} -30L${s * 27} -48Q${s * 19} -45 ${s * 14} -38Z`); }
  pt(c, O, 'M-35 -20Q-36 -46 0 -46Q36 -46 35 -20Q34 2 0 3Q-34 2 -35 -20Z');
  pt(c, O2, 'M-35 -20Q-36 -39 -18 -44Q-29 -28 -22 -1Q-34 -6 -35 -20Z');
  for (const [x, h] of [[-8, 9], [0, 13], [8, 9]]) ln(c, O3, 3.6, `M${x + X * .5} -44L${x * .85 + X * .6} ${-44 + h}`);
  for (const s of [-1, 1]) { ln(c, O3, 3, `M${s * 33.5} -18L${s * 27} -16.5`); ln(c, O3, 3, `M${s * 32} -9L${s * 26} -9`); }
  el(c, -6.5 + X, -9 + Y, 10.5, 8, C); el(c, 6.5 + X, -9 + Y, 10.5, 8, C);
  for (const s of [-1, 1]) {
    const bl = Math.max(blink, s > 0 ? wink : 0), x = s * 14 + X, y = -23 + Y, ry = 8.2 * (1 - bl);
    if (ry < 1.8) { ln(c, '#4a2036', 2.3, `M${x - 6} ${y + 1}Q${x} ${y - 4} ${x + 6} ${y + 1}`); continue; }
    c.save(); c.beginPath(); c.ellipse(x, y, 7.4, ry, 0, 0, 7); c.fillStyle = '#e9f29a'; c.fill(); c.clip();
    el(c, x + look * 2.6, y + lookY * 2, 3.4, 6.2, '#2b1a34'); el(c, x + look * 2.6 + 1.4, y - 3, 1.5, 1.7, '#fff');
    if (mood === 'sinis') { c.fillStyle = O2; c.fillRect(x - 9, y - 10, 18, 7); } c.restore();
    if (mood === 'sinis') ln(c, '#4a2036', 2, `M${x - 7.4} ${y - 3}H${x + 7.4}`);
  }
  pt(c, '#d8586a', `M${X * 1.2 - 3.6} ${-15 + Y}H${X * 1.2 + 3.6}L${X * 1.2} ${-11.4 + Y}Z`);
  mulut(c, X * 1.1, -6 + Y, .72, open, shape, mood);
  c.globalAlpha = .75; for (const s of [-1, 1]) for (const k of [0, 1]) ln(c, '#fff3dc', 1, `M${s * 20 + X} ${-9 + k * 4}L${s * 42 + X} ${-12 + k * 7}`);
  c.restore();
}

// Kanvas watak + cahaya sisi lembut dikira daripada siluet.
export class Sprite {
  constructor(w, h, draw) { Object.assign(this, { w, h, draw, cv: mk(w * P, h * P), t: mk(w * P, h * P) }); this.c = this.cv.getContext('2d'); this.q = this.t.getContext('2d'); }
  lukis(o, sinar) {
    const { c, q, cv, t, w, h } = this;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, cv.width, cv.height);
    c.save(); c.scale(P, P); c.translate(w / 2, h - 4); this.draw(c, o); c.restore();
    // teduhan ambien senja, lebih gelap di sebelah kiri-bawah
    c.globalCompositeOperation = 'source-atop';
    const g = c.createLinearGradient(0, cv.height, cv.width, 0);
    g.addColorStop(0.1, 'rgba(58,34,110,.38)'); g.addColorStop(.55, 'rgba(90,50,130,.1)'); g.addColorStop(1, 'rgba(255,150,90,.1)');
    c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
    c.globalCompositeOperation = 'source-over';
    const base = mk(cv.width, cv.height); base.getContext('2d').drawImage(cv, 0, 0);
    for (const [dx, dy, blur, col, a] of sinar) {
      q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.filter = 'none'; q.clearRect(0, 0, t.width, t.height);
      q.drawImage(base, 0, 0);
      q.globalCompositeOperation = 'destination-out'; q.filter = `blur(${blur * P}px)`;
      q.drawImage(base, -dx * P, -dy * P); q.drawImage(base, -dx * P, -dy * P); q.filter = 'none';
      q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, t.width, t.height);
      c.globalCompositeOperation = 'screen'; c.globalAlpha = a; c.drawImage(t, 0, 0); c.globalAlpha = 1;
    }
    c.globalCompositeOperation = 'source-over';
  }
}
