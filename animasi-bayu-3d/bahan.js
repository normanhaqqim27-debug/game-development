// Bahan toon: teduhan dua tona, cahaya sisi matahari, pantulan biru tenaga, kabus senja dan garis dakwat.
import * as THREE from 'three';
export const U = { sun: { value: new THREE.Vector3(-1, .2, 0) }, key: { value: new THREE.Vector3(0, 1, 0) }, palm: { value: new THREE.Vector3() }, q: { value: 0 }, t: { value: 0 }, cx: { value: 0 }, v: { value: 0 }, gelap: { value: 0 }, px: { value: .001 } };
const c3 = h => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
// kedudukan dunia; WRAP = objek hutan berulang di sekeliling watak
const DUNIA = `
uniform float cx; 
vec4 dunia(vec3 p){ vec4 w=vec4(p,1.);
#ifdef USE_INSTANCING
  w=instanceMatrix*w;
  #ifdef WRAP
    float ox=instanceMatrix[3][0]; w.x+=mod(ox-cx+WRAP*.5,WRAP)-WRAP*.5+cx-ox;
  #endif
#endif
  return modelMatrix*w; }
mat3 putar(){ mat3 m=mat3(modelMatrix);
#ifdef USE_INSTANCING
  m=m*mat3(instanceMatrix);
#endif
  return m; }`;
export const KABUS = `
uniform vec3 sun; uniform float gelap;
vec3 kabus(vec3 c, vec3 P, float mula, float akhir){ vec3 d=P-cameraPosition; float r=length(d); d/=r; float s=pow(max(dot(d,sun),0.),3.);
  vec3 f=mix(vec3(.60,.33,.50),vec3(1.,.66,.40),clamp(s+.25-d.y*.6,0.,1.)); c=mix(c,f,smoothstep(mula,akhir,r)*.86); return mix(c,c*vec3(.34,.36,.72),gelap); }`;
export function toon(base, shade, { kuilt = 0, wrap = 0, map = null, kabusMula = 700, kabusAkhir = 3600, rim = 1, sisi = THREE.FrontSide, tepi = 0, goyang = 0 } = {}) {
  return new THREE.ShaderMaterial({
    side: sisi, defines: { ...(wrap ? { WRAP: wrap.toFixed(1) } : {}), ...(map ? { MUKA: 1 } : {}), ...(kuilt ? { KUILT: 1 } : {}), ...(tepi ? { DAUN: 1 } : {}) },
    uniforms: { ...U, A: { value: c3(base) }, B: { value: c3(shade) }, map: { value: map }, fm: { value: kabusMula }, fa: { value: kabusAkhir }, rk: { value: rim }, gy: { value: goyang } },
    vertexShader: `${DUNIA} uniform float t,gy; varying vec3 N,P,O; varying float acak;
      void main(){ O=position; vec4 w=dunia(position); N=normalize(putar()*normal);
      #ifdef USE_INSTANCING
        acak=fract(sin(instanceMatrix[3][0]*.37+instanceMatrix[3][2]*.11)*43758.5);
      #else
        acak=.5;
      #endif
      w.xyz+=gy*vec3(sin(t*5.+w.y*.03+w.z*.02),cos(t*6.+w.x*.03),0.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `${KABUS} uniform vec3 A,B,key,palm; uniform float q,fm,fa,rk; uniform sampler2D map; varying vec3 N,P,O; varying float acak;
      void main(){ vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.), V=normalize(cameraPosition-P);
      #ifdef DAUN
        n=normalize(N);
      #endif
      float l=dot(n,key); vec3 a=A;
      #ifdef MUKA
        l=min(l+.62,.8);
      #endif
      #ifdef KUILT
        float d1=abs(fract((O.y+O.x*1.05+O.z*.4)/17.)-.5), d2=abs(fract((O.y-O.x*1.05-O.z*.4)/17.)-.5), w=fwidth(O.y)/17.; a*=mix(.52,1.,smoothstep(.035,.035+w*1.5,min(d1,d2)));
      #endif
      vec3 c=mix(B*(a/A),a,smoothstep(.02,.05,l));
      #ifdef DAUN
        c=mix(B*.62,B,smoothstep(-.42,-.38,l)); c=mix(c,A,smoothstep(.12,.16,l)); c=mix(c,A*1.25+vec3(.1,.07,0.),smoothstep(.62,.66,l)); c*=.86+.28*acak;
        c=mix(c,vec3(1.,.70,.28),smoothstep(.50,.56,dot(n,normalize(sun+vec3(0.,.75,0.))))*.75);
      #else
        c=mix(c,a*1.12+.05,smoothstep(.86,.88,l)*.6);
      #endif
      #ifdef MUKA
        vec4 m=texture2D(map,vec2(O.z/62.+.5,O.y/62.+.5)); c=mix(c,m.rgb,m.a*step(4.,O.x));
      #endif
      float f=1.-max(dot(n,V),0.), s=dot(n,normalize(sun+vec3(0.,.35,0.)));
      c=mix(c,vec3(1.,.74,.34),smoothstep(.60,.66,f)*smoothstep(.12,.2,s)*rk);
      vec3 D=palm-P; float r=length(D); float b=q*smoothstep(105.,6.,r)*(.35+.65*smoothstep(-.05,.1,dot(n,D/r))); c=mix(c,c*vec3(.5,.8,1.)+vec3(.12,.42,.95)*.5,clamp(b,0.,.72));
      gl_FragColor=vec4(kabus(c,P,fm,fa),1.); }`,
  });
}
// kulit terbalik: ketebalan malar dalam piksel
export const dakwat = (w = 2.6, wrap = 0) => new THREE.ShaderMaterial({
  side: THREE.BackSide, defines: wrap ? { WRAP: wrap.toFixed(1) } : {}, uniforms: { ...U, w: { value: w } },
  vertexShader: `${DUNIA} uniform float w,px; varying vec3 P; void main(){ vec4 p=dunia(position); vec3 n=normalize(putar()*normal); float z=-(viewMatrix*p).z; p.xyz+=n*min(w*px*pow(max(z,1.),.8)*7.,w*1.3); P=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`,
  fragmentShader: `${KABUS} varying vec3 P; void main(){ gl_FragColor=vec4(kabus(vec3(.10,.065,.16),P,900.,3600.),1.); }`,
});
