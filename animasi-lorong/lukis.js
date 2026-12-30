// Alat lukisan: warna, rawak berbenih dan sapuan berus.
let s = 7;
export const seed = n => { s = n; };
export const R = (a = 1, b) => {
  s = (s * 1664525 + 1013904223) >>> 0;
  const r = s / 4294967296;
  return b === undefined ? r * a : a + r * (b - a);
};
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const rgba = (h, a = 1) => `rgba(${hex(h).join()},${a})`;
export const mix = (a, b, t) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
export const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });

// Isi segi empat dengan lapisan sapuan berus gouache.
export function daub(c, x, y, w, h, col, { n = 60, len = .5, wid = .08, ang = 0, j = .22, a = .28, base = true } = {}) {
  c.save();
  c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (base) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  strokes(c, x, y, w, h, col, { n, len, wid, ang, j, a });
  c.restore();
}
export function strokes(c, x, y, w, h, col, { n = 60, len = .5, wid = .08, ang = 0, j = .22, a = .28 } = {}) {
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const px = x + R(w), py = y + R(h), l = len * R(.4, 1.2), g = ang + R(-.18, .18);
    const k = R();
    c.strokeStyle = rgba(mix(col, k < .4 ? '#1b1440' : k < .75 ? '#ffd9a0' : '#5fb8c4', R(j)), a * R(.4, 1));
    c.lineWidth = wid * R(.4, 1.3);
    c.beginPath(); c.moveTo(px, py);
    c.quadraticCurveTo(px + Math.cos(g) * l * .5, py + Math.sin(g) * l * .5 + R(-.03, .03), px + Math.cos(g) * l, py + Math.sin(g) * l);
    c.stroke();
  }
}
// Garisan tangan yang sedikit bergoyang.
export function ink(c, pts, col, w = .02, close = false) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  pts.forEach(([x, y], i) => {
    if (!i) return c.moveTo(x, y);
    const [a, b] = pts[i - 1];
    c.quadraticCurveTo((a + x) / 2 + R(-.012, .012), (b + y) / 2 + R(-.012, .012), x, y);
  });
  if (close) c.closePath();
  c.stroke();
}
export const box = (c, x, y, w, h, col = 'rgba(32,18,48,.6)', lw = .022) =>
  ink(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], col, lw);
export function poly(c, pts, col) {
  c.fillStyle = col; c.beginPath();
  pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p));
  c.closePath(); c.fill();
}
export function glow(c, x, y, r, col, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(.35, rgba(col, a * .45)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
export function leaf(c, x, y, l, w, ang, col) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = col; c.beginPath(); c.moveTo(0, 0);
  c.quadraticCurveTo(l * .4, -w, l, 0); c.quadraticCurveTo(l * .4, w, 0, 0); c.fill();
  c.strokeStyle = 'rgba(255,240,180,.25)'; c.lineWidth = w * .1; c.beginPath(); c.moveTo(0, 0); c.lineTo(l * .9, 0); c.stroke();
  c.restore();
}
