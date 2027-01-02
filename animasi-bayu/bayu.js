// Bayu: rangka 3D ringkas yang dilukis sebagai sel 2D dengan garis dakwat tebal.
import { add, sub, mul, dot, cross, norm, len, mix, lerp, cl, keys, rng, hull, polyP, lembutP, kapsul, pita, INK } from './alat.js';
const C = { vest: ['#31559b', '#1d2f66'], baju: ['#4a4468', '#2b2545'], seluar: ['#434c70', '#282c4e'], kulit: ['#f9c99f', '#c97f6c'], rambut: ['#b5e3dc', '#5796a6'], selendang: ['#ffb02e', '#cf6420'], ikat: ['#cf4a33', '#84283a'], balut: ['#f1e2c6', '#ad9199'], but: ['#2f3050', '#1b1834'] };

function ik(a, t, l1, l2, hint) { // siku/lutut
  let d = sub(t, a), L = Math.min(len(d), (l1 + l2) * .995); const n = norm(d); t = add(a, n, L);
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return [add(add(a, n, x), norm(sub(hint, mul(n, dot(hint, n)))), h), t];
}
export const tapak = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
// o: pel, lean, twist, RA, LA, RW, LW (ofset), kepala[yaw,pitch], tanam{R,L}
export function rangka(o) {
  const le = o.lean * Math.PI / 180, tw = o.twist * Math.PI / 180;
  const up = [Math.sin(le), Math.cos(le), 0], fw0 = [Math.cos(le), -Math.sin(le), 0], sd0 = [0, 0, 1];
  const fw = add(mul(fw0, Math.cos(tw)), sd0, -Math.sin(tw)), sd = add(mul(sd0, Math.cos(tw)), fw0, Math.sin(tw));
  const J = { pel: o.pel, up, fw, sd, fw0, sd0 }; J.dada = add(o.pel, up, 78); J.leher = add(o.pel, up, 98);
  for (const [s, n] of [[1, 'R'], [-1, 'L']]) {
    J['h' + n] = add(add(o.pel, sd0, s * 16), up, -4);
    let an = add(J['h' + n], o[n + 'A']); const tg = o.tanam?.[n]; if (tg) an = mix(an, tg.p, tg.w);
    [J['k' + n], J['a' + n]] = ik(J['h' + n], an, 84, 84, [1, .35, s * .22]);
    J['s' + n] = add(add(J.dada, sd, s * 31), up, 4);
    [J['e' + n], J['w' + n]] = ik(J['s' + n], add(J['s' + n], o[n + 'W']), 56, 54, o[n + 'E'] ?? [-.5, -.8, s * .7]);
  }
  const [y, p] = o.kepala; J.hf = norm([Math.cos(y) * Math.cos(p), Math.sin(p), Math.sin(y) * Math.cos(p)]);
  J.hs = norm(cross(J.hf, [0, 1, 0])); J.hu = cross(J.hs, J.hf); J.kep = add(add(J.leher, up, 30), J.hf, 7);
  J.tapakR = add(J.wR, norm(sub(J.wR, J.eR)), 17);
  return J;
}
export function lukisBayu(c, K, J, o) {
  const P = q => K.p(q), t = o.t, L = o.cahaya, parts = [], S = P(J.dada).k, ink = Math.max(2.4, 2.7 * S ** .8);
  const shape = (p, [a, b], sz, r = 0, line = ink) => { // teduhan sel dua tona
    c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = r * 2 + line * 2; if (r + line > 0) c.stroke(p);
    c.fillStyle = c.strokeStyle = b; c.lineWidth = r * 2; c.fill(p); if (r) c.stroke(p);
    c.save(); if (!r) c.clip(p); else { c.clip(p); }
    c.translate(L[0] * sz, L[1] * sz); c.fillStyle = a; c.fill(p); c.restore();
  };
  const garis = (ps, w, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); ps.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke(); };
  const part = (z, f) => parts.push([z, f]);
  const seg = list => { // satu anggota: dakwat dahulu supaya sendi tidak bergaris
    c.strokeStyle = INK; c.lineJoin = 'round'; c.lineWidth = ink * 2; for (const s of list) c.stroke(s.p); for (const s of list) shape(s.p, s.c, s.r * .55, 0, 0);
  };
  const cap = (a, b, ra, rb, col, bul = 0) => { const A = P(a), B = P(b); return { p: kapsul(A, B, ra * A.k, rb * B.k, bul * A.k), c: col, r: (ra + rb) / 2 * A.k }; };

  // selendang dan ekor ikat kepala: pita berombak ditiup angin
  const back = o.angin;
  const kain = (root, n, L0, w, ph, amp, spread) => Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1), a = amp * u * (1 - .25 * u);
    return P(add(add(add(root, back, L0 * u), [0, 1, 0], Math.sin(t * 15 - u * 7 + ph) * a + spread * u), [0, 0, 1], Math.cos(t * 12 - u * 6 + ph) * a * .7));
  });
  for (const [ph, ln, sp] of [[0, 250, 45], [1.7, 205, -8]]) {
    const ps = kain(add(J.leher, J.fw, -12), 22, ln, 1, ph, 27, sp);
    part(P(add(J.leher, back, 60)).z + 6, () => {
      const w = u => (9 + 11 * Math.sin(Math.min(1, u * 1.25) * 2.4)) * (1 - .25 * u), q = pita(ps, w);
      c.strokeStyle = INK; c.lineWidth = ink * 2; c.lineJoin = 'round'; c.stroke(q); c.fillStyle = C.selendang[0]; c.fill(q);
      c.save(); c.clip(q); c.fillStyle = C.selendang[1]; c.fill(pita(ps.map((p, i) => ({ ...p, y: p.y + w(i / 21) * p.k * (.75 + .6 * Math.sin(t * 15 - i * .55 + ph)) })), u => w(u) * .85)); c.restore();
      garis(ps.slice(3, 15), ink * .55, '#8d3a1c');
    });
  }
  // kaki
  for (const [n, s] of [['R', 1], ['L', -1]]) {
    const h = J['h' + n], k = J['k' + n], a = J['a' + n], m = mix(k, a, .42), sh = norm(sub(a, k)), ft = norm(add(mul(J.fw0, 1), sh, o['kaki' + n] ?? .5)), toe = add(add(a, sh, 8), ft, 30);
    part((P(h).z + P(k).z + P(a).z) / 3 + 4, () => {
      seg([cap(add(a, sh, 5), toe, 10, 7.5, C.but, 2), cap(m, a, 13.5, 8.5, C.balut, 2), cap(h, k, 21, 15, C.seluar, 6), cap(k, mix(k, a, .5), 15, 16.5, C.seluar, 3)]);
      for (const u of [.58, .7, .82, .94]) { const q = mix(k, a, u), A = P(q), g = Math.atan2(P(a).y - P(k).y, P(a).x - P(k).x), r = lerp(13, 8.5, (u - .42) / .58) * A.k; garis([{ x: A.x - Math.sin(g + .35) * r, y: A.y + Math.cos(g + .35) * r }, { x: A.x + Math.sin(g + .35) * r, y: A.y - Math.cos(g + .35) * r }], ink * .5, '#6d5570'); }
      const A = P(k), B = P(h); garis([mix2(A, B, .12, 9 * A.k), mix2(A, B, .3, 3 * A.k)], ink * .7); garis([mix2(A, B, .1, -8 * A.k), mix2(A, B, .24, -2 * A.k)], ink * .7);
    });
  }
  function mix2(a, b, u, off) { const d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: lerp(a.x, b.x, u) - (b.y - a.y) / d * off, y: lerp(a.y, b.y, u) + (b.x - a.x) / d * off }; }
  // badan: kotak dada/pinggang diunjur, kemudian dilembutkan
  const B = (u, s, f) => add(add(add(J.pel, J.up, u), u > 40 ? J.sd : J.sd0, s), u > 40 ? J.fw : J.fw0, f), zb = P(add(J.pel, J.up, 45)).z;
  part(P(J.pel).z + 3, () => shape(lembutP(hull([[-14, 20, 8], [-14, -20, 8], [-14, 18, -14], [-14, -18, -14], [20, 21, 13], [20, -21, 13], [20, 19, -14], [20, -19, -14]].map(a => P(B(...a))))), C.seluar, 12 * S, 3 * S));
  part(zb, () => {
    const q = lembutP(hull([[4, 23, 15], [4, -23, 15], [4, 21, -15], [4, -21, -15], [45, 27, 20], [45, -27, 20], [88, 35, 15], [88, -35, 15], [90, 31, -17], [90, -31, -17], [102, 15, 2], [102, -15, 2]].map(a => P(B(...a)))));
    shape(q, C.vest, 16 * S, 3 * S);
    c.save(); c.clip(q);
    const view = norm(sub(K.pos, J.dada)), f = dot(J.fw, view), G = (us, side) => us.map(([u, s, d]) => P(B(u, s, d * side)));
    if (f > -.1) { // jahitan kuilt pepenjuru dan kelepet bersilang
      for (let i = -3; i < 5; i++) { garis(G([[i * 17 + 4, -30, 17], [i * 17 + 40, 32, 17]], 1), ink * .5, '#162450'); garis(G([[i * 17 + 40, -32, 17], [i * 17 + 4, 30, 17]], 1), ink * .5, '#162450'); }
      garis(G([[100, 14, 16], [62, -2, 21], [6, -16, 16]], 1), 7 * S, '#e7b45a'); garis(G([[100, 14, 16], [62, -2, 21], [6, -16, 16]], 1), ink * .6);
    } else for (let i = 0; i < 5; i++) garis(G([[12 + i * 19, -33, 17], [12 + i * 19, 33, 17]], -1), ink * .55, '#162450');
    c.restore();
    shape(polyP(hull([[5, 21, 12], [5, -21, 12], [5, 19, -13], [5, -19, -13], [14, 23, 16], [14, -23, 16], [14, 21, -16], [14, -21, -16]].map(a => P(B(...a))))), C.ikat, 5 * S, 1 * S);
  });
  // gulungan selendang di leher
  part(P(J.leher).z - 9, () => { const q = [[-4, 25, 4], [-4, -25, 4], [-2, 12, 23], [-2, -12, 23], [-2, 12, -19], [-2, -12, -19], [17, 21, 4], [17, -21, 4], [15, 9, 21], [15, -9, 21], [19, 0, -19]].map(([u, s, f]) => P(add(add(add(J.leher, J.up, u), J.sd, s), J.fw, f)));
    shape(lembutP(hull(q)), C.selendang, 9 * S, 3 * S); garis([q[1], q[3], q[2], q[0]].map(p => ({ x: p.x, y: p.y - 7 * S })), ink * .6, '#8d3a1c'); });
  // lengan
  for (const [n, s] of [['R', 1], ['L', -1]]) {
    const sh = J['s' + n], e = J['e' + n], w = J['w' + n], d = norm(sub(w, e));
    part((P(sh).z + P(e).z * 1.5 + P(w).z) / 3.5 - 7, () => {
      seg([cap(e, mix(e, w, .25), 11, 11, C.kulit, 1), cap(mix(e, w, .2), w, 11.5, 8, C.balut, 2), cap(sh, mix(sh, e, .92), 16, 12.5, C.baju, 3)]);
      for (const u of [.35, .52, .7, .87]) { const A = P(mix(e, w, u)), E = P(e), Z = P(w), g = Math.atan2(Z.y - E.y, Z.x - E.x), r = lerp(11.5, 8, u) * A.k; garis([{ x: A.x - Math.sin(g - .4) * r, y: A.y + Math.cos(g - .4) * r }, { x: A.x + Math.sin(g - .4) * r, y: A.y - Math.cos(g - .4) * r }], ink * .5, '#6d5570'); }
    });
    part(P(w).z - 14, () => tangan(w, d, n === 'R' ? o.buka : 0, s));
  }
  function tangan(w, d, buka, s) {
    const nrm = o.telapak ?? [0, 1, 0], up = norm(sub(nrm, mul(d, dot(nrm, d)))), sd = cross(d, up), pc = add(w, d, 12);
    const jari = [-1.5, -.5, .5, 1.5].map(i => { const a = add(add(pc, d, 7), sd, i * 5.4), sp = add(add(mul(d, 1), sd, i * .2 * buka), up, lerp(.9, .25, buka)), b = add(a, norm(sp), lerp(7, 12, buka)), e = add(b, norm(add(mul(d, lerp(-.6, .55, buka)), up, .9)), lerp(6, 10, buka)); return [a, b, e]; });
    const ib0 = add(pc, sd, -s * 9), ib1 = add(ib0, norm(add(add(mul(sd, -s), d, .5), up, .5)), 11), ib2 = add(ib1, norm(add(d, up, 1)), 8);
    seg([cap(add(w, d, 2), pc, 8, 10.5, C.kulit)]);
    for (const [a, b, e] of jari.sort((p, q) => P(q[2]).z - P(p[2]).z)) seg([cap(a, b, 3.9, 3.6, C.kulit), cap(b, e, 3.6, 2.8, C.kulit)]);
    seg([cap(ib0, ib1, 4.6, 4, C.kulit), cap(ib1, ib2, 4, 3, C.kulit)]);
  }
  // kepala
  const R = 29, hd = (f, u, s) => add(add(add(J.kep, J.hf, f * R), J.hu, u * R), J.hs, s * R), ck = P(J.kep), rr = R * ck.k, vw = norm(sub(K.pos, J.kep)), rnd = rng(77);
  // helai: [akar(f,u,s), arah, panjang, lebar]
  const helai = [];
  for (let i = 0; i < 20; i++) { const a = -2.7 + i * .285, r = rnd(); helai.push([[-.35 - .4 * Math.abs(Math.cos(a)) * .7, .25 + .55 * Math.cos(a * .5), Math.sin(a) * .74], [-.95, .5 * Math.cos(a * .6) + .15, Math.sin(a) * .5], .95 + r * .7, .36, 0]); }
  // jambul tegak di atas ikat kepala, dua baris
  for (let i = 0; i < 9; i++) { const u = -.8 + i * .2; helai.push([[-.12, .74 - .2 * u * u, u * .8], [-.6, 1.05, u * .9], .95 + rnd() * .45, .3, 1]); }
  for (let i = 0; i < 8; i++) { const u = -.84 + i * .24; helai.push([[.74 - .42 * u * u, .6 - .06 * u * u, u * .84], [-.1, 1.15, u * .7 + .12], .72 + rnd() * .42, .27, 1]); }
  // jambang dan dua helai jatuh di dahi
  const poni = [[[.74, .6, .2], [.42, -.9, .25], .62, .13, 2], [[.72, .62, -.12], [.5, -.9, -.3], .78, .14, 2], [[.02, .5, .9], [.25, -1, .05], .85, .16, 2], [[.02, .5, -.9], [.25, -1, -.05], .85, .16, 2]];
  const sil = ([b, d, l, w, k], i) => {
    const fl = .1 * Math.sin(t * 19 + i * 1.9), a = hd(...b), e = P(add(a, norm(add(add(add(mul(J.hf, d[0]), J.hu, d[1] + fl), J.hs, d[2]), back, k === 2 ? .28 : .5)), l * R)), A = P(a);
    const g = Math.atan2(e.y - A.y, e.x - A.x), q = new Path2D(), W0 = w * rr, nx = -Math.sin(g) * W0, ny = Math.cos(g) * W0, D = Math.hypot(e.x - A.x, e.y - A.y), cv = .18 * D * (i % 2 ? 1 : -1), px = -Math.sin(g) * cv, py = Math.cos(g) * cv;
    q.moveTo(A.x + nx, A.y + ny); q.quadraticCurveTo((A.x + e.x) / 2 + nx * .9 + px, (A.y + e.y) / 2 + ny * .9 + py, e.x, e.y); q.quadraticCurveTo((A.x + e.x) / 2 - nx * .9 + px, (A.y + e.y) / 2 - ny * .9 + py, A.x - nx, A.y - ny); return q;
  };
  const gerombol = (qs, sz = .22) => { c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = ink * 2; qs.forEach(q => c.stroke(q)); qs.forEach((q, i) => { shape(q, C.rambut, sz * rr * .6, 0, i % 2 ? ink * .28 : 0); }); };
  const belakang = dot(J.hf, vw) > -.25;
  const ekorIkat = () => { for (const [ph, sp] of [[0, 24], [2, 2]]) { const ps = kain(hd(-.95, .22, 0), 12, 92, 1, ph, 13, sp), q = pita(ps, u => 3.6 + 2.4 * u); c.strokeStyle = INK; c.lineWidth = ink * 2; c.stroke(q); c.fillStyle = C.ikat[ph ? 1 : 0]; c.fill(q); } };
  const muka = () => {
    const tl = [[.2, .1, .93], [.2, .1, -.93], [.5, -.42, .68], [.5, -.42, -.68], [.62, -.92, .2], [.62, -.92, -.2], [.95, .25, .25], [.95, .25, -.25], [.93, -.25, .2], [.93, -.25, -.2], [-.5, .4, .7], [-.5, .4, -.7], [.1, .95, .3], [.1, .95, -.3], [-.3, -.4, .5], [-.3, -.4, -.5]].map(a => P(hd(...a)));
    const q = lembutP(hull(tl)); shape(q, C.kulit, .34 * rr, .06 * rr);
    for (const s of [1, -1]) if (dot(J.hs, vw) * s > .12) { const e = P(hd(-.12, -.1, s * .93)), r = rr; const ep = new Path2D(); ep.ellipse(e.x, e.y, r * .15, r * .24, .15 * s, 0, 7); shape(ep, C.kulit, .1 * r, 0, ink * .8); }
    c.save(); c.clip(q);
    // satah muka: transform afin daripada paksi kepala
    const pl = (f, u, s, fn, kx = 1) => { const o0 = P(hd(f, u, s)), ax = P(hd(f - kx * .12 * Math.sign(s || 1), u, s + .3)), ay = P(hd(f, u - .3, s)); c.save(); c.transform((ax.x - o0.x) / .3, (ax.y - o0.y) / .3, (ay.x - o0.x) / .3, (ay.y - o0.y) / .3, o0.x, o0.y); fn(); c.restore(); };
    const st = (w, d, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(new Path2D(d)); }, fl = (d, col) => { c.fillStyle = col; c.fill(new Path2D(d)); };
    const nF = dot(J.hf, vw), nS = dot(J.hs, vw);
    for (const s of [1, -1]) if (nF * .8 + nS * s * .6 > .1) pl(.84, -.1, s * .4, () => {
      c.scale(s, 1); const e = o.mata; // mata tajam, iris ambar
      fl(`M-.23 ${-.02}Q-.05 ${-.25 * e} .25 ${-.17 * e}Q.27 .05 .14 .12Q-.05 .17 -.23 -.02Z`, '#fffaf2');
      c.save(); c.clip(new Path2D(`M-.23 -.02Q-.05 ${-.25 * e} .25 ${-.17 * e}Q.27 .05 .14 .12Q-.05 .17 -.23 -.02Z`));
      const ix = -.01 - .03 * s; c.fillStyle = '#7a3212'; c.beginPath(); c.ellipse(ix, -.03, .115, .17, 0, 0, 7); c.fill(); c.fillStyle = '#ffab2e'; c.beginPath(); c.ellipse(ix, .03, .085, .1, 0, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(ix, -.04, .045, .08, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(60,30,70,.35)'; c.fillRect(-.3, -.26, .6, .12); c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - .04, -.09, .035, 0, 7); c.fill(); c.restore();
      fl(`M-.26 .01Q-.06 ${-.3 * e} .31 ${-.22 * e}L.27 ${-.12 * e}Q-.04 ${-.2 * e} -.26 .01Z`, INK); st(.022, 'M-.1 .15Q.05 .18 .15 .12');
      fl('M-.27 -.16Q-.02 -.36 .34 -.47L.31 -.37Q.02 -.27 -.25 -.08Z', '#3b6b7c'); st(.018, 'M-.2 -.13L-.24 -.2', '#9a5a58');
    });
    pl(.98, -.42, 0, () => { st(.03, 'M.02 -.1L.07 .05L-.01 .07', '#8d4c50'); });
    pl(.8, -.68, 0, () => { const m = o.mulut; if (m < .1) st(.045, 'M-.17 .02Q0 -.03 .18 -.04'); else { const d = `M-.2 ${-.05}Q0 -.1 .2 -.06Q.18 ${.28 * m} 0 ${.3 * m}Q-.17 ${.28 * m} -.2 -.05Z`; fl(d, '#651c34'); c.save(); c.clip(new Path2D(d)); c.fillStyle = '#fffaf2'; c.fillRect(-.3, -.12, .6, .1); c.fillStyle = '#e0686c'; c.beginPath(); c.ellipse(0, .3 * m, .12, .1, 0, 0, 7); c.fill(); c.restore(); st(.035, d); } });
    c.restore();
    // ikat kepala kain
    const lit = []; for (let i = 0; i <= 24; i++) { const a = -1.95 + i * 3.9 / 24, p = hd(Math.cos(a) * .98, .45 - .05 * Math.cos(a), Math.sin(a) * .97), n = add(mul(J.hf, Math.cos(a)), J.hs, Math.sin(a)); if (dot(n, vw) > -.05) lit.push(P(p)); }
    if (lit.length > 2) { garis(lit, .31 * rr + ink * 2); garis(lit, .31 * rr, C.ikat[1]); garis(lit.map(p => ({ x: p.x, y: p.y - .05 * rr })), .2 * rr, C.ikat[0]); garis(lit.map(p => ({ x: p.x, y: p.y + .06 * rr })), ink * .45, '#5e1a2e'); }
  };
  part(ck.z - 16, () => {
    const pk = h => h.map((x, i) => sil(x, i));
    if (belakang) { ekorIkat(); gerombol(pk(helai.slice(0, 20))); gerombol(pk(helai.slice(20, 29))); muka(); gerombol(pk(helai.slice(29))); gerombol(pk(poni.filter(([b]) => dot(norm(add(add(mul(J.hf, b[0]), J.hu, b[1]), J.hs, b[2] * 1.4)), vw) > .25)), .3); }
    else { muka(); gerombol(pk(helai.slice(29))); gerombol(pk(helai.slice(20, 29))); gerombol(pk(helai.slice(0, 20))); ekorIkat(); }
  });
  parts.sort((a, b) => b[0] - a[0]).forEach(p => p[1]());
}
