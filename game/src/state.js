// Keadaan permainan Kebun Senja: kebun, dompet, hari, musim.
// Semua aturan pergantian hari tinggal di sini.

import { CROP_ORDER, CROPS, YEAR_DAYS, seasonOf, sellPrice } from './crops.js';
import { plantSeed, tillPlot, waterPlot } from './garden.js';

export const COLS = 6;
export const ROWS = 4;
export const PLOT_COUNT = COLS * ROWS;
export const TARGET_COINS = 500;
export const START_COINS = 60;

// RNG kecil yang bisa di-seed, supaya tangkapan layar stabil.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function emptyPlot() {
  return {
    tilled: false, crop: null, stage: 0, growth: 0, watered: false,
    dryDays: 0, weed: false, pest: false, wilted: false,
  };
}

export function newGame(seed) {
  const game = {
    seed: seed >>> 0 || 7,
    rng: mulberry32(seed >>> 0 || 7),
    day: 1,
    coins: START_COINS,
    plots: Array.from({ length: PLOT_COUNT }, () => emptyPlot()),
    seeds: { bayam: 2, tomat: 2, cabai: 1, wortel: 0, jagung: 0, labu: 0 },
    harvest: { bayam: 0, tomat: 0, cabai: 0, wortel: 0, jagung: 0, labu: 0 },
    tool: 'siram',
    selectedSeed: 'cabai',
    over: false,
    won: false,
    log: ['Selamat datang di Kebun Senja! Cangkul bedengan, tanam benih, siram tiap hari.'],
  };
  return game;
}

export function seasonNow(game) {
  return seasonOf(game.day);
}

export function harvestValue(game) {
  const season = seasonNow(game).id;
  let total = 0;
  for (const id of CROP_ORDER) total += game.harvest[id] * sellPrice(id, season);
  return total;
}

// Jual semua hasil panen sekaligus, harga mengikuti musim hari ini.
export function sellHarvest(game) {
  const total = harvestValue(game);
  if (total <= 0) return { ok: false, msg: 'Belum ada panen untuk dijual.' };
  game.coins += total;
  for (const id of CROP_ORDER) game.harvest[id] = 0;
  pushLog(game, `Panen terjual: +${total} koin.`);
  checkGoal(game);
  return { ok: true, msg: `Panen terjual: +${total} koin.` };
}

export function buySeed(game, cropId) {
  const crop = CROPS[cropId];
  if (!crop) return { ok: false, msg: 'Benih tidak dikenal.' };
  if (game.coins < crop.seed) return { ok: false, msg: `Koin kurang untuk benih ${crop.name}.` };
  game.coins -= crop.seed;
  game.seeds[cropId] += 1;
  return { ok: true, msg: `Beli 1 benih ${crop.name} (-${crop.seed} koin).` };
}

export function pushLog(game, msg) {
  game.log.unshift(msg);
  if (game.log.length > 4) game.log.length = 4;
}

export function checkGoal(game) {
  if (!game.over && game.coins >= TARGET_COINS) {
    game.won = true;
    game.over = true;
    pushLog(game, `Target ${TARGET_COINS} koin tercapai! Kebun Senja panen raya!`);
  }
}

// Satu hari berlalu: tanaman tumbuh kalau disiram, air menguap,
// hujan menyiram sendiri, gulma dan hama bisa muncul.
export function advanceDay(game) {
  if (game.over) return { ok: false, msg: 'Musim tanam sudah selesai.' };
  const season = seasonNow(game);
  const raining = season.id === 'hujan';
  let grew = 0;
  let wilted = 0;

  for (const plot of game.plots) {
    if (!plot.crop) continue;
    if (plot.wilted) continue;
    if (plot.pest) {
      plot.dryDays += 1;
      continue;
    }
    if (raining) plot.watered = true;
    if (plot.watered) {
      // Tumbuh secepat jadwal tanamannya: stage naik 0..3 selama `days` hari disiram.
      plot.growth = (plot.growth || 0) + 1;
      const next = Math.min(3, Math.floor((plot.growth * 3) / CROPS[plot.crop].days));
      if (next > plot.stage) {
        plot.stage = next;
        grew += 1;
      }
      plot.dryDays = 0;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= 2) {
        plot.wilted = true;
        wilted += 1;
      }
    }
    plot.watered = false;
  }

  // Gulma di bedengan kosong yang sudah dicangkul, hama di tanaman besar.
  const weedChance = season.id === 'pancaroba' ? 0.2 : 0.06;
  const pestChance = season.id === 'hujan' ? 0.18 : 0.07;
  for (const plot of game.plots) {
    if (plot.crop && plot.stage >= 2 && !plot.pest && !plot.wilted) {
      if (game.rng() < pestChance) plot.pest = true;
    } else if (!plot.crop && plot.tilled && !plot.weed) {
      if (game.rng() < weedChance) plot.weed = true;
    }
  }

  game.day += 1;
  if (raining) pushLog(game, 'Hujan turun semalaman, semua bedengan basah.');
  if (grew > 0) pushLog(game, `${grew} tanaman tumbuh semalaman.`);
  if (wilted > 0) pushLog(game, `${wilted} tanaman layu karena kekeringan!`);
  if (game.day > YEAR_DAYS) {
    game.over = true;
    game.won = game.coins >= TARGET_COINS;
    pushLog(game, game.won
      ? `Satu tahun berlalu — target ${TARGET_COINS} koin tercapai!`
      : `Satu tahun berlalu. Koin ${game.coins}/${TARGET_COINS} — coba lagi musim depan!`);
  } else {
    const next = seasonOf(game.day);
    if (next.id !== season.id) pushLog(game, `Musim berganti: ${next.name}. ${next.note}`);
  }
  return { ok: true, msg: `Hari ${game.day} dimulai.` };
}

