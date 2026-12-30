// node render.mjs            -> lorong-satay.mp4
// node render.mjs --uji 3,8  -> bingkai ujian dalam uji/ (tambah --zon untuk panduan)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module'; import { execSync, execFileSync } from 'node:child_process';
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = req(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
const D = import.meta.dirname, A = process.argv, S = JSON.parse(fs.readFileSync(D + '/cerita.json'));
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(D, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(D) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': mime[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r));
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function buka() {
  const p = await b.newPage(); p.on('console', m => m.type() === 'error' && console.log('console:', m.text())); p.on('pageerror', e => { console.error(e); process.exit(1); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?render`); await p.waitForFunction('window.sedia', null, { timeout: 300000 }); return p;
}
const ambil = async (p, t, z, f) => { const [u, k] = await p.evaluate(([t, z]) => { lakar(t, z); return [document.getElementById('c').toDataURL('image/jpeg', .96), kotak()]; }, [t, z]); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); return k; };
if (A.includes('--uji')) {
  fs.mkdirSync(D + '/uji', { recursive: true }); const p = await buka();
  for (const t of A[A.indexOf('--uji') + 1].split(',')) console.log(t, JSON.stringify(await ambil(p, +t, A.includes('--zon'), `${D}/uji/${t}.jpg`)));
} else {
  const N = S.durasi * S.fps, dir = D + '/bingkai'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  let i = 0, max = 0, L = 1e9, R = 0;
  await Promise.all([0, 1, 2].map(async () => { const p = await buka(); while (i < N) { const n = i++; const k = await ambil(p, n / S.fps, false, `${dir}/${String(n).padStart(4, '0')}.jpg`); if (k) { max = Math.max(max, k.y + k.h); L = Math.min(L, k.x); R = Math.max(R, k.x + k.w); } if (n % 60 === 0) console.log(n, '/', N); } }));
  console.log(`Sari kata: x ${L | 0}-${R | 0}, tepi bawah maksimum y=${max} (had UI 1248)`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', S.fps, '-i', dir + '/%04d.jpg', '-i', D + '/audio.wav', '-t', S.durasi, '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', D + '/lorong-satay.mp4']);
  fs.rmSync(dir, { recursive: true });
}
await b.close(); srv.close();
