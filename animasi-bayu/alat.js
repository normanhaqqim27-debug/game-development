// Vektor 3D, kamera dan bentuk bergaris dakwat.
export const W = 1080, H = 1920, INK = '#1a1128';
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a, b) => add(a, b, -1);
export const mul = (a, k) => a.map(v => v * k);
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = a => Math.hypot(...a);
export const norm = a => mul(a, 1 / (len(a) || 1));
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const lerp = (a, b, t) => a + (b - a) * t;
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// lengkung Hermite melalui [masa, nilai|vektor]
export function keys(ks, t) {
  const n = ks.length; if (t <= ks[0][0]) return ks[0][1]; if (t >= ks[n - 1][0]) return ks[n - 1][1];
  let i = 0; while (t > ks[i + 1][0]) i++;
  const [t0, a] = ks[i], [t1, b] = ks[i + 1], h = t1 - t0, u = (t - t0) / h, pa = ks[i - 1], pb = ks[i + 2];
  const f = (a, b, p, q) => {
    const d = (b - a) / h;
    const m = (e, g) => e * g <= 0 ? 0 : 2 * e * g / (e + g); // monoton, tiada terlajak
    const m0 = p === undefined ? d : m((a - p) / (t0 - pa[0]), d), m1 = q === undefined ? d : m(d, (q - b) / (pb[0] - t1));
    const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * b + (u3 - u2) * h * m1;
  };
  return Array.isArray(a) ? a.map((v, k) => f(v, b[k], pa?.[1][k], pb?.[1][k])) : f(a, b, pa?.[1], pb?.[1]);
}
export class Kamera {
  constructor(pos, target, f, roll = 0, cy = 800) {
    this.pos = pos; this.f = f; this.cy = cy; this.z = norm(sub(target, pos));
    const r = norm(cross(this.z, [0, 1, 0])), u = cross(r, this.z), c = Math.cos(roll), s = Math.sin(roll);
    this.r = add(mul(r, c), u, s); this.u = add(mul(u, c), r, -s);
  }
  p(q) { const d = sub(q, this.pos), z = dot(d, this.z), k = this.f / Math.max(z, 1); return { x: W / 2 + dot(d, this.r) * k, y: this.cy - dot(d, this.u) * k, k, z }; }
  arah(d) { const z = dot(d, this.z); return { x: W / 2 + dot(d, this.r) / z * this.f, y: this.cy - dot(d, this.u) / z * this.f, z }; }
}
export function hull(ps) {
  ps = [...ps].sort((a, b) => a.x - b.x || a.y - b.y); const c = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const h = l => { const s = []; for (const p of l) { while (s.length > 1 && c(s.at(-2), s.at(-1), p) <= 0) s.pop(); s.push(p); } s.pop(); return s; };
  return [...h(ps), ...h(ps.reverse())];
}
export const polyP = ps => { const q = new Path2D(); ps.forEach((p, i) => i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y)); q.closePath(); return q; };
export function lembutP(ps) { const q = new Path2D(), n = ps.length, m = (a, b) => [(a.x + b.x) / 2, (a.y + b.y) / 2]; q.moveTo(...m(ps[n - 1], ps[0])); ps.forEach((p, i) => q.quadraticCurveTo(p.x, p.y, ...m(p, ps[(i + 1) % n]))); q.closePath(); return q; }
// kapsul tirus dengan sedikit otot
export function kapsul(a, b, ra, rb, bul = 0) {
  const g = Math.atan2(b.y - a.y, b.x - a.x), q = new Path2D(), n = g + Math.PI / 2, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, rm = (ra + rb) / 2 + bul;
  const c = Math.cos(n), s = Math.sin(n);
  q.arc(a.x, a.y, ra, n, n + Math.PI); q.quadraticCurveTo(mx - c * rm, my - s * rm, b.x - c * rb, b.y - s * rb);
  q.arc(b.x, b.y, rb, n + Math.PI, n + 2 * Math.PI); q.quadraticCurveTo(mx + c * rm, my + s * rm, a.x + c * ra, a.y + s * ra); q.closePath(); return q;
}
// pita tirus sepanjang titik; lebar fungsi 0..1
export function pita(ps, w) {
  const L = [], R = []; ps.forEach((p, i) => {
    const a = ps[Math.max(0, i - 1)], b = ps[Math.min(ps.length - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, k = w(i / (ps.length - 1)) * (p.k ?? 1);
    L.push({ x: p.x - (b.y - a.y) / d * k, y: p.y + (b.x - a.x) / d * k }); R.push({ x: p.x + (b.y - a.y) / d * k, y: p.y - (b.x - a.x) / d * k });
  }); return polyP([...L, ...R.reverse()]);
}
