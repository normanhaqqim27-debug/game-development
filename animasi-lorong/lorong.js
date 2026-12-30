// Lorong 3D: dinding, lantai dan lapisan potongan berlukis pada kedalaman berbeza.
import * as THREE from 'three';
import { seed, R, rgba, mix, mk, daub, strokes, ink, box, poly, glow, leaf } from './lukis.js';

export const HALF = 1.6, LEN = 26, NEAR = 3, TALL = 6.5;
const FOG = '#e8906e';

export function tex(cv) {
  const t = new THREE.CanvasTexture(cv);
  t.premultiplyAlpha = true; t.anisotropy = 8;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
export const mat = (map, o = {}) => new THREE.MeshBasicMaterial({
  map, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor,
  blendDst: o.add ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor,
  ...(o.add ? {} : {}),
});

function dinding(side) {
  const P = 275, cv = mk(LEN * P, TALL * P), c = cv.getContext('2d');
  c.scale(P, P); seed(side < 0 ? 11 : 97);
  const cols = side < 0
    ? ['#4f8f8d', '#c9785a', '#d9b87c', '#6f8fb0', '#c4727c', '#7fa07a', '#d59a5c', '#5e8a99']
    : ['#d8a45e', '#5f8fa3', '#c56f63', '#8aa783', '#d9bd8a', '#8a76a8', '#c98560', '#5b9490'];
  const G = TALL; // aras tanah
  for (let i = 0; i < 8; i++) {
    const w = LEN / 8, x = i * w, col = cols[i];
    daub(c, x, 0, w, G, col, { n: 620, len: .55, wid: .11, ang: Math.PI / 2, a: .2 });
    strokes(c, x, 0, w, G, col, { n: 260, len: .4, wid: .05, ang: 0, a: .16 });
    // bata terdedah
    for (let k = 0; k < 3; k++) {
      const bx = x + R(.2, w - 1), by = R(1.4, G - 1);
      for (let r = 0; r < 6; r++) for (let q = 0; q < 5; q++) {
        if (Math.hypot(q - 2, r - 2.5) > R(1.4, 3.2)) continue;
        const X = bx + q * .19 + (r % 2) * .095, Y = by + r * .09;
        c.fillStyle = mix('#a5523d', '#5c2b3c', R(.6)); c.fillRect(X, Y, .175, .076);
      }
    }
    // tiang dan birai
    daub(c, x, 0, .24, G, mix(col, '#fff0d0', .22), { n: 70, len: .5, wid: .06, ang: Math.PI / 2 });
    ink(c, [[x + .24, 0], [x + .24, G]], 'rgba(30,16,46,.45)', .025);
    daub(c, x, 3.2, w, .2, mix(col, '#fff0d0', .35), { n: 40, wid: .05 });
    daub(c, x, 3.4, w, .1, mix(col, '#2a1a48', .5), { n: 20, wid: .04 });
    // tingkap atas berbidai
    for (const wx of [x + .55, x + 1.85]) {
      const lit = R() < .45, ww = .95, wy = 1.0, wh = 1.7;
      daub(c, wx - .08, wy - .08, ww + .16, wh + .16, mix(col, '#fff0d0', .4), { n: 20 });
      if (lit) {
        daub(c, wx, wy, ww, wh, '#ffc766', { n: 40, a: .4 });
        poly(c, [[wx, wy], [wx + .3, wy], [wx + .16, wy + wh], [wx, wy + wh]], 'rgba(190,80,60,.55)');
        poly(c, [[wx + ww, wy], [wx + ww - .3, wy], [wx + ww - .16, wy + wh], [wx + ww, wy + wh]], 'rgba(190,80,60,.55)');
        ink(c, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], '#5b2f3c', .04);
      } else {
        const sc = mix(['#2f6f6c', '#7d3f3a', '#3e5a86'][i % 3], '#201438', .15);
        for (const h of [0, ww / 2]) {
          daub(c, wx + h, wy, ww / 2 - .02, wh, sc, { n: 14 });
          for (let y = wy + .1; y < wy + wh - .06; y += .085) {
            c.fillStyle = 'rgba(20,10,36,.45)'; c.fillRect(wx + h + .06, y, ww / 2 - .14, .032);
            c.fillStyle = 'rgba(255,226,170,.2)'; c.fillRect(wx + h + .06, y - .018, ww / 2 - .14, .016);
          }
        }
      }
      box(c, wx, wy, ww, wh);
      daub(c, wx - .14, wy + wh + .06, ww + .28, .09, mix(col, '#fff0d0', .5), { n: 8 });
      c.fillStyle = 'rgba(25,12,40,.35)'; c.fillRect(wx - .1, wy + wh + .15, ww + .2, .07);
    }
    // aras bawah
    const kind = (i + (side > 0 ? 1 : 0)) % 3, dx = x + .5;
    if (kind === 0) { // pintu gulung
      daub(c, dx, 4.0, 2.2, 2.5, '#71808f', { n: 40 });
      for (let y = 4.05; y < G; y += .11) {
        c.fillStyle = 'rgba(24,14,44,.42)'; c.fillRect(dx, y, 2.2, .035);
        c.fillStyle = 'rgba(255,230,190,.16)'; c.fillRect(dx, y + .045, 2.2, .02);
      }
      strokes(c, dx, 5.4, 2.2, 1.1, '#8b4a3a', { n: 60, len: .3, a: .3, ang: 1.57 });
      box(c, dx, 4.0, 2.2, 2.5);
      daub(c, dx - .1, 3.75, 2.4, .27, '#4b5566', { n: 14 }); box(c, dx - .1, 3.75, 2.4, .27);
    } else if (kind === 1) { // pintu kayu dan peti surat
      daub(c, dx, 4.05, 1.1, 2.45, '#8a4638', { n: 60, ang: 1.57 });
      for (let q = 0; q < 2; q++) for (let r = 0; r < 3; r++) box(c, dx + .1 + q * .48, 4.2 + r * .75, .4, .6, 'rgba(30,10,30,.55)', .03);
      box(c, dx, 4.05, 1.1, 2.45); glow(c, dx + .55, 3.8, .5, '#ffcf7a', .9);
      daub(c, x + 1.95, 4.4, .95, .95, '#2d3355', { n: 20 });
      for (let q = 0; q < 6; q++) ink(c, [[x + 2.03 + q * .16, 4.4], [x + 2.03 + q * .16, 5.35]], '#c8b79a', .03);
      box(c, x + 1.95, 4.4, .95, .95);
      daub(c, x + 1.75, 5.0, .16, .28, '#c23a3a', { n: 6 });
    } else { // tingkap jeriji bercahaya dan poster
      daub(c, dx, 4.25, 1.35, 1.2, '#ffbe5e', { n: 40, a: .5 });
      poly(c, [[dx, 4.25], [dx + 1.35, 4.25], [dx + 1.35, 4.5], [dx, 4.62]], 'rgba(150,50,60,.6)');
      for (let q = 1; q < 7; q++) ink(c, [[dx + q * .19, 4.25], [dx + q * .19, 5.45]], '#3b2340', .03);
      ink(c, [[dx, 4.85], [dx + 1.35, 4.85]], '#3b2340', .035); box(c, dx, 4.25, 1.35, 1.2, '#4d2a3c', .06);
      for (let q = 0; q < 4; q++) {
        const px = x + 2.05 + (q % 2) * .42 + R(-.04, .04), py = 4.2 + (q >> 1) * .62;
        c.save(); c.translate(px, py); c.rotate(R(-.08, .08));
        daub(c, 0, 0, .36, .5, ['#efe0b8', '#e2685a', '#7fb7b0', '#f0c04e'][q], { n: 8 });
        c.fillStyle = 'rgba(40,20,50,.55)'; c.fillRect(.05, .08, .26, .09); c.fillRect(.05, .22, .2, .03); c.fillRect(.05, .29, .24, .03);
        c.restore();
      }
    }
    // paip, wayar, kotoran
    const px = x + w - .22;
    daub(c, px, 0, .1, G, '#7c6f86', { n: 20, ang: 1.57 });
    for (let y = .5; y < G; y += 1.3) { c.fillStyle = '#4d4260'; c.fillRect(px - .03, y, .16, .08); }
    ink(c, [[x, 3.62], [x + w / 2, 3.74], [x + w, 3.6]], '#2a1c3e', .025);
    for (let k = 0; k < 9; k++) {
      const sx = x + R(w), sy = [3.5, 2.95, 0][k % 3], g = c.createLinearGradient(0, sy, 0, sy + 1.2);
      g.addColorStop(0, 'rgba(35,20,55,.35)'); g.addColorStop(1, 'rgba(35,20,55,0)');
      c.fillStyle = g; c.fillRect(sx, sy, R(.05, .2), 1.2);
    }
    const g = c.createLinearGradient(0, G - 1, 0, G);
    g.addColorStop(0, 'rgba(30,45,55,0)'); g.addColorStop(1, 'rgba(24,34,50,.75)');
    c.fillStyle = g; c.fillRect(x, G - 1, w, 1);
    for (let k = 0; k < 10; k++) leaf(c, x + R(w), G, R(.15, .35), .035, -1.57 + R(-.5, .5), mix('#4d7a4c', '#23344a', R(.6)));
  }
  // cahaya senja dari hujung lorong
  const X = d => side < 0 ? d + NEAR : LEN - d - NEAR; // d = jarak ke dalam dari z=0
  let g = c.createLinearGradient(X(-1), 0, X(22), 0);
  g.addColorStop(0, '#5a4c94'); g.addColorStop(.35, '#8a68a4'); g.addColorStop(.7, '#e09a86'); g.addColorStop(1, '#ffd2a0');
  c.globalCompositeOperation = 'multiply'; c.fillStyle = g; c.fillRect(0, 0, LEN, TALL);
  c.globalCompositeOperation = 'screen';
  for (const [d, y, r, a] of side < 0 ? [[2.6, 3.3, 1.9, .55], [7, 3.2, 2.4, .5], [12, 3.6, 3, .4]] : [[3.4, 3.2, 2.2, .6], [6.2, 4.6, 2.2, .7], [11, 3.4, 3, .4]])
    glow(c, X(d), y, r, '#ff9a4a', a);
  c.globalCompositeOperation = 'source-over';
  g = c.createLinearGradient(X(4), 0, X(23), 0);
  g.addColorStop(0, rgba(FOG, 0)); g.addColorStop(.5, rgba(FOG, .3)); g.addColorStop(1, rgba('#ffc08a', .85));
  c.fillStyle = g; c.fillRect(0, 0, LEN, TALL);
  return cv;
}

