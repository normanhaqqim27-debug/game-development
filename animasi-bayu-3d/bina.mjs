// Satukan semuanya menjadi satu fail bayu-3d.html yang boleh dibuka terus.
import { build } from 'esbuild'; import fs from 'node:fs';
const D = import.meta.dirname, r = await build({ entryPoints: [D + '/utama.js'], bundle: true, minify: true, format: 'esm', write: false, nodePaths: [D + '/node_modules'] });
fs.writeFileSync(D + '/bayu-3d.html', fs.readFileSync(D + '/templat.html', 'utf8').replace('/*SKRIP*/', () => r.outputFiles[0].text.replaceAll('</script', '<\\/script')));
