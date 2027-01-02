import * as THREE from 'three';
import { U } from './bahan.js'; import { buatBayu } from './model.js'; import { buatHutan } from './hutan3d.js'; import { buatTenaga } from './tenaga.js';
import { DUR, B0, C0, TUJAH, T1, T2, laju, tinggi, pel, pose, kuasa, kamera } from './gerak.js';
import { rangka } from '../animasi-bayu/bayu.js'; import { add, sub, mul, dot, norm, mix, cl, sm, lerp, keys } from '../animasi-bayu/alat.js';
const W = 1080, H = 1920, qs = new URLSearchParams(location.search), rakam = qs.has('render');
const gl = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, preserveDrawingBuffer: rakam, powerPreference: 'high-performance' });
THREE.ColorManagement.enabled = false; gl.outputColorSpace = THREE.LinearSRGBColorSpace;
const sk = rakam ? 1 : Math.min(1, Math.max(.5, innerHeight * devicePixelRatio / H)), w = Math.round(W * sk), h = Math.round(H * sk); gl.setPixelRatio(1); gl.setSize(w, h, false);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, W / H, 8, 12000), bayu = buatBayu(); scene.add(bayu.root);
const hutan = buatHutan(scene, T1, T2), E = buatTenaga(scene);
// pasca-proses: garis laju, hentaman, kilat, gred warna
const rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, type: THREE.UnsignedByteType }), PU = { m: { value: rt.texture }, t: U.t, mod: { value: 0 }, c: { value: new THREE.Vector2() }, e: { value: new THREE.Vector2() }, a: { value: 0 }, k: { value: 0 }, hen: { value: 0 }, kil: { value: 0 }, put: { value: 0 } };
const pos = new THREE.Scene(), pc = new THREE.Camera(); pos.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: PU, depthTest: false, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `uniform sampler2D m; uniform float t,mod,a,k,hen,kil,put; uniform vec2 c,e; varying vec2 u; float H(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float jejari(vec2 p,vec2 o,float n,float r0,float s){ vec2 d=p-o; float g=atan(d.y,d.x)/6.2832+.5, r=length(d), b=floor(g*n), f=abs(fract(g*n)-.5)*2., x=H(vec2(b,s)); float w=(.15+.8*H(vec2(b,s+7.)))*smoothstep(r0*(1.+x),r0*(1.+x)+1.3,r); return step(.55,x)*(1.-smoothstep(w*.8,w+.03,f))*step(.001,w); }
  float selari(vec2 p,float g,float s){ vec2 q=vec2(cos(g)*p.x+sin(g)*p.y,-sin(g)*p.x+cos(g)*p.y); float b=floor(q.y*95.), x=H(vec2(b,s)), L=.18+.55*H(vec2(b,s+3.)), o=(H(vec2(b,s+5.))-.5)*2.4, z=abs(q.x-o)/L, f=abs(fract(q.y*95.)-.5)*2.; return step(.80,x)*(1.-smoothstep(.0,.55*(1.-z)+.001,f))*step(z,1.); }
  void main(){ vec2 A=vec2(1.,16./9.), p=u*A; vec3 C=texture2D(m,u).rgb; float s=floor(t*24.); vec3 b=vec3(0.); for(int i=0;i<12;i++){ float g=float(i)*.5236; for(int j=1;j<3;j++) b+=max(texture2D(m,u+vec2(cos(g),sin(g)/A.y)*.011*float(j)).rgb-.72,0.); } C+=b/24.*.55;
    if(mod<.5) C=mix(C,vec3(1.,.95,.84),selari(p-.5*A,a,s)*.62*k); else C=mix(C,mod<1.5?vec3(.56,.86,1.):vec3(1.,.94,.80),jejari(p,c*A,mod<1.5?150.:120.,mod<1.5?.42:.38,s)*k);
    if(mod>1.5) C=mix(C,vec3(.1,.06,.16),jejari(p,e*A,170.,.72,s+50.)*.55*k);
    vec2 v=u-vec2(.5,.56); C*=1.-.55*smoothstep(.25,.8,length(v)); C=mix(C,C*C*(3.-2.*C),.28);
    if(hen>.5){ float l=dot(texture2D(m,u).rgb,vec3(.35,.5,.15)); C=mix(vec3(.08,.06,.2),vec3(.66,.86,1.),smoothstep(.27,.31,l)); C=mix(C,vec3(.08,.06,.2),jejari(p,e*A,210.,.2,s)); }
    C=mix(C,vec3(.82,.95,1.),kil); float r=length((u-e)*A), R=put*put*2.6; C=mix(C,mix(vec3(1.),vec3(.35,.7,1.),smoothstep(R*.55,R+.05,r)),(1.-smoothstep(R*.8,R+.12,r))*step(.001,put)); gl_FragColor=vec4(C,1.); }` })));
