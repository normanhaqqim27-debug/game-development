# Lorong Satay

Animasi menegak 1080×1920, 30 fps, 15 saat: `lorong-satay.mp4`.

- `cerita.json`: dialog, masa dan pecahan baris sari kata
- `lorong.js`: lorong 3D dan lapisan berlukis
- `watak.js`: Mia, Oyen dan cahaya sisi
- `babak.js`: kamera, lakonan, sari kata (`SELAMAT` = zon selamat)
- `audio.py`: muzik, ambien dan adunan suara (perlu numpy dan ffmpeg)

Bina semula (perlu Playwright): `npm install && npm run bina`. Bingkai ujian dengan panduan zon: `node render.mjs --uji 3,9.6 --zon`.
Suara dijana dengan ElevenLabs; fon Baloo 2 (OFL).
