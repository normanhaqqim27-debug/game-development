// Bayu sebagai model 3D: kapsul tirus, rambut pancang, kain dinamik. Unit: tinggi ~330.
import * as THREE from 'three';
import { toon, dakwat } from './bahan.js';
import { add, sub, mul, norm, cross, dot, lerp, rng } from '../animasi-bayu/alat.js';
const V = a => new THREE.Vector3(...a);
const K = { vest: ['#3460ab', '#1c2f68'], baju: ['#4b456b', '#272143'], seluar: ['#465078', '#262b4f'], kulit: ['#fbcda3', '#cb8570'], rambut: ['#6fe0cc', '#1f8a93'], selendang: ['#ffb431', '#cf6721'], ikat: ['#d44e36', '#85293a'], balut: ['#f3e6cc', '#ab92a0'], but: ['#34355a', '#1b1834'], emas: ['#efc066', '#b06f35'] };
const M = Object.fromEntries(Object.entries(K).map(([k, v]) => [k, toon(...v, { kabusMula: 1e5, kabusAkhir: 2e5, kuilt: k === 'vest' })])), INK = dakwat(2.5), INKh = dakwat(1.5);

// larik putaran: profil [[y, r], ...]
const larik = (p, seg = 24) => { const c = new THREE.SplineCurve(p.map(([y, r]) => new THREE.Vector2(r, y))), g = new THREE.LatheGeometry(c.getPoints(p.length * 5).map(v => new THREE.Vector2(Math.max(v.x, .01), v.y)), seg); g.computeVertexNormals(); return g; };
const tirus = (L, a, b, mid = (a + b) / 2, t = .45) => larik([[-a * .98, .01], [-a * .7, a * .7], [0, a], [L * t, mid], [L, b], [L + b * .7, b * .7], [L + b * .98, .01]]);