function lantai() {
  const P = 260, W = HALF * 2, cv = mk(W * P, LEN * P), c = cv.getContext('2d');
  c.scale(P, P); seed(5); // y=0 ialah hujung jauh
  daub(c, 0, 0, W, LEN, '#5c5578', { n: 1500, len: .5, wid: .1, a: .2 });
  let r = 0;
  for (let y = 0; y < LEN; y += .3, r++) for (let x = -.25 + (r % 2) * .25; x < W; x += .5) {
    const col = mix(mix('#77698c', '#4d5a80', R()), '#c79a86', R(.25));
    c.save(); c.globalAlpha = .85;
    c.fillStyle = col; c.beginPath(); c.roundRect(x + .015 + R(.012), y + .015, .47 - R(.02), .27 - R(.015), .05); c.fill();
    c.globalAlpha = .4; c.strokeStyle = '#e8c4b0'; c.lineWidth = .012;
    c.beginPath(); c.moveTo(x + .06, y + .035); c.lineTo(x + .42, y + .035); c.stroke();
    c.restore();
    strokes(c, x + .05, y + .06, .3, .15, col, { n: 2, len: .16, wid: .04, a: .3 });
  }
  // longkang kiri
  daub(c, .08, 0, .3, LEN, '#2a2444', { n: 150, ang: 1.57 });
  for (let y = 0; y < LEN; y += .16) { c.fillStyle = '#6a5f80'; c.fillRect(.08, y, .3, .07); }
  let g = c.createLinearGradient(0, 0, 0, LEN);
  g.addColorStop(0, '#ffd6a6'); g.addColorStop(.35, '#e5a08e'); g.addColorStop(.68, '#8f73ae'); g.addColorStop(1, '#4a4286');
  c.globalCompositeOperation = 'multiply'; c.fillStyle = g; c.fillRect(0, 0, W, LEN);
  // lopak memantulkan langit
  const Y = d => LEN - NEAR - d;
  c.globalCompositeOperation = 'source-over';
  for (const [x, d, rx, ry] of [[2.1, 1.7, .55, .5], [.95, 3.6, .5, .8], [2.3, 6, .6, 1], [1.4, 9, .7, 1.4], [1.0, -.75, .5, .28], [2.35, -.95, .42, .25], [1.9, 13, .8, 2]]) {
    c.save(); c.beginPath();
    for (let a = 0; a <= 6.3; a += .35) { const k = R(.8, 1.12); c[a ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * k, Y(d) + Math.sin(a) * ry * k); }
    c.closePath(); c.clip();
    const q = c.createLinearGradient(0, Y(d) - ry, 0, Y(d) + ry);
    q.addColorStop(0, '#ffb989'); q.addColorStop(.5, '#d77f93'); q.addColorStop(1, '#6a5aa8');
    c.globalAlpha = .82; c.fillStyle = q; c.fillRect(0, Y(d) - 3, W, 6);
    strokes(c, x - rx, Y(d) - ry, rx * 2, ry * 2, '#ffc9a0', { n: 14, len: .4, wid: .03, a: .5 });
    c.restore();
  }
  c.globalCompositeOperation = 'screen';
  g = c.createLinearGradient(0, 0, 0, Y(-1));
  g.addColorStop(0, 'rgba(255,190,120,.8)'); g.addColorStop(.5, 'rgba(255,140,90,.3)'); g.addColorStop(1, 'rgba(255,120,80,.0)');
  c.fillStyle = g; poly(c, [[W * .3, 0], [W * .7, 0], [W * .86, Y(-1)], [W * .14, Y(-1)]], g);
  glow(c, 2.5, Y(5.2), 1.6, '#ff8a40', .7); glow(c, .7, Y(2.6), 1.3, '#ff9a50', .4);
  return cv;
}

