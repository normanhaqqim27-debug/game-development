// node render.mjs            -> bayu-3d.mp4 (1080x1920, 60fps)
// node render.mjs --uji 1,4  -> bingkai ujian dalam uji/
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module'; import { execSync, execFileSync } from 'node:child_process';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = req(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
const D = import.meta.dirname, A = process.argv, FPS = 60, DUR = 8;
const srv = http.createServer((q, r) => { const f = path.join(D, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(D) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html' }[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r));
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const buka = async () => { const p = await b.newPage(); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 1500))); p.on('pageerror', e => { console.error(e); process.exit(1); }); await p.goto(`http://127.0.0.1:${srv.address().port}/bayu-3d.html?render`); await p.waitForFunction('window.sedia'); return p; };
const ambil = async (p, t, f) => { const u = await p.evaluate(t => { lakar(t); return document.getElementById('c').toDataURL('image/jpeg', .95); }, t); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); };
const uji = A.includes('--uji'), dir = D + (uji ? '/uji' : '/bingkai'); fs.mkdirSync(dir, { recursive: true });
const kerja = uji ? A[A.indexOf('--uji') + 1].split(',').map(t => [+t, `${dir}/${t}.jpg`]) : Array.from({ length: FPS * DUR }, (_, n) => [n / FPS, `${dir}/${String(n).padStart(4, '0')}.jpg`]);
let i = 0; const t0 = Date.now(), M = kerja.length;
await Promise.all([0, 1, 2, 3].map(async () => { const p = await buka(); while (i < M) { const k = i++; await ambil(p, ...kerja[k]); if (k % 60 === 59) console.log(k + 1, '/', M, ((Date.now() - t0) / 1000 | 0) + 's'); } }));
console.log(M, 'bingkai', (Date.now() - t0) / 1000, 's'); await b.close(); srv.close();
if (!uji) { execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', FPS, '-i', dir + '/%04d.jpg', '-i', D + '/../animasi-bayu/audio.wav', '-t', DUR, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', D + '/bayu-3d.mp4']); fs.rmSync(dir, { recursive: true }); }
