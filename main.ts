// Entry point Kebun Senja untuk make.fun harness program/v1.
// Tugasnya: salin game/ + screenshots/ ke folder keluaran, lalu minta
// dossier ke vendor/makefun-game.ts. Kalau dossier menolak, laporkan
// ringkas kenapa dan keluar dengan kode 1.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(repoRoot, 'out');

function listImages(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => /\.(png|jpe?g)$/i.test(name))
    .sort();
}

function humanBytes(n) {
  return n >= 1024 * 1024 ? `${(n / (1024 * 1024)).toFixed(2)} MiB` : `${Math.round(n / 1024)} KiB`;
}

function failReport(error) {
  console.error(`\nDossier ditolak: ${error.code ?? 'unknown'} — ${error.message}`);
  const shots = listImages(join(repoRoot, 'screenshots'));
  console.error(`\nScreenshot di repo (${shots.length}):`);
  for (const name of shots) {
    const size = statSync(join(repoRoot, 'screenshots', name)).size;
    console.error(`  ${name}: ${humanBytes(size)}`);
  }
  console.error('\nPerbaiki file di atas, lalu jalankan lagi: node main.ts');
  process.exit(1);
}

function main() {
  const shots = listImages(join(repoRoot, 'screenshots'));
  if (shots.length === 0) {
    console.error('Tidak ada screenshot di screenshots/ — ambil dulu dari game yang jalan.');
    process.exit(1);
  }

  // /output di grader adalah mount point milik root: jangan pernah
  // rmSync/mkdir/chmod dir itu sendiri (EACCES, exit 1). /output mulai
  // kosong, jadi bersihkan hanya isinya; buat dirnya hanya kalau belum ada.
  if (existsSync(outDir)) {
    for (const entry of readdirSync(outDir)) {
      rmSync(join(outDir, entry), { recursive: true, force: true });
    }
  } else {
    mkdirSync(outDir, { recursive: true });
  }
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

  // Cap dari deskripsi bounty: game ≤993 file / 48 MiB, index ≤1 MiB,
  // 3–4 screenshot @ ≤256 KiB, sisi panjang ≤1280, sisi pendek ≥480.
  const caps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 256 * 1024 },
    game_max_files: 993,
    game_max_bytes: 48 * 1024 * 1024,
    game_path_max_bytes: 1000,
  };

  const bytes = buildDossier(outDir, caps);
  const sha = createHash('sha256').update(bytes).digest('hex');
  writeFileSync(join(outDir, 'dossier.json'), bytes);
  writeFileSync(
    join(outDir, 'dossier.meta.json'),
    `${JSON.stringify({ sha256: sha, files: 1 + shots.length, screenshots: shots }, null, 2)}\n`,
  );
  // cpSync mempertahankan mode sumber (0444/0555 di repo read-only);
  // grader minta file 0644, dir 0755 — normalkan semua isi outDir.
  // (Hanya isi di dalamnya, bukan outDir itu sendiri.)
  (function normalize(dir) {
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) {
        chmodSync(path, 0o755);
        normalize(path);
      } else {
        chmodSync(path, 0o644);
      }
    }
  })(outDir);
  console.log(`OK — dossier ${sha.slice(0, 12)}… (${bytes.length} byte, ${shots.length} screenshot)`);
}

try {
  main();
} catch (error) {
  if (error instanceof DossierError) failReport(error);
  throw error;
}