const orb = { y: 0, p: 0, z: 1 }, v3 = a => new THREE.Vector3(...a), pv = new THREE.Vector3(), skrin = a => { pv.set(...a).project(cam); return [pv.x * .5 + .5, pv.y * .5 + .5]; };
export function lakar(t) {
  const shot = t < B0 ? 0 : t < C0 ? 1 : 2, K = kamera(t), ps = pose(t), q = kuasa(t), v = keys(laju, t), P = pel(t);
  const vy = (keys(tinggi, t + .02) - keys(tinggi, t - .02)) / .04, ang = norm([-Math.max(v, 900), -vy * .75 + 90, shot === 1 ? -260 : 0]);
  const w1 = sm(.5, .6, t) * (1 - sm(.74, .84, t)), w2 = sm(2.27, 2.36, t) * (1 - sm(2.5, 2.6, t)), tn = w1 > w2 ? [T1, w1] : [T2, w2];
  const J = rangka({ ...ps, pel: P, kepala: ps.k, RE: shot === 1 ? [-.25, -1, .35] : undefined, tanam: { R: { p: add(tn[0], [8, 13, 2]), w: tn[1] }, L: { p: add(tn[0], [-44, 17, -12]), w: tn[1] * .9 } } });
  const ser = sm(TUJAH - .35, TUJAH, t), tp = shot === 1 ? [.15, 1, .1] : ser > 0 ? norm(mix([0, .6, .8], [.55, .8, .1], ser)) : [0, .35, 1], d = norm(sub(J.wR, J.eR)), pn = norm(sub(tp, mul(d, dot(tp, d)))), pus = add(add(J.wR, d, 20 + 10 * ser), pn, 15 + 8 * q);
  // kamera + pusingan bebas pengguna
  const tg = add(K.pos, K.z, dot(sub(add(P, [0, 50, 0]), K.pos), K.z)), of = v3(sub(K.pos, tg)); if (orb.y || orb.p || orb.z !== 1) { const s = new THREE.Spherical().setFromVector3(of); s.theta += orb.y; s.phi = cl(s.phi + orb.p, .25, 2.7); s.radius *= orb.z; of.setFromSpherical(s); }
  cam.position.copy(of.add(v3(tg))); cam.up.set(...(orb.y || orb.p ? [0, 1, 0] : K.u)); cam.lookAt(...tg); cam.fov = 2 * Math.atan(H / 2 / K.f) * 180 / Math.PI; cam.setViewOffset(W, H, 0, H / 2 - K.cy, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const sun = norm([[-.5, .2, -1], [-1, .26, -.75], [-1, .24, .3]][shot]), f = cam.getWorldDirection(pv).toArray(); U.sun.value.set(...sun); U.key.value.set(...norm(add(add(mul(sun, .55), [0, .75, 0]), f, -.85)));
  U.palm.value.set(...pus); U.q.value = cl(q); U.t.value = t; U.cx.value = P[0]; U.v.value = v; U.gelap.value = shot === 1 ? .62 * sm(3.68, 4.2, t) : 0; U.px.value = 1 / K.f; E.pusat.value.set(...pus); E.sk.value = shot === 1 ? .66 : 1; E.paksi.value.set(...(shot === 1 ? norm([-.1, 1, .7]) : norm(add(ang, shot ? [.45, .75, .95] : [0, .35, 0]))));
  bayu.kemas(J, { t, angin: ang, telapak: tp, mulut: shot === 2 ? sm(6.5, 6.9, t) * 1.2 : 0, mata: t > 2.95 && t < 3.05 ? .25 : shot === 1 ? lerp(.8, 1.12, sm(3.7, 3.9, t)) : 1 }); hutan.kemas(cam);
  // layar
  const A = skrin(J.pel), B = skrin(add(J.pel, [-60, 0, 0])); PU.mod.value = shot; PU.a.value = Math.atan2((A[1] - B[1]) * 16 / 9, A[0] - B[0]); PU.e.value.set(...skrin(pus)); const vp = shot === 2 ? skrin(add(P, [-9000, 0, 0])) : skrin(pus); PU.c.value.set(...vp);
  PU.k.value = shot === 0 ? cl((v - 500) / 1200) : shot === 1 ? .5 * sm(3.68, 4, t) : .55; const fr = Math.round(t * 60); PU.hen.value = [3.68, TUJAH].some(a => { const i = Math.round(a * 60); return fr >= i && fr < i + 4; }) ? 1 : 0; PU.kil.value = t >= 3.74 ? .55 * Math.exp(-(t - 3.74) * 9) : 0; PU.put.value = sm(7.45, 7.95, t);
  gl.setRenderTarget(rt); gl.render(scene, cam); gl.setRenderTarget(null); gl.render(pos, pc);
}
window.lakar = lakar; window.sedia = true;
if (!rakam) {
  const ui = id => document.getElementById(id), cv = ui('c'); let t = 0, akhir = performance.now(), main = true, kadar = 1; const tk = new Map(); let jarak = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); tk.set(e.pointerId, [e.clientX, e.clientY]); });
  cv.addEventListener('pointermove', e => { const a = tk.get(e.pointerId); if (!a) return; if (tk.size === 1) { orb.y -= (e.clientX - a[0]) * .008; orb.p -= (e.clientY - a[1]) * .006; } tk.set(e.pointerId, [e.clientX, e.clientY]); if (tk.size === 2) { const [p, q] = [...tk.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (jarak) orb.z = cl(orb.z * jarak / d, .5, 2.5); jarak = d; } });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { tk.delete(e.pointerId); jarak = 0; });
  cv.addEventListener('wheel', e => { e.preventDefault(); orb.z = cl(orb.z * (1 + e.deltaY * .001), .5, 2.5); }, { passive: false });
  const mn = () => { main = !main; ui('main').textContent = main ? 'Jeda' : 'Main'; }; ui('main').onclick = mn; ui('semula').onclick = () => { orb.y = orb.p = 0; orb.z = 1; }; ui('perlahan').onclick = e => { kadar = kadar === 1 ? .25 : 1; e.target.setAttribute('aria-pressed', kadar !== 1); };
  ui('masa').oninput = e => { t = +e.target.value; if (main) mn(); };
  (function f(n) { const d = Math.min(.05, (n - akhir) / 1000); akhir = n; if (main) { t = (t + d * kadar) % DUR; ui('masa').value = t; } lakar(t); requestAnimationFrame(f); })(akhir);
}
