// Hutan 3D berulang, langit, awan, daun terbang dan dahan pendaratan.
import * as THREE from 'three';
import { toon, dakwat, U, KABUS } from './bahan.js';
import { rng } from '../animasi-bayu/alat.js';
const WRAP = 5600;
// rumpun: ratusan helai daun dengan normal sfera supaya teduhannya lembut seperti lukisan
function rumpun(seed, n) {
  const R = rng(seed), P = [], N = [], v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), lob = Array.from({ length: 7 }, () => [new THREE.Vector3((R() - .5) * 1.5, (R() - .5) * .75, (R() - .5) * 1.5), .5 + R() * .3]);
  const tri = (p, q, r, m) => { for (const x of [p, q, r]) { P.push(x.x, x.y, x.z); N.push(m.x, m.y, m.z); } };
  for (const [c, r] of lob) { const g = new THREE.IcosahedronGeometry(r * .86, 1), q = g.attributes.position; for (let i = 0; i < q.count; i += 3) { const t = [0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(q, i + k).add(c)); tri(...t, t[0].clone().add(t[1]).add(t[2]).divideScalar(3).sub(c).multiplyScalar(.8).add(new THREE.Vector3(0, -.5, 0)).normalize()); } }
  for (let i = 0; i < n; i++) {
    const [c, r] = lob[i % 7]; v.set(R() - .5, R() - .5, R() - .5).normalize(); const p = v.clone().multiplyScalar(r * (.86 + R() * .2)).add(c), m = v.clone().multiplyScalar(.75).add(p.clone().normalize().multiplyScalar(.45)).normalize();
    a.set(R() - .5, R() - .5, R() - .5).cross(v).normalize(); b.copy(v).cross(a).addScaledVector(v, (R() - .2) * .9).normalize(); const L = .15 + R() * .11, w = L * .42, tip = p.clone().addScaledVector(b, L), bt = p.clone().addScaledVector(b, -L), l = p.clone().addScaledVector(a, w).addScaledVector(v, .03), k = p.clone().addScaledVector(a, -w).addScaledVector(v, .03); tri(bt, l, tip, m); tri(bt, tip, k, m);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
}
export function buatHutan(scene, T1, T2) {
  const R = rng(41), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), tr = [], fo = [];
  const taruh = (x, y, z, s, sy = s) => fo.push(m4.clone().compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(R() * .5, R() * 6.3, R() * .5)), new THREE.Vector3(s, sy, s)));
  for (let i = 0; i < 74; i++) {
    const s = R() < .66 ? -1 : 1, z = s * ((s < 0 ? 360 : 760) + R() ** 1.3 * 2100), x = (i + R()) * WRAP / 74, r = 30 + R() * 34, top = 150 + R() * 460;
    tr.push(m4.clone().compose(new THREE.Vector3(x, top - 900, z), q.setFromEuler(e.set((R() - .5) * .1, R() * 6, (R() - .5) * .1)), new THREE.Vector3(r, 1900, r)));
    for (let k = 0; k < 6; k++) { const a = R() * 6.28, d = 40 + R() * 150, S = 125 + R() * 95; taruh(x + Math.cos(a) * d, top + (R() - .62) * 380, z + Math.sin(a) * d * .8, S, S * .85); }
  }
  for (let i = 0; i < 230; i++) { const S = 200 + R() * 130; taruh(R() * WRAP, -520 - R() * 190, -2600 + R() * 4600, S, S * .7); }
  const daun = new THREE.InstancedMesh(rumpun(3, 330), toon('#62b063', '#2c6c66', { wrap: WRAP, sisi: THREE.DoubleSide, tepi: 1, rim: 0, goyang: 3, kabusMula: 620, kabusAkhir: 3300 }), fo.length); fo.forEach((m, i) => daun.setMatrixAt(i, m));
  const bg = new THREE.CylinderGeometry(.55, 1.25, 1, 9, 6); { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .1 * Math.sin(a * 4 + p.getY(i) * 9); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } bg.computeVertexNormals(); }
  const batang = new THREE.InstancedMesh(bg, toon('#9a5f4d', '#48304a', { wrap: WRAP, rim: .35 }), tr.length); tr.forEach((m, i) => batang.setMatrixAt(i, m));
  const bI = new THREE.InstancedMesh(bg, dakwat(3, WRAP), tr.length); bI.instanceMatrix = batang.instanceMatrix; for (const o of [daun, batang, bI]) { o.frustumCulled = false; scene.add(o); }
  // dahan pendaratan dengan pokoknya
  const km = toon('#a8664a', '#4f3148'), ki = dakwat(3.2), dm = toon('#62b063', '#2c6c66', { sisi: THREE.DoubleSide, tepi: 1, rim: 0, goyang: 2 }), rg = rumpun(8, 330);
  for (const T of [T1, T2]) {
    const c = new THREE.CatmullRomCurve3([[-250, -150, -330], [-150, -62, -170], [-20, -28, -12], [110, -30, 26], [250, -2, 30]].map(a => new THREE.Vector3(...a))), g = new THREE.TubeGeometry(c, 40, 1, 14), p = g.attributes.position;
    for (let i = 0; i <= 40; i++) { const u = i / 40, o = c.getPointAt(u), r = 38 * (1 - u) + 7; for (let k = 0; k <= 14; k++) { const j = i * 15 + k, w = r * (1 + .07 * Math.sin(k * 2.7 + i * .6)); p.setXYZ(j, o.x + (p.getX(j) - o.x) * w, o.y + (p.getY(j) - o.y) * w, o.z + (p.getZ(j) - o.z) * w); } } g.computeVertexNormals();
    const G = new THREE.Group(); G.position.set(...T); G.add(new THREE.Mesh(g, km), new THREE.Mesh(g, ki)); const tb = new THREE.Mesh(bg, km), ti = new THREE.Mesh(bg, ki); for (const o of [tb, ti]) { o.scale.set(62, 2000, 62); o.position.set(-265, -560, -360); G.add(o); }
    for (const [x, y, z, s] of [[275, 0, 18, 46], [235, -40, -25, 40], [-300, 330, -430, 230], [-90, 260, -520, 190], [-470, 220, -400, 200]]) { const f = new THREE.Mesh(rg, dm); f.position.set(x, y, z); f.scale.set(s, s * .85, s); f.rotation.y = x; G.add(f); } G.traverse(o => o.frustumCulled = false); scene.add(G);
  }
  // langit
  const sky = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); }',
    fragmentShader: `uniform vec3 sun; uniform float gelap; varying vec3 d; void main(){ vec3 n=normalize(d); float h=n.y; vec3 c=mix(vec3(1.,.74,.44),vec3(.98,.50,.34),smoothstep(-.05,.13,h)); c=mix(c,vec3(.74,.30,.47),smoothstep(.1,.34,h)); c=mix(c,vec3(.36,.22,.53),smoothstep(.28,.6,h)); c=mix(c,vec3(.15,.15,.40),smoothstep(.52,.95,h));
      float s=dot(n,sun); c+=vec3(1.,.62,.25)*pow(max(s,0.),9.)*.2; c=mix(c,vec3(1.,.97,.82),smoothstep(.9925,.9932,s)); c+=vec3(1.,.8,.45)*pow(max(s,0.),90.)*.35; c=mix(c,c*vec3(.36,.36,.72),gelap); gl_FragColor=vec4(c,1.); }` })); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  // awan kumulus: gugusan sfera toon, mengikut kamera
  const aw = [], C = new THREE.Group(); for (let i = 0; i < 15; i++) { const a = i / 15 * 6.28 + R() * .3, D = 5200 + R() * 1300, y = 700 + R() * 2700, w = 380 + R() * 500; for (let k = 0; k < 13; k++) { const u = k / 12 * 2 - 1, r = w * (.2 + .34 * (1 - u * u)) * (.7 + R() * .5); aw.push(m4.clone().compose(new THREE.Vector3(Math.cos(a) * D - Math.sin(a) * u * w * 1.5, y + R() * r * .45, Math.sin(a) * D + Math.cos(a) * u * w * 1.5), q.identity(), new THREE.Vector3(r, r * .62, r))); } }
  const am = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 N,P; void main(){ vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); P=w.xyz; N=normalize(position*vec3(1.,1.5,1.)); gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'uniform vec3 sun; uniform float gelap; varying vec3 N,P; void main(){ vec3 n=normalize(N); float l=dot(n,normalize(sun*.5+vec3(0.,1.,0.)))-.0; vec3 c=mix(vec3(.72,.36,.50),vec3(.98,.62,.50),smoothstep(-.12,-.08,l)); c=mix(c,vec3(1.,.87,.68),smoothstep(.36,.4,l)); c=mix(c,c*vec3(.36,.36,.72),gelap); gl_FragColor=vec4(c,1.); }' }), aw.length); aw.forEach((m, i) => am.setMatrixAt(i, m)); am.frustumCulled = false; C.add(am); scene.add(C);
  // daun terbang dibalut dalam kotak sekeliling kamera
  const nL = 230, lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute([1, -1].flatMap(s => { const o = [[-1.1, 0], [-.7, .3], [-.25, .46], [.2, .42], [.65, .2], [1.1, 0]]; return o.slice(0, -1).flatMap((p, i) => { const q = o[i + 1]; return [p[0], 0, 0, p[0], p[1] * .35, p[1] * s, q[0], q[1] * .35, q[1] * s, p[0], 0, 0, q[0], q[1] * .35, q[1] * s, q[0], 0, 0]; }); }), 3)); const ld = new THREE.InstancedBufferGeometry(); ld.setAttribute('position', lg.attributes.position); ld.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(nL * 4).map(() => R()), 4)); ld.instanceCount = nL;
  const lm = new THREE.Mesh(ld, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: `attribute vec4 a; uniform float t,v; varying vec3 c; varying vec3 P; mat3 rx(float s){ float k=cos(s); s=sin(s); return mat3(1.,0.,0.,0.,k,s,0.,-s,k);} mat3 rz(float s){ float k=cos(s); s=sin(s); return mat3(k,s,0.,-s,k,0.,0.,0.,1.);}
      void main(){ vec3 L=vec3(1700.,1000.,1100.), o=vec3(a.x*1700.,a.y*1000.-t*70.,a.z*1100.+sin(t*3.+a.w*40.)*22.); vec3 w=mod(o-cameraPosition+L*.5,L)-L*.5+cameraPosition; vec3 p=rz(t*(5.+a.w*7.)+a.x*40.)*rx(t*(6.+a.y*6.)+a.z*40.)*position*(6.+a.w*6.); p.x*=1.+v*.00045; float h=fract(a.w*7.3); c=h<.45?vec3(.33,.62,.35):h<.75?vec3(.72,.78,.32):vec3(1.,.62,.22); w+=p; P=w; float z=-(viewMatrix*vec4(w,1.)).z; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); if(z<45.) gl_Position=vec4(2.,2.,2.,1.); }`,
    fragmentShader: `${KABUS} varying vec3 c; varying vec3 P; void main(){ vec3 n=normalize(cross(dFdx(P),dFdy(P))); gl_FragColor=vec4(kabus(c*(abs(n.y)>.45?1.12:.72),P,500.,2600.),1.); }` })); lm.frustumCulled = false; scene.add(lm);
  return { kemas(cam) { C.position.set(cam.position.x, cam.position.y * .5, cam.position.z); } };
}
