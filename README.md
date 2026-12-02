# 🌇 Kebun Senja — Make the best gardening game

[![Make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/Yami-euy/best-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/Yami-euy/best-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Kebun Senja** adalah game berkebun Indonesia yang berjalan offline di browser
desktop, dimainkan dengan keyboard + mouse. Tanam benih, siram tiap hari, panen,
jual, dan kejar **500 koin dalam 28 hari** sebelum satu tahun kebun berakhir.

## Cara main

| Alat | Fungsi |
| --- | --- |
| ⛏️ Cangkul (1) | Siapkan bedengan kosong |
| 🌱 Benih (2) | Tanam benih yang dipilih dari toko |
| 🚿 Siram (3) | Siram tanaman supaya tumbuh semalaman |
| 🧺 Panen (4) | Petik tanaman yang sudah matang |
| 🌿 Cabut (5) | Usir gulma, hama, dan bersihkan tanaman layu |

- **N** — akhiri hari. **J** — jual semua panen.
- Klik benih di toko untuk membeli (koin) sekaligus memilihnya untuk ditanam.
- Enam tanaman — bayam, tomat, cabai, wortel, jagung, labu — punya jadwal
  tumbuh, harga benih, harga jual, dan musim favorit yang berbeda. Menjual di
  musim favorit memberi bonus +50%.
- Musim berganti tiap 7 hari: **Kemarau** (tanah cepat kering),
  **Pancaroba** (gulma subur), **Hujan** (hujan menyiram semua bedengan,
  hama lebih sering), lalu Pancaroba lagi.
- Tanaman yang dua hari tidak disiram akan layu. Hama menghentikan
  pertumbuhan sampai diusir. Target: 500 koin di akhir hari ke-28.

## Menjalankan

```sh
# dari root repo — sajikan folder game/ lewat HTTP (ES module tidak jalan dari file://)
python3 -m http.server 8080 --directory game
# buka http://localhost:8080/
```

Atau jalankan `node main.ts` untuk membangun dossier make.fun ke `out/`.

## Struktur

```
main.ts                  entry point make.fun (Node 22, stdlib saja)
vendor/makefun-game.ts   vendor kit make.fun (tidak diubah)
game/
  index.html             halaman + HUD (kalender musim, inventaris, toko benih)
  src/main.js            boot, HUD, loop animasi
  src/state.js           keadaan permainan + pergantian hari + adegan screenshot
  src/crops.js           data tanaman & musim
  src/garden.js          aksi di bedengan (cangkul, tanam, siram, panen, cabut)
  src/render.js          semua gambar canvas (langit senja, tanaman, tukang kebun)
  src/input.js           mouse + keyboard + kursor alat
  src/sound.js           bunyi kecil via WebAudio
screenshots/             4 tangkapan layar asli dari game yang berjalan
```

Semua gambar digambar prosedural di canvas — tanpa aset dari luar, tanpa
pustaka. Lisensi: MIT.
