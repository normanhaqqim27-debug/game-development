import * as THREE from 'three';
import { bina, tex, mat } from './lorong.js';
import { mia, oyen, Sprite } from './watak.js';
import { mk, glow, seed, R } from './lukis.js';

const W = 1080, H = 1920;
// Zon selamat: UI platform menutup ~35% bawah (y > 1248), tepi kanan dan jalur atas.
export const SELAMAT = { kiri: 120, kanan: 960, atas: 270, bawah: 1240 };
const cv = document.getElementById('c'), c = cv.getContext('2d');
const S = await (await fetch('cerita.json')).json();
await document.fonts.load('800 40px Baloo');
const T = S.tandaMenyala;

THREE.ColorManagement.enabled = false;
const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.setSize(W, H, false);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, W / H, .1, 60);
scene.background = new THREE.Color('#ffc58c');
const L = bina(scene);

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t;

function watak(sp, x) {
  const t = tex(sp.cv), w = sp.w / 100, h = sp.h / 100; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
  const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2 - .04, 0);
  const m = new THREE.Mesh(geo, mat(t)); m.position.x = x;
  // pantulan lantai basah yang pudar dengan jarak
  const r = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: { m: { value: t } }, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 u; varying float y; void main(){ u=uv; y=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform sampler2D m; varying vec2 u; varying float y; void main(){ vec4 s=vec4(0.); for(int i=-3;i<4;i++) s+=texture2D(m,u+vec2(float(i)*.004*(.4+y),0.)); gl_FragColor=s/7.*.34*(1.-smoothstep(0.,.85,y)); }',
  })); r.scale.y = -1; r.renderOrder = -5;
  const sc = mk(256, 256), q = sc.getContext('2d'); glow(q, 128, 128, 128, '#160c34', 1);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat(tex(sc))); s.rotation.x = -Math.PI / 2; s.renderOrder = -4; s.material.depthTest = false;
  scene.add(m, r, s); return { m, r, s, t };
}
const sM = new Sprite(120, 190, mia), sO = new Sprite(130, 125, oyen);
const MX = -.42, OX = .53, M = watak(sM, MX), O = watak(sO, OX);
const sT = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .5), O.s.material); sT.rotation.x = -Math.PI / 2; sT.position.set(OX - .04, .002, .08); sT.renderOrder = -4; scene.add(sT);

// habuk bercahaya
seed(123);
const mc = mk(64, 64); glow(mc.getContext('2d'), 32, 32, 32, '#ffd9a0', 1);
const mt = mat(tex(mc), { add: true });
const habuk = Array.from({ length: 70 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mt); m.userData = { x: R(-1.5, 1.5), y: R(.2, 4), z: R(-9, 1.6), p: R(6.28), s: R(.012, .03), v: R(.03, .1) }; scene.add(m); return m; });

// bentuk mulut mengikut suku kata
function cakap(t, siapa) {
  for (const d of S.dialog) if (d.siapa === siapa) for (const [k, a, b] of d.kata) {
    const u = (t - d.mula - a) / (b - a); if (u < 0 || u > 1) continue;
    const ch = k.replace(/ny|ng/g, 'n').replace(/ay$/, 'ai'), f = u * ch.length, i = Math.min(ch.length - 1, f | 0), l = ch[i], fr = f - i;
    const v = { a: ['a', 1], e: ['i', .75], i: ['i', .7], o: ['u', 1], u: ['u', .7] }[l];
    if (v) return { open: v[1] * (.7 + .3 * Math.sin(fr * Math.PI)), shape: v[0], on: 1 };
    return { open: 'mbp'.includes(l) ? 0 : .32, shape: 'i', on: 1 };
  }
  return { open: 0, shape: 'a', on: 0 };
}
const giliran = (t, s) => S.dialog.some(d => d.siapa === s && t > d.mula - .1 && t < d.mula + d.kata.at(-1)[2] + .1);
const kelip = (t, arr) => Math.max(0, ...arr.map(a => 1 - Math.abs(t - a) / .085));
const neon = t => { const d = t - T; if (d < 0) return 0; if (d < .55) return [1, 0, .25, 1, .1, .9, 0, 1][(d / .07) | 0] ?? 1; return .94 + .06 * Math.sin(t * 21); };

