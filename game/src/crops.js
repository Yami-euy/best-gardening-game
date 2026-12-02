// Data tanaman dan musim untuk Kebun Senja.
// Semua angka permainan tinggal di sini: harga benih, lama tumbuh,
// harga jual, dan musim favorit tiap tanaman.

export const CROP_ORDER = ['bayam', 'tomat', 'cabai', 'wortel', 'jagung', 'labu'];

export const CROPS = {
  bayam: {
    name: 'Bayam', days: 1, seed: 3, sell: 8, season: 'any',
    fruit: '#7ed957', leaf: '#2f9e44', stem: '#2b8a3e',
    blurb: 'Tumbuh 1 hari, cocok untuk panen cepat.',
  },
  tomat: {
    name: 'Tomat', days: 2, seed: 8, sell: 20, season: 'pancaroba',
    fruit: '#e5484d', leaf: '#2f9e44', stem: '#2b8a3e',
    blurb: 'Buah merah bulat, laku di musim pancaroba.',
  },
  cabai: {
    name: 'Cabai', days: 3, seed: 10, sell: 28, season: 'hujan',
    fruit: '#d90429', leaf: '#2f9e44', stem: '#2b8a3e',
    blurb: 'Pedasnya dicari saat hujan turun.',
  },
  wortel: {
    name: 'Wortel', days: 4, seed: 15, sell: 45, season: 'kemarau',
    fruit: '#f48c06', leaf: '#43aa4b', stem: '#2b8a3e',
    blurb: 'Akar oranye manis, rajin di musim kemarau.',
  },
  jagung: {
    name: 'Jagung', days: 5, seed: 20, sell: 65, season: 'kemarau',
    fruit: '#ffd60a', leaf: '#2f9e44', stem: '#40916c',
    blurb: 'Tongkol kuning tinggi, panen besar.',
  },
  labu: {
    name: 'Labu', days: 6, seed: 30, sell: 100, season: 'hujan',
    fruit: '#f48c06', leaf: '#2f9e44', stem: '#2b8a3e',
    blurb: 'Buah raksasa, harga tertinggi di kebun.',
  },
};

// Satu tahun kebun = 28 hari, empat musim @ 7 hari.
export const SEASONS = [
  {
    id: 'kemarau', name: 'Kemarau', days: 7,
    sky: ['#ff9e5e', '#ffd166', '#fff3b0'],
    soil: '#8a5a3b', note: 'Tanah cepat kering, siram tiap hari.',
  },
  {
    id: 'pancaroba', name: 'Pancaroba', days: 7,
    sky: ['#ffb26b', '#ffc9a3', '#ffe8c2'],
    soil: '#7d5138', note: 'Gulma tumbuh subur, rajin mencabut.',
  },
  {
    id: 'hujan', name: 'Hujan', days: 7,
    sky: ['#7d8fc4', '#9db1d6', '#c3d0e8'],
    soil: '#6b4a34', note: 'Hujan menyiram semua bedengan.',
  },
  {
    id: 'pancaroba', name: 'Pancaroba', days: 7,
    sky: ['#ffb26b', '#ffc9a3', '#ffe8c2'],
    soil: '#7d5138', note: 'Gulma tumbuh subur, rajin mencabut.',
  },
];

export const YEAR_DAYS = 28;
export const SEASON_DAYS = 7;

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / SEASON_DAYS) % SEASONS.length];
}

// Harga jual satu hasil panen, dengan bonus musim favorit (+50%).
export function sellPrice(cropId, seasonId) {
  const crop = CROPS[cropId];
  if (!crop) return 0;
  if (crop.season !== 'any' && crop.season === seasonId) {
    return Math.round(crop.sell * 1.5);
  }
  return crop.sell;
}
