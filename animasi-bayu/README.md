# Bayu

Animasi aksi 2D asli, 1080×1920, 60 fps, 8 saat: `bayu.mp4`. Watak, tenaga angin dan bunyi semuanya asli.

- `bayu.js`: rangka 3D dan lukisan sel watak
- `hutan.js`: langit, pokok dan dahan
- `babak.js`: masa, pose, kamera, tenaga, garis laju, cahaya sisi
- `audio.py`: semua bunyi disintesis (perlu numpy)

Bina semula (perlu Playwright dan ffmpeg): `python3 audio.py && node render.mjs`. Bingkai ujian: `node render.mjs --uji 1,4.4`.