// Potongan rata: asalan di tengah-bawah, y negatif ialah ke atas, unit meter.
function potong(scene, { w, h, x = 0, y = 0, z, p = 240, fog = 0, blur = 0, add = false, atas = false }, draw) {
  const pad = blur * 3, cv = mk((w + pad * 2) * p, (h + pad * 2) * p), c = cv.getContext('2d');
  c.scale(p, p); c.translate(w / 2 + pad, h + pad);
  if (blur) c.filter = `blur(${blur * p}px)`;
  if (blur) {
    const t = mk(cv.width, cv.height), q = t.getContext('2d');
    q.scale(p, p); q.translate(w / 2 + pad, h + pad); draw(q);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(t, 0, 0); c.filter = 'none';
  } else draw(c);
  if (fog) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = rgba(FOG, fog); c.fillRect(0, 0, cv.width, cv.height); }
  const geo = new THREE.PlaneGeometry(w + pad * 2, h + pad * 2);
  geo.translate(0, atas ? -(h / 2) : h / 2, 0); // pangsi di atas untuk benda bergantung
  const m = new THREE.Mesh(geo, mat(tex(cv), { add }));
  m.position.set(x, y, z); scene.add(m);
  return m;
}

const tanglung = (c, col = '#e8503a') => {
  ink(c, [[0, -.95], [0, -.7]], '#2a1c3e', .02);
  const g = c.createLinearGradient(-.26, 0, .26, 0);
  g.addColorStop(0, mix(col, '#5a1840', .35)); g.addColorStop(.55, mix(col, '#ffe08a', .75)); g.addColorStop(1, col);
  c.fillStyle = g; c.beginPath(); c.ellipse(0, -.45, .27, .23, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(130,30,40,.45)'; c.lineWidth = .012;
  for (const k of [.09, .18]) { c.beginPath(); c.ellipse(0, -.45, k, .23, 0, 0, 7); c.stroke(); }
  c.fillStyle = '#e9b44c'; c.fillRect(-.1, -.71, .2, .05); c.fillRect(-.1, -.24, .2, .05);
  for (let i = -2; i < 3; i++) ink(c, [[i * .03, -.2], [i * .035, -.03]], '#e9b44c', .014);
};
const pasu = (c, x, k, col, n = 9) => {
  for (let i = 0; i < n; i++) leaf(c, x, -.36 * k, R(.4, .7) * k, .09 * k, -1.57 + (i / (n - 1) - .5) * 2.5 + R(-.1, .1), mix(['#3f8a63', '#5fa862', '#2f6d68'][i % 3], '#ffd890', R(.25)));
  c.save(); c.beginPath(); c.moveTo(x - .2 * k, -.38 * k); c.lineTo(x + .2 * k, -.38 * k); c.lineTo(x + .14 * k, 0); c.lineTo(x - .14 * k, 0); c.closePath(); c.clip();
  daub(c, x - .2 * k, -.38 * k, .4 * k, .38 * k, col, { n: 14, len: .2, wid: .05 }); c.restore();
  c.fillStyle = mix(col, '#ffe0b0', .35); c.fillRect(x - .23 * k, -.42 * k, .46 * k, .08 * k);
};

export function bina(scene) {
  const L = {};
  const solid = (cv, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(cv) }));
  for (const s of [-1, 1]) {
    const m = solid(dinding(s), LEN, TALL);
    m.rotation.y = -s * Math.PI / 2; m.position.set(s * HALF, TALL / 2, NEAR - LEN / 2); scene.add(m);
  }
  const f = solid(lantai(), HALF * 2, LEN);
  f.rotation.x = -Math.PI / 2; f.position.set(0, 0, NEAR - LEN / 2); scene.add(f);

  // --- latar jauh
  seed(21);
  potong(scene, { w: 34, h: 26, y: -2, z: -32, p: 46 }, c => {
    const g = c.createLinearGradient(0, -26, 0, 0);
    g.addColorStop(0, '#2b2560'); g.addColorStop(.3, '#5a3f86'); g.addColorStop(.55, '#c2638a'); g.addColorStop(.75, '#ff9a6c'); g.addColorStop(.9, '#ffd694');
    c.fillStyle = g; c.fillRect(-17, -26, 34, 26);
    for (let i = 0; i < 900; i++) { const y = -R(3, 25), t = 1 - (-y) / 26; strokes(c, R(-17, 15), y, .1, .1, t < .4 ? '#6d4c96' : t < .65 ? '#d8759a' : '#ffb27c', { n: 1, len: 2.6, wid: .35, a: .16 }); }
    for (const [x, y, k] of [[-3.5, -13, 1], [3.6, -16, 1.2], [.5, -9.5, .8], [-4, -19, .9]]) for (let i = 0; i < 16; i++) {
      c.fillStyle = rgba(mix('#ff9f8a', '#ffe2b0', R()), .3); c.beginPath(); c.ellipse(x + R(-2, 2) * k, y + R(-.35, .35) * k, R(.5, 1.3) * k, R(.12, .34) * k, 0, 0, 7); c.fill();
    }
    c.fillStyle = '#fff2cc'; for (let i = 0; i < 40; i++) { c.globalAlpha = R(.3, .9); c.beginPath(); c.arc(R(-9, 9), -R(17, 25.5), R(.03, .07), 0, 7); c.fill(); }
    c.globalAlpha = 1; glow(c, 2.4, -19.4, 2.6, '#ffe9bd', .55); c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(2.4, -19.4, .72, 0, 7); c.fill();
  });
  potong(scene, { w: 18, h: 11, z: -27, p: 70 }, c => {
    for (let i = 0; i < 13; i++) {
      const x = -9 + i * 1.4, h = R(4, 7.6), w = R(1.1, 1.8), col = mix('#b0607f', '#ffa97c', R(.5));
      daub(c, x, -h, w, h, col, { n: 30, ang: 1.57 });
      for (let k = 0; k < 22; k++) if (R() < .6) { c.fillStyle = 'rgba(255,232,160,.8)'; c.fillRect(x + .15 + (k % 4) * .28, -h + .3 + (k >> 2) * .5, .13, .22); }
    }
    const g = c.createLinearGradient(0, -5, 0, 0); g.addColorStop(0, 'rgba(255,206,140,0)'); g.addColorStop(1, 'rgba(255,220,160,.95)');
    c.fillStyle = g; c.fillRect(-9, -5, 18, 5);
  });
  // gerbang lama
  seed(33);
  potong(scene, { w: 3.4, h: 6.6, z: -14, p: 170, fog: .34 }, c => {
    c.save(); c.beginPath(); c.rect(-1.7, -5.7, 3.4, 5.7);
    c.moveTo(-1.05, 0); c.lineTo(-1.05, -3); c.arc(0, -3, 1.05, Math.PI, 0); c.lineTo(1.05, 0); c.closePath(); c.clip('evenodd');
    daub(c, -1.7, -5.7, 3.4, 5.7, '#a4637c', { n: 260, ang: 1.57 }); c.restore();
    c.strokeStyle = '#f0bd90'; c.lineWidth = .12; c.beginPath(); c.arc(0, -3, 1.12, Math.PI, 0); c.stroke();
    daub(c, -1.7, -5.9, 3.4, .26, '#e0a588', { n: 20 }); poly(c, [[-.8, -5.9], [0, -6.5], [.8, -5.9]], '#c4808a');
    for (let i = 0; i < 26; i++) leaf(c, R(-1.6, 1.6), -5.7 + R(.3), R(.3, .7), .09, 1.57 + R(-.6, .6), mix('#4f8a68', '#ffb27c', R(.3)));
  });
  const haze = (z, k, y = 1.6) => potong(scene, { w: 9, h: 9, y: y - 4.5, z, p: 40, add: true }, c => glow(c, 0, -4.5, 4.5, '#ff9d5c', k));
  L.haze = [haze(-20, .8, 3), haze(-11, .3), haze(-5.2, .16)];

  // wayar melintang
  for (const [z, y, n] of [[-12, 4.9, 3], [-8.6, 4.7, 3], [-3.1, 4.1, 2]]) potong(scene, { w: 3.4, h: 1, y, z, p: 170, fog: -z * .02 }, c => {
    for (let i = 0; i < n; i++) { c.strokeStyle = '#2b1d42'; c.lineWidth = .022; c.beginPath(); c.moveTo(-1.7, -.85 + i * .16); c.quadraticCurveTo(R(-.4, .4), -.1 - i * .05, 1.7, -.7 + i * .12); c.stroke(); }
  });
  // ampaian baju
  seed(44);
  potong(scene, { w: 3.4, h: .3, y: 3.95, z: -7.02, p: 200, fog: .12 }, c => { c.strokeStyle = '#3a2648'; c.lineWidth = .02; c.beginPath(); c.moveTo(-1.7, -.25); c.quadraticCurveTo(0, -.02, 1.7, -.25); c.stroke(); });
  L.kain = [[-1.05, '#3fa39a', 0], [-.42, '#f2e2c0', 1], [.28, '#d9584f', 2], [.95, '#e8a63f', 0]].map(([x, col, t], i) =>
    potong(scene, { w: .72, h: 1.1, x, y: 4.02 - .05 * (1 - Math.abs(x)), z: -7, p: 260, fog: .12, atas: true }, c => {
      c.save(); c.beginPath();
      if (t === 1) { // baju-T
        [[-.18, -1.08], [-.34, -.98], [-.3, -.76], [-.2, -.8], [-.2, -.3], [.2, -.3], [.2, -.8], [.3, -.76], [.34, -.98], [.18, -1.08]].forEach((p, k) => c[k ? 'lineTo' : 'moveTo'](...p));
      } else c.rect(-.3, -1.08, .6, t ? .7 : .95);
      c.closePath(); c.clip(); daub(c, -.36, -1.1, .72, 1.1, col, { n: 26, ang: 1.57 });
      if (!t) for (let a = 0; a < 5; a++) for (let b = 0; b < 8; b++) { c.fillStyle = 'rgba(255,240,200,.6)'; c.beginPath(); c.arc(-.24 + a * .12, -1 + b * .12, .026, 0, 7); c.fill(); }
      if (t === 2) { c.fillStyle = 'rgba(255,240,210,.55)'; for (let b = 0; b < 4; b++) c.fillRect(-.3, -1 + b * .17, .6, .05); }
      c.restore();
      c.fillStyle = '#ffe6a8'; c.fillRect(-.2, -1.1, .03, .09); c.fillRect(.17, -1.1, .03, .09);
    }));
  // awning zink dan papan
  seed(52);
  const awn = (x, y, z, w, a, b, fog) => potong(scene, { w, h: .75, x, y, z, p: 260, fog }, c => {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const u = -w / 2 + i * w / n, v = u + w / n, col = i % 2 ? a : b;
      poly(c, [[u * .92, -.72], [v * .92, -.72], [v, -.2], [u, -.2]], col);
      c.fillStyle = mix(col, '#3a1e50', .22); c.beginPath(); c.arc((u + v) / 2, -.2, w / n / 2, 0, Math.PI); c.fill();
    }
    strokes(c, -w / 2, -.7, w * .95, .5, a, { n: 26, len: .3, a: .22, ang: 1.57 });
  });
  awn(-1.2, 2.5, -3.6, 1.15, '#f0dcb4', '#3f8f8a', .05);
  awn(1.12, 2.35, -7.9, 1.3, '#f4e0b4', '#d4503f', .1);
  awn(-1.2, 2.7, -9.6, 1.1, '#f0dcb4', '#c9803c', .2);

  // gerai satay di belakang
  seed(61);
  potong(scene, { w: 1.7, h: 2.3, x: .95, z: -8, p: 230, fog: .06 }, c => {
    glow(c, 0, -1.25, 1.05, '#ffb04e', .95);
    daub(c, -.7, -.85, 1.4, .85, '#9c4a3a', { n: 30 }); box(c, -.7, -.85, 1.4, .85);
    daub(c, -.76, -.95, 1.52, .13, '#e6b070', { n: 10 });
    c.fillStyle = '#2b1d38'; c.fillRect(-.5, -1.08, 1, .14); c.fillStyle = '#ff7a34'; c.fillRect(-.46, -1.09, .92, .04);
    for (let i = 0; i < 9; i++) { ink(c, [[-.44 + i * .11, -1.0], [-.4 + i * .11, -1.36]], '#e8c88c', .014); c.fillStyle = '#8a3f22'; c.fillRect(-.45 + i * .11, -1.3, .06, .2); }
    for (const x of [-.72, .68]) { c.fillStyle = '#5b3248'; c.fillRect(x, -2.3, .05, 2.3); }
  });
  L.asap = [0, 1, 2, 3, 4].map(i => potong(scene, { w: 1.4, h: 1.4, x: .85, y: 1, z: -7.8 + i * .05, p: 60, add: true }, c => { glow(c, 0, -.7, .7, '#e0906a', .28); }));

  // prop aras tanah
  potong(scene, { w: 1.4, h: 1.5, x: -1.05, z: -9, p: 200, fog: .2 }, c => { pasu(c, -.2, 1.3, '#b0563e'); pasu(c, .35, .9, '#4c7f94'); });
  potong(scene, { w: 1.9, h: 1.3, x: -.95, z: -5.4, p: 260, fog: .07 }, c => { // basikal
    c.lineCap = 'round';
    for (const x of [-.55, .5]) {
      c.strokeStyle = '#2a1c3c'; c.lineWidth = .05; c.beginPath(); c.arc(x, -.36, .33, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(230,200,180,.6)'; c.lineWidth = .008; for (let a = 0; a < 6.2; a += .5) { c.beginPath(); c.moveTo(x, -.36); c.lineTo(x + Math.cos(a) * .32, -.36 + Math.sin(a) * .32); c.stroke(); }
    }
    ink(c, [[-.55, -.36], [-.2, -.84], [.32, -.84], [.02, -.36], [-.55, -.36]], '#2f9c95', .055); ink(c, [[-.26, -.95], [.02, -.36]], '#2f9c95', .05); ink(c, [[.5, -.36], [.28, -1.02], [.44, -1.1]], '#2f9c95', .05);
    c.fillStyle = '#4a2738'; c.beginPath(); c.ellipse(-.27, -.98, .15, .05, 0, 0, 7); c.fill();
    c.save(); c.translate(.46, -.72); daub(c, 0, -.16, .34, .27, '#d8a35c', { n: 12, len: .2 }); box(c, 0, -.16, .34, .27, '#7c4a34', .02); c.restore();
  });
  potong(scene, { w: 1.2, h: 1.7, x: 1.2, z: -4.4, p: 280, fog: .05 }, c => { // peti bertindan
    for (const [x, y, w, h, col] of [[-.4, -.5, .8, .5, '#c0623e'], [-.32, -.95, .7, .45, '#3e7f92'], [-.22, -1.3, .5, .35, '#d9a24a']]) {
      daub(c, x, y, w, h, col, { n: 16 }); for (let i = 1; i < 4; i++) { c.fillStyle = 'rgba(30,14,46,.4)'; c.fillRect(x + .06, y + h * i / 4 - .02, w - .12, .05); } box(c, x, y, w, h);
    }
  });
  potong(scene, { w: 1.5, h: 1.9, x: -1.25, z: -2.6, p: 330 }, c => { pasu(c, .25, 1.45, '#c26a45', 11); pasu(c, -.3, 1.7, '#6f5a94', 11); });

  // tanglung
  L.tanglung = [[-.95, 3.5, -2.9, '#e8503a', 0], [.35, 4.1, -5.6, '#f08a3c', .04], [-.5, 4.5, -10, '#e8503a', .16], [.7, 4.6, -11.5, '#e8503a', .2]].map(([x, y, z, col, fog]) => {
    const g = potong(scene, { w: 2.6, h: 2.6, x, y: y - 1.95, z: z - .02, p: 60, add: true }, c => glow(c, 0, -1.3, 1.3, '#ff8a3c', .55));
    const m = potong(scene, { w: .7, h: 1, x, y, z, p: 340, fog, atas: true }, c => tanglung(c, col));
    m.userData.g = g; return m;
  });

  // papan tanda neon SATAY (mati dahulu, menyala di hujung cerita)
  const tanda = on => c => {
    c.fillStyle = '#4a3550'; c.fillRect(.3, -2.0, .4, .05); c.fillRect(.3, -.35, .4, .05);
    c.fillStyle = on ? '#6b1f3a' : '#3a2546'; c.beginPath(); c.roundRect(-.4, -2.2, .74, 2.1, .1); c.fill();
    c.strokeStyle = on ? '#ffd35c' : '#6c5270'; c.lineWidth = .035; c.beginPath(); c.roundRect(-.35, -2.15, .64, 2.0, .08); c.stroke();
    c.font = '800 .42px Baloo'; c.textAlign = 'center'; c.textBaseline = 'middle';
    [...'SATAY'].forEach((l, i) => {
      const y = -1.93 + i * .39;
      if (on) { c.shadowColor = '#ff5a2a'; c.shadowBlur = 34; }
      c.fillStyle = on ? '#fff1c4' : '#7f6680'; c.fillText(l, -.03, y); if (on) c.fillText(l, -.03, y); c.shadowBlur = 0;
    });
  };
  const S = { w: 1.4, h: 2.35, x: 1.0, y: 2.13, z: -3.9, p: 380 };
  L.tandaMati = potong(scene, S, tanda(false));
  L.tandaNyala = potong(scene, { ...S, z: -3.89 }, tanda(true));
  L.tandaCahaya = potong(scene, { w: 5, h: 5, x: .95, y: .8, z: -3.88, p: 50, add: true }, c => glow(c, 0, -2.5, 2.5, '#ff6a30', .75));

  // jalur cahaya
  L.sinar = potong(scene, { w: 5, h: 6, x: .2, y: 0, z: -2.2, p: 60, add: true, blur: .12 }, c => {
    for (const [x, w, a] of [[.9, .5, .10], [1.7, .3, .08], [0, .35, .07]]) {
      const g = c.createLinearGradient(0, -6, 0, 0); g.addColorStop(0, `rgba(255,190,120,${a * 1.6})`); g.addColorStop(1, 'rgba(255,170,110,0)');
      poly(c, [[x, -6], [x + w, -6], [x + w - 1.7, 0], [x - w - 1.7, 0]], g);
    }
  });

  // tong biru untuk Oyen
  seed(70);
  L.tong = potong(scene, { w: .8, h: .75, x: .53, z: -.02, p: 560 }, c => {
    c.save(); c.beginPath(); c.roundRect(-.31, -.68, .62, .69, [.03, .03, .07, .07]); c.clip();
    daub(c, -.35, -.7, .7, .72, '#2f6fa3', { n: 50, ang: 1.57, len: .3, wid: .05 });
    const g = c.createLinearGradient(-.31, 0, .31, 0); g.addColorStop(0, 'rgba(25,16,60,.55)'); g.addColorStop(.45, 'rgba(40,30,90,.15)'); g.addColorStop(.9, 'rgba(255,170,90,.12)'); g.addColorStop(1, 'rgba(255,190,110,.9)');
    c.fillStyle = g; c.fillRect(-.35, -.7, .7, .72);
    for (const y of [-.48, -.25]) { c.fillStyle = 'rgba(20,14,50,.4)'; c.fillRect(-.31, y, .62, .035); c.fillStyle = 'rgba(190,220,255,.35)'; c.fillRect(-.31, y - .02, .62, .015); }
    c.restore();
    c.fillStyle = '#4f93c4'; c.beginPath(); c.ellipse(0, -.67, .31, .055, 0, 0, 7); c.fill();
    c.strokeStyle = '#ffce92'; c.lineWidth = .012; c.beginPath(); c.ellipse(0, -.67, .305, .05, 0, -2.6, -.1); c.stroke();
  });

  // latar depan kabur
  seed(81);
  L.daun = potong(scene, { w: .9, h: 1.0, x: -.82, y: .0, z: 1.25, p: 420, blur: .014 }, c => {
    for (let i = 0; i < 15; i++) leaf(c, -.35 + R(-.05, .1), 0, R(.4, .85), .065, -1.35 + (i / 14 - .5) * 1.9, mix('#1f3d4c', '#2f6a5a', R()));
  });
  L.daunAtas = potong(scene, { w: 1, h: .8, x: .72, y: 2.62, z: 1.35, p: 420, blur: .016, atas: true }, c => {
    for (let i = 0; i < 16; i++) leaf(c, .1 + i * .03, -.8, R(.25, .5), .05, 1.75 + R(-.6, .7), mix('#241c48', '#3a4a6c', R()));
  });
  return L;
}