export function lakar(t, panduan = false) {
  const n = neon(t), e = sm(0, 15, t);
  // kamera: dolly masuk perlahan + gelongsor sisi, sasaran di belakang watak supaya paralaks jelas
  const cx = lerp(-.42, .4, e) + Math.sin(t * .7) * .012, cz = lerp(4.25, 3.45, e);
  cam.position.set(cx, 1.17 + Math.sin(t * .9) * .01, cz);
  cam.lookAt(cx * .28, 1.17, -1.2);
  cam.setViewOffset(W, H, 0, 135, W, H);

  // Mia berjalan masuk
  const w = cl(t / 2.7), mz = lerp(-3.6, -.08, 1 - Math.pow(1 - w, 1.7)), wk = 1 - sm(2.1, 2.7, t), ph = (mz + 3.6) * 5.4;
  const cm = cakap(t, 'Mia'), gm = giliran(t, 'Mia'), go = giliran(t, 'Oyen');
  const react = sm(T + .3, T + .55, t), datar = t > 7.8 && t < T + .3;
  const kam = sm(12.35, 12.6, t) * (1 - react); // jelingan mati ke kamera
  sM.lukis({
    walk: wk, ph, bob: Math.abs(Math.cos(ph)) * 3 * wk + (react ? Math.sin(cl((t - T - .3) / .35) * Math.PI) * 7 : 0),
    breath: Math.sin(t * 2.3), look: lerp(lerp(.2, .85, sm(1, 1.7, t)), 0, kam) * (1 - react) + react * .65, lookY: -.5 * react + .1 * go,
    tilt: Math.sin(t * 1.3) * .015 + (gm ? .05 * Math.sin((t - 1) * 5.2) : 0) + .06 * sm(1.6, 2.2, t) * (1 - react) - .05 * react,
    blink: kelip(t, [.6, 3.35, 6.1, 7.75, 10.9, 12.45, 14.5]), ...cm,
    open: react && t < 14.6 ? .55 : cm.open, shape: react ? 'a' : cm.shape,
    mood: react ? 'kagum' : datar ? 'datar' : t < 4 ? 'tanya' : 'biasa', brow: react ? 1.3 : gm && !datar ? .6 : 0,
    armR: datar ? .1 : gm ? .35 + .18 * Math.sin(t * 6) : .05, armL: react * .45 + (datar ? 1.05 * sm(8.8, 9.2, t) * (1 - sm(10.9, 11.3, t)) : 0),
  }, [[5, -3.8, 1.9, '#ffb45e', .95], [6 + n, -3, 1.4, '#ff6a3a', .85 * n], [-3.6, -2.4, 1.8, '#74a8ff', .6]]);
  M.m.position.z = mz; M.t.needsUpdate = true;

  // Oyen berlari lalu melompat ke atas tong
  const j0 = 1.35, j1 = 1.95, u = cl((t - j0) / (j1 - j0)), air = t > j0 && t < j1;
  const rz = t < j0 ? lerp(-2.6, -.75, t / j0) : lerp(-.75, .02, u), TOP = .665;
  const oy = u * TOP + Math.sin(u * Math.PI) * .42 * (t < 14 ? 1 : 0);
  const land = t - j1, sq = air ? 1.07 : t < j0 ? 1 - .13 * sm(j0 - .14, j0, t) : 1 - .2 * Math.exp(-land * 8) * Math.cos(land * 22);
  const co = cakap(t, 'Oyen'), run = t < j0 ? 1 : 0;
  sO.lukis({
    walk: run, ph: t * 17, bob: run * Math.abs(Math.sin(t * 17)) * 3, sq, breath: Math.sin(t * 2.8 + 1), tail: Math.sin(t * 2.6) + (air ? 1 : 0),
    look: run || air ? 0 : lerp(-.85, .1, Math.max(sm(4.9, 5.4, t) * (1 - sm(6.4, 6.8, t)), sm(13.5, 13.8, t))),
    tilt: .04 * Math.sin(t * 1.7) + (go ? .06 * Math.sin(t * 5) : 0) - .07 * sm(11.0, 11.4, t),
    blink: kelip(t, [2.4, 3.9, 7.4, 9.6, 12.95]), wink: sm(13.85, 13.95, t) * (1 - sm(14.45, 14.55, t)), ...co,
    mood: t < 4 ? 'biasa' : 'sinis', armR: air ? 1.8 : go ? .5 + .35 * Math.sin(t * 5.5) : .05 + 1.5 * sm(13.6, 13.9, t), armL: air ? 1.8 : t > 5.6 && t < 7.6 ? .9 * sm(5.7, 6, t) * (1 - sm(7.2, 7.5, t)) : 0,
  }, [[4.2, -3.2, 1.6, '#ffc06a', .95], [4.6 + n, -2.4, 1.2, '#ff6a3a', .85 * n], [-2.8, -1.8, 1.4, '#74a8ff', .6]]);
  O.m.position.set(OX, oy, rz); O.t.needsUpdate = true;

  M.r.position.set(MX, 0, mz); O.r.position.set(OX, -oy, rz); O.r.visible = oy < .3;
  M.s.position.set(MX - .04, .002, mz + .12); M.s.scale.set(.95, .5, 1);
  O.s.position.set(OX - .03, .002, rz + .06); O.s.scale.set(.75 * (1 - u), .36 * (1 - u) + 1e-3, 1);

  // gerakan halus persekitaran
  L.kain.forEach((k, i) => { k.rotation.z = Math.sin(t * 1.3 + i) * .035; k.rotation.x = Math.sin(t * 1.7 + i * 1.4) * .14; });
  L.tanglung.forEach((k, i) => { k.rotation.z = Math.sin(t * 1.1 + i * 1.7) * .06; k.userData.g.material.color.setScalar(.85 + .12 * Math.sin(t * 3 + i * 2) + .04 * Math.sin(t * 11 + i)); });
  L.daun.rotation.z = Math.sin(t * .9) * .03; L.daunAtas.rotation.z = Math.sin(t * .8 + 1) * .03;
  L.asap.forEach((k, i) => { const a = (t * .22 + i / 5) % 1; k.position.set(.85 + Math.sin(a * 5 + i) * .15 - a * .35, 1 + a * 2.2, k.position.z); k.scale.setScalar(.5 + a); k.material.color.setScalar(Math.sin(a * Math.PI) * (.9 + n * .5)); });
  L.sinar.material.color.setScalar(.85 + .15 * Math.sin(t * .8));
  L.tandaNyala.visible = n > .5; L.tandaMati.visible = n <= .5; L.tandaCahaya.material.color.setScalar(n);
  for (const h of habuk) { const d = h.userData; h.position.set(d.x + Math.sin(t * .5 + d.p) * .14, d.y + ((t * d.v + d.p) % 1) * .5, d.z); h.scale.setScalar(d.s * (1 + .5 * Math.sin(t * 2 + d.p))); }
  gl.render(scene, cam);

  // pasca-proses: bloom lembut, vignet
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.filter = 'none';
  c.drawImage(gl.domElement, 0, 0);
  const b = lakar.b ??= mk(W / 4, H / 4), q = b.getContext('2d');
  q.globalCompositeOperation = 'source-over'; q.filter = 'brightness(.95) contrast(1.9) blur(9px)'; q.fillRect(0, 0, b.width, b.height); q.drawImage(gl.domElement, 0, 0, b.width, b.height);
  c.globalCompositeOperation = 'screen'; c.globalAlpha = .3; c.drawImage(b, 0, 0, W, H);
  c.globalAlpha = 1; c.globalCompositeOperation = 'multiply';
  const g = c.createRadialGradient(W / 2, 800, 500, W / 2, 860, 1300); g.addColorStop(0, '#fff'); g.addColorStop(1, '#5a4590'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'source-over';
  sarikata(t);
  if (panduan) zon();
}

export let kotak = null;
function sarikata(t) {
  kotak = null;
  const i = S.dialog.findIndex((d, k) => t >= d.mula - .05 && t < Math.min(d.mula + d.kata.at(-1)[2] + .55, (S.dialog[k + 1]?.mula ?? 99) - .12));
  if (i < 0) return;
  const d = S.dialog[i], a = sm(d.mula - .05, d.mula + .13, t), F = 68, LH = 76, col = d.siapa === 'Mia' ? '#ffd24d' : '#ff9a45';
  c.save(); c.font = `800 ${F}px Baloo`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const w = Math.max(...d.baris.map(b => c.measureText(b).width)) + 76, h = d.baris.length * LH + 34;
  const x = 540 - w / 2, y = SELAMAT.bawah - h; // sentiasa berlabuh di atas UI bawah
  kotak = { x, y: y - 34, w, h: h + 34 };
  c.globalAlpha = a; c.translate(540, y + h / 2); c.scale(.94 + .06 * a, .94 + .06 * a); c.translate(-540, -y - h / 2);
  c.fillStyle = 'rgba(22,12,42,.8)'; c.beginPath(); c.roundRect(x, y, w, h, 30); c.fill();
  c.font = '800 38px Baloo'; const nw = c.measureText(d.siapa).width + 48;
  c.fillStyle = col; c.beginPath(); c.roundRect(x + 30, y - 34, nw, 54, 27); c.fill();
  c.fillStyle = '#2a1636'; c.fillText(d.siapa, x + 30 + nw / 2, y + 6);
  c.font = `800 ${F}px Baloo`; c.fillStyle = '#fff8ea';
  d.baris.forEach((b, k) => c.fillText(b, 540, y + 17 + LH * k + 58));
  c.restore();
}
function zon() {
  c.save(); c.fillStyle = 'rgba(255,40,80,.28)';
  c.fillRect(0, 1248, W, 672); c.fillRect(960, 800, 120, 448); c.fillRect(0, 0, W, 220);
  c.strokeStyle = '#5dffb0'; c.lineWidth = 5; c.setLineDash([22, 14]); c.strokeRect(SELAMAT.kiri, SELAMAT.atas, SELAMAT.kanan - SELAMAT.kiri, SELAMAT.bawah - SELAMAT.atas);
  c.fillStyle = '#fff'; c.font = '800 40px Baloo'; c.fillText('UI bawah platform (35%)', 60, 1330); c.fillText('UI atas', 60, 130); c.restore();
}
window.lakar = lakar; window.kotak = () => kotak; window.sedia = true;
if (!new URLSearchParams(location.search).has('render')) { const t0 = performance.now(); (function f() { lakar(((performance.now() - t0) / 1000) % S.durasi); requestAnimationFrame(f); })(); }
