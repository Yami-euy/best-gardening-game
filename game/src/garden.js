// Aksi di bedengan: mencangkul, menanam, menyiram, memanen, mencabut.
// Setiap aksi mengembalikan {ok, msg} untuk pesan di layar.

import { CROPS } from './crops.js';

function plotAt(game, i) {
  return game.plots[i] ?? null;
}

export function tillPlot(game, i) {
  const plot = plotAt(game, i);
  if (!plot) return { ok: false, msg: 'Petak tidak ada.' };
  if (plot.tilled) return { ok: false, msg: 'Petak ini sudah dicangkul.' };
  if (plot.crop) return { ok: false, msg: 'Petak ini sudah ada tanamannya.' };
  plot.tilled = true;
  plot.weed = false;
  return { ok: true, msg: 'Bedengan dicangkul, siap ditanami.' };
}

export function plantSeed(game, i, cropId) {
  const plot = plotAt(game, i);
  const crop = CROPS[cropId];
  if (!plot || !crop) return { ok: false, msg: 'Tidak bisa menanam di sini.' };
  if (!plot.tilled) return { ok: false, msg: 'Cangkul dulu bedengannya.' };
  if (plot.crop) return { ok: false, msg: 'Petak ini sudah ditanami.' };
  if (plot.weed) return { ok: false, msg: 'Cabut gulmanya dulu.' };
  if (game.seeds[cropId] <= 0) return { ok: false, msg: `Benih ${crop.name} habis, beli dulu.` };
  game.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.stage = 0;
  plot.growth = 0;
  plot.watered = false;
  plot.dryDays = 0;
  plot.wilted = false;
  return { ok: true, msg: `Benih ${crop.name} ditanam.` };
}

export function waterPlot(game, i) {
  const plot = plotAt(game, i);
  if (!plot) return { ok: false, msg: 'Petak tidak ada.' };
  if (!plot.crop) return { ok: false, msg: 'Tidak ada tanaman untuk disiram.' };
  if (plot.wilted) return { ok: false, msg: 'Tanaman sudah layu, cabut saja.' };
  if (plot.watered) return { ok: false, msg: 'Petak ini sudah basah.' };
  plot.watered = true;
  return { ok: true, msg: 'Disiram! Tanaman akan tumbuh semalaman.' };
}

export function harvestPlot(game, i) {
  const plot = plotAt(game, i);
  if (!plot) return { ok: false, msg: 'Petak tidak ada.' };
  if (!plot.crop) return { ok: false, msg: 'Tidak ada yang bisa dipanen.' };
  if (plot.pest) return { ok: false, msg: 'Ada hama! Usir dulu dengan alat cabut.' };
  if (plot.wilted) return { ok: false, msg: 'Tanaman layu, tidak bisa dipanen.' };
  if (plot.stage < 3) return { ok: false, msg: 'Belum matang, tunggu sampai berbuah.' };
  const crop = CROPS[plot.crop];
  game.harvest[plot.crop] += 1;
  plot.crop = null;
  plot.stage = 0;
  plot.growth = 0;
  plot.watered = false;
  plot.dryDays = 0;
  plot.pest = false;
  return { ok: true, msg: `${crop.name} dipanen! Jual di panel inventaris.` };
}

// Alat cabut: menyingkirkan gulma, mengusir hama, membersihkan tanaman layu.
export function clearPlot(game, i) {
  const plot = plotAt(game, i);
  if (!plot) return { ok: false, msg: 'Petak tidak ada.' };
  if (plot.weed) {
    plot.weed = false;
    return { ok: true, msg: 'Gulma dicabut.' };
  }
  if (plot.pest) {
    plot.pest = false;
    plot.dryDays = 0;
    return { ok: true, msg: 'Hama diusir, tanaman selamat.' };
  }
  if (plot.wilted) {
    plot.crop = null;
    plot.stage = 0;
    plot.growth = 0;
    plot.wilted = false;
    plot.dryDays = 0;
    return { ok: true, msg: 'Tanaman layu dibersihkan.' };
  }
  return { ok: false, msg: 'Tidak ada yang perlu dicabut di sini.' };
}

// Satu klik pada petak, memakai alat yang sedang aktif.
export function useToolOn(game, i, cropId) {
  switch (game.tool) {
    case 'cangkul': return tillPlot(game, i);
    case 'benih': return plantSeed(game, i, cropId ?? game.selectedSeed);
    case 'siram': return waterPlot(game, i);
    case 'panen': return harvestPlot(game, i);
    case 'cabut': return clearPlot(game, i);
    default: return { ok: false, msg: 'Pilih alat dulu.' };
  }
}