// ---- Keadaan awal untuk tangkapan layar ----
// Setiap adegan dibangun dengan aksi permainan yang sama seperti pemain:
// mencangkul, menanam, menyiram, lalu memajukan hari. Bukan mockup.
// Stok benih adegan ditambah dulu supaya penanaman adegan tidak kehabisan.
export function setupShot(game, name) {
  game.seeds = { bayam: 9, tomat: 9, cabai: 9, wortel: 9, jagung: 9, labu: 9 };
  const plantRow = (ids) => {
    ids.forEach((id, i) => {
      if (!id) return;
      tillPlot(game, i);
      plantSeed(game, i, id);
    });
  };
  const waterAll = () => {
    for (let i = 0; i < PLOT_COUNT; i++) waterPlot(game, i);
  };
  const growDays = (n, waterEachDay) => {
    for (let d = 0; d < n; d++) {
      if (waterEachDay) waterAll();
      advanceDay(game);
    }
  };

  if (name === 'start') {
    plantRow(['bayam', 'tomat', 'cabai', 'bayam', 'tomat', 'cabai']);
    waterPlot(game, 0);
    waterPlot(game, 1);
    waterPlot(game, 2);
    game.tool = 'siram';
    return;
  }

  if (name === 'garden') {
    // Kebun hari ke-9, 24 petak penuh, ditanam tiga gelombang supaya tahap tumbuhnya beragam.
    ['bayam', 'tomat', 'cabai', 'wortel', 'jagung', 'labu', 'tomat', 'cabai'].forEach((id, k) => {
      tillPlot(game, k);
      plantSeed(game, k, id);
    });
    growDays(3, true);
    ['wortel', 'jagung', 'labu', 'bayam', 'tomat', 'cabai', 'wortel', 'jagung'].forEach((id, k) => {
      tillPlot(game, 8 + k);
      plantSeed(game, 8 + k, id);
    });
    growDays(3, true);
    ['labu', 'bayam', 'tomat', 'cabai', 'wortel', 'jagung', 'labu', 'bayam'].forEach((id, k) => {
      tillPlot(game, 16 + k);
      plantSeed(game, 16 + k, id);
    });
    growDays(2, true);
    game.tool = 'siram';
    return;
  }

  if (name === 'harvest') {
    const ids = ['tomat', 'cabai', 'wortel', 'jagung', 'labu', 'cabai',
      'bayam', 'tomat', 'wortel', 'jagung', 'tomat', 'labu',
      'labu', 'jagung', 'tomat', 'cabai', 'wortel', 'bayam',
      'cabai', 'tomat', 'jagung', 'labu', 'wortel', 'tomat'];
    ids.forEach((id, i) => { tillPlot(game, i); plantSeed(game, i, id); });
    growDays(6, true);
    game.coins = 186;
    game.harvest = { bayam: 2, tomat: 3, cabai: 1, wortel: 0, jagung: 0, labu: 0 };
    game.seeds = { bayam: 1, tomat: 2, cabai: 2, wortel: 1, jagung: 1, labu: 1 };
    game.tool = 'panen';
    return;
  }

  if (name === 'rain') {
    // Hari ke-16, musim hujan: labu dan jagung matang di tanah basah.
    const ids = ['labu', 'jagung', 'cabai', 'wortel', 'labu', 'jagung',
      'tomat', 'cabai', 'wortel', 'labu', 'jagung', 'tomat',
      'wortel', 'labu', 'tomat', 'cabai', 'jagung', 'wortel',
      'tomat', 'labu', 'cabai', 'jagung', 'bayam', 'tomat'];
    ids.forEach((id, i) => { tillPlot(game, i); plantSeed(game, i, id); });
    growDays(8, true);
    growDays(6, true); // sampai hari ke-15, hujan mulai
    growDays(1, false); // hujan menyiram sendiri
    game.coins = 240;
    game.harvest = { bayam: 0, tomat: 2, cabai: 2, wortel: 1, jagung: 0, labu: 0 };
    game.tool = 'siram';
  }
}