export function buatBayu() {
  const root = new THREE.Group(), J = {};
  const jasad = (g, m, ink = INK, induk = root) => { const o = new THREE.Group(), a = new THREE.Mesh(g, m); o.add(a); if (ink) o.add(new THREE.Mesh(g, ink)); o.traverse(x => x.frustumCulled = false); induk.add(o); return o; };
  for (const n of ['R', 'L']) {
    J['paha' + n] = jasad(tirus(84, 21, 16, 23, .35), M.seluar); J['betis' + n] = jasad(larik([[-15, .01], [-11, 11], [0, 16], [20, 18.5], [36, 17.5], [42, 12], [43, .01]]), M.seluar);
    J['balut' + n] = jasad(tirus(84, 9, 8.6, 13.8, .5), M.balut); for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry([13, 12.1, 11, 9.9][i], .75, 6, 24), INKcincin()); r.rotation.x = Math.PI / 2 + .18; r.position.y = 48 + i * 9; J['balut' + n].add(r); }
    J['kasut' + n] = jasad((() => { const g = new THREE.SphereGeometry(1, 24, 16); g.scale(21, 9.5, 10.5); g.translate(12, 0, 0); return g; })(), M.but);
    J['atas' + n] = jasad(tirus(56, 16.5, 12.5, 15.5, .4), M.baju); J['bawah' + n] = jasad(tirus(54, 11.5, 7.6, 11.4, .35), M.balut);
    for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry([11.3, 10.7, 9.8, 8.8][i], .7, 6, 24), INKcincin()); r.rotation.x = Math.PI / 2 - .2; r.position.y = 16 + i * 9.5; J['bawah' + n].add(r); }
    J['tangan' + n] = tangan(n === 'R' ? 1 : -1, n === 'R' ? 1 : 0);
  }
  // badan: +x hadapan, +y atas, +z kanan
  const elips = (g, sx, sz) => { g.scale(sx, 1, sz); g.computeVertexNormals(); return g; };
  J.pinggul = jasad(elips(larik([[-20, .01], [-17, 12], [-4, 23], [10, 22], [18, 18], [20, .01]]), .78, 1), M.seluar);
  J.dada = jasad(elips(larik([[2, .01], [3, 19], [10, 21.5], [34, 24.5], [62, 32], [82, 33], [94, 24], [103, 12], [105, .01]], 32), .62, 1), M.vest);
  const tampal = (g, m, ink = INKh) => jasad(g, m, ink, J.dada);
  const jalur = (ps, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps.map(V)), 24, r, 8);
  tampal(jalur([[12.5, 97, 10], [19.5, 80, 6], [20, 62, 0], [16, 38, -8], [12, 12, -13]], 2.3), M.emas);
  tampal(elips(larik([[1, .01], [1.5, 22], [4, 24], [12, 24], [14.5, 22.5], [15, .01]], 32), .68, 1), M.ikat);
  for (const s of [-1, 1]) { const b = tampal(new THREE.SphereGeometry(1, 20, 14), M.vest); b.scale.set(14, 9, 13); b.position.set(0, 89, s * 27); b.rotation.x = s * .5; } // pelindung bahu kuilt
  // selendang leher
  J.leher = new THREE.Group(); root.add(J.leher);
  for (const [y, r, t, a] of [[2, 19, 8.5, .12], [11, 16, 7.5, -.1]]) { const o = jasad(new THREE.TorusGeometry(r, t, 14, 32), M.selendang, INK, J.leher); o.rotation.set(Math.PI / 2 + a, 0, 0); o.position.y = y; }
  // kepala
  const kp = J.kepala = new THREE.Group(); root.add(kp);
  const hg = new THREE.SphereGeometry(28.5, 48, 40), p = hg.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const u = Math.max(0, -y / 28.5); z *= 1 - .48 * u * u - .1 * u; x = x > 0 ? x * (1 - .2 * u * u) + 2.5 * u : x * (1 - .25 * u); y *= 1 + .1 * u; if (x > 20 && y < 8) x = lerp(x, 20 + (x - 20) * .6, .8); p.setXYZ(i, x, y, z); }
  hg.computeVertexNormals();
  const cv = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 }), ft = new THREE.CanvasTexture(cv); ft.anisotropy = 8; ft.generateMipmaps = true; ft.minFilter = THREE.LinearMipmapLinearFilter;
  kp.add(...jasad(hg, toon(...K.kulit, { map: ft, kabusMula: 1e5, kabusAkhir: 2e5, rim: .9 })).children);
  const hid = jasad(new THREE.ConeGeometry(2.1, 6, 10), M.kulit, null, kp); hid.position.set(22.3, -7.5, 0); hid.rotation.z = -1.15; hid.scale.z = .8;
  for (const s of [-1, 1]) { const e = jasad(new THREE.SphereGeometry(1, 16, 12), M.kulit, INKh, kp); e.scale.set(4, 7, 3); e.position.set(-3, -4, s * 27); e.rotation.y = s * -.3; }
  const ik = jasad(elips(larik([[6, .01], [6, 28.6], [8, 30.2], [13, 29.9], [15, 28], [15, .01]], 40), 1, 1), M.ikat, INKh, kp); ik.rotation.z = -.1;
  const sm = new THREE.SphereGeometry(28.8, 32, 16, 0, 6.3, 0, 1.25); const cap = jasad(sm, M.rambut, null, kp); cap.rotation.z = .1;
  const bl = new THREE.SphereGeometry(28.9, 24, 20, -Math.PI / 2 + .3, Math.PI - .6, .9, 1.25); const blk = jasad(bl, M.rambut, null, kp); blk.scale.set(1.02, 1, 1.02);
  // pancang rambut melengkung
  const R = rng(12), helai = (a, d, L, w, bend = .25) => { const n = 9, g = new THREE.ConeGeometry(w, L, 9, n); g.translate(0, L / 2, 0); const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getY(i) / L; q.setX(i, q.getX(i) * 1.25 - bend * L * u * u); q.setZ(i, q.getZ(i) * .8); } g.computeVertexNormals();
    const o = jasad(g, M.rambut, INKh, kp), y = V(norm(d)), x = V(a).cross(y).cross(y).normalize().negate(); o.position.set(...a); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))); o.userData = { q: o.quaternion.clone(), p: R() * 6.3 }; return o; };
  const hs = J.helai = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * (2.5 - r * .12), el = .62 + r * .42, c = Math.cos(el), s = Math.sin(el), rr = 23, pos = r < 3 ? [Math.cos(a) * c * rr, 8 + s * 18, Math.sin(a) * c * rr] : [-8, 20, Math.sin(a) * 20]; hs.push(helai(pos, [-.55 - r * .28 + Math.cos(a) * .25, 1.05 - r * .12, Math.sin(a) * .75], 25 + R() * 13 + r * 2, 8, .22)); }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const a = (i / 5 - .5) * 2.5, y = 10 - r * 11; hs.push(helai([-Math.cos(a) * 21, y, Math.sin(a) * 22], [-1, .28 - r * .35, Math.sin(a) * .55], 29 + R() * 12 - r * 3, 8.5, .15)); }
  for (const [z, l, dz] of [[6, 21, .22], [-3, 25, -.3], [-9, 18, -.45]]) hs.push(helai([25.5, 17, z], [.28, -1, dz], l, 4, -.18)); // jambul dahi
  for (const s of [-1, 1]) hs.push(helai([7, 7, s * 27], [.12, -1, s * .02], 25, 4.6, -.08));

  function wajah(mulut, mata) { // mata dilukis pada tekstur muka
    const c = cv.getContext('2d'); c.clearRect(0, 0, 1024, 1024); const S = 1024 / 62, st = (w, d, col = '#1a1128') => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); }, fl = (d, col) => { c.fillStyle = col; c.fill(new Path2D(d)); };
    const di = (z, y, k, f) => { c.save(); c.translate(512 + z * S, 512 - y * S); c.scale(k * S, k * S); f(); c.restore(); };
    for (const s of [1, -1]) di(s * 10.6, -3.4, 27, () => { c.scale(s, 1); const e = mata, lid = `M-.23 -.02Q-.05 ${-.25 * e} .25 ${-.17 * e}Q.27 .05 .14 .12Q-.05 .17 -.23 -.02Z`;
      fl(lid, '#fffaf2'); c.save(); c.clip(new Path2D(lid)); const ix = -.01; for (const [x, y, a, b, col] of [[ix, -.03, .12, .18, '#7a3212'], [ix, .02, .09, .11, '#ffab2e'], [ix, -.04, .045, .08, '#1a1128']]) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); } c.fillStyle = 'rgba(60,30,70,.32)'; c.fillRect(-.3, -.27, .6, .11); c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - .045 * s, -.1, .036, 0, 7); c.fill(); c.restore();
      fl(`M-.27 .02Q-.06 ${-.31 * e} .33 ${-.23 * e}L.28 ${-.12 * e}Q-.04 ${-.19 * e} -.27 .02Z`, '#1a1128'); st(.022, 'M-.1 .155Q.05 .185 .15 .12'); fl('M-.3 -.17Q-.02 -.36 .34 -.45L.31 -.35Q.02 -.26 -.27 -.08Z', '#33606f'); });
    di(0, -19, 27, () => { const m = mulut; if (m < .1) st(.032, 'M-.14 .02Q0 -.03 .15 -.035'); else { const d = `M-.2 -.07Q0 -.12 .2 -.08Q.18 ${.2 * m} 0 ${.22 * m}Q-.17 ${.2 * m} -.2 -.07Z`; fl(d, '#651c34'); c.save(); c.clip(new Path2D(d)); c.fillStyle = '#fffaf2'; c.fillRect(-.3, -.14, .6, .1); c.fillStyle = '#e0686c'; c.beginPath(); c.ellipse(0, .22 * m, .11, .09, 0, 0, 7); c.fill(); c.restore(); st(.028, d); } });
    ft.needsUpdate = true;
  }
  let kini = '';

  function INKcincin() { return new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(.42, .33, .43) }); }
  function tangan(s, buka) { // +y = arah lengan, +x = arah tapak, z = lebar
    const g = new THREE.Group(); root.add(g); const t = jasad(new THREE.SphereGeometry(1, 20, 14), M.kulit, INKh, g); t.scale.set(6, 11, 10.5); t.position.y = 10;
    const ruas = (a, b, r) => { const d = sub(b, a), L = Math.hypot(...d), o = jasad(tirus(L, r, r * .88), M.kulit, INKh, g); o.position.set(...a); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V(norm(d))); };
    for (let i = 0; i < 4; i++) { const z = (i - 1.5) * 5, sp = (i - 1.5) * .22 * buka, a = [0, 18, z], d1 = norm([lerp(1, .32, buka), lerp(.35, 1, buka), sp]), b = add(a, d1, lerp(8, 11, buka)), d2 = norm([lerp(.5, .75, buka), lerp(-1, .8, buka), sp]), e = add(b, d2, lerp(7.5, 9, buka)); ruas(a, b, 3.5); ruas(b, e, 3.1); }
    const a = [2, 7, -s * 8], b = add(a, norm([.7, .55, -s * (buka ? .9 : .1)]), 10); ruas(a, b, 4); ruas(b, add(b, norm([buka ? .8 : .4, buka ? .9 : .5, buka ? -s * .2 : s * .9]), 8), 3.4);
    return g;
  }
  // kain: pita dua muka yang dikemas kini setiap bingkai
  const kain = (n, mat) => { const g = new THREE.BufferGeometry(), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 4 * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 4 * 3), 3));
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; idx.push(a, a + 4, b, b, a + 4, b + 4); } const e = (n - 1) * 4; idx.push(e, e + 2, e + 1, e, e + 3, e + 2); g.setIndex(idx); const o = jasad(g, mat); return { g, n, o }; };
  const KN = [[kain(26, M.selendang), 250, 0, 40, 26, 11], [kain(26, M.selendang), 200, 1.7, -14, 24, 10], [kain(14, M.ikat), 98, .6, 20, 12, 4], [kain(14, M.ikat), 84, 2.5, -2, 12, 3.6]];
  const alir = ([k, L, ph, sp, amp, w], akar, angin, t) => { const { g, n } = k, P = g.attributes.position, q = norm(cross(angin, [0, 1, 0])), ps = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1); ps.push(add(add(add(akar, angin, L * u), [0, 1, 0], Math.sin(t * 14 - u * 6.5 + ph) * amp * u + sp * u), q, Math.cos(t * 11 - u * 5 + ph) * amp * .8 * u)); }
    for (let i = 0; i < n; i++) { const u = i / (n - 1), T = norm(sub(ps[Math.min(n - 1, i + 1)], ps[Math.max(0, i - 1)])), tw = .5 + .55 * Math.sin(t * 9 - u * 5 + ph), W0 = norm(add(mul([0, 1, 0], Math.cos(tw)), q, Math.sin(tw))), W = norm(sub(W0, mul(T, dot(W0, T)))), N = cross(T, W), ww = w * (.55 + .75 * Math.sin(Math.min(1, u * 1.3) * 2.2)), th = 1.5;
      [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a, b], j) => P.setXYZ(i * 4 + j, ...add(add(ps[i], W, a * ww), N, b * th))); } P.needsUpdate = true; g.computeVertexNormals(); };

  const Y = new THREE.Vector3(0, 1, 0), mt = new THREE.Matrix4();
  const tulang = (o, a, b) => { o.position.set(...a); o.quaternion.setFromUnitVectors(Y, V(norm(sub(b, a)))); };
  const asas = (o, pos, x, y) => { const X = norm(sub(x, mul(y, dot(x, y)))); o.position.set(...pos); o.quaternion.setFromRotationMatrix(mt.makeBasis(V(X), V(y), V(cross(X, y)))); };
  return { root, kemas(S, { t, angin, telapak, mulut, mata }) {
    for (const n of ['R', 'L']) {
      tulang(J['paha' + n], S['h' + n], S['k' + n]); tulang(J['betis' + n], S['k' + n], S['a' + n]); tulang(J['balut' + n], S['k' + n], S['a' + n]);
      const sh = norm(sub(S['a' + n], S['k' + n])), toe = norm(add(S.fw0, sh, .55)); asas(J['kasut' + n], add(S['a' + n], sh, 5), toe, norm(cross(cross(toe, mul(sh, -1)), toe)));
      tulang(J['atas' + n], S['s' + n], S['e' + n]); tulang(J['bawah' + n], S['e' + n], S['w' + n]);
      asas(J['tangan' + n], S['w' + n], n === 'R' ? telapak : norm([.2, -.2, 1]), norm(sub(S['w' + n], S['e' + n])));
    }
    asas(J.pinggul, S.pel, S.fw0, S.up); asas(J.dada, S.pel, S.fw, S.up); asas(J.leher, S.leher, S.fw, norm(add(S.up, S.hu, .5))); asas(J.kepala, S.kep, S.hf, S.hu);
    for (const h of hs) { h.quaternion.copy(h.userData.q); h.rotateZ(.07 * Math.sin(t * 17 + h.userData.p)); }
    const bk = (f, u, z = 0) => add(add(add(S.kep, S.hf, f), S.hu, u), S.hs, z);
    alir(KN[0], add(S.leher, S.fw, -17), angin, t); alir(KN[1], add(S.leher, S.fw, -15), angin, t); alir(KN[2], bk(-29, 12), angin, t); alir(KN[3], bk(-29, 10), angin, t);
    const k = mulut.toFixed(1) + mata.toFixed(1); if (k !== kini) { kini = k; wajah(mulut, mata); }
  } };
}
