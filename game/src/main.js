// Titik masuk Kebun Senja: bangun keadaan, sambung HUD, putar animasi.
// Parameter URL: ?seed=N (angka acak), ?shot=start|garden|harvest|rain
// (adegan siap untuk tangkapan layar, dibangun lewat aksi permainan asli).

import { CROP_ORDER, CROPS, SEASONS, YEAR_DAYS, sellPrice } from './crops.js';
import { advanceDay, buySeed, checkGoal, harvestValue, newGame, seasonNow, sellHarvest, setupShot, TARGET_COINS } from './state.js';
import { drawScene } from './render.js';
import { attachInput, TOOL_KEYS } from './input.js';
import { sfx } from './sound.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '7');
const game = newGame(seed);
if (params.get('shot')) setupShot(game, params.get('shot'));

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const ui = { hoverPlot: -1, mouseX: 0, mouseY: 0, mouseInside: false, drops: [] };

const TOOLS = [
  { id: 'cangkul', name: 'Cangkul', icon: '⛏️', hint: 'Siapkan bedengan' },
  { id: 'benih', name: 'Benih', icon: '🌱', hint: 'Tanam benih terpilih' },
  { id: 'siram', name: 'Siram', icon: '🚿', hint: 'Siram tanaman' },
  { id: 'panen', name: 'Panen', icon: '🧺', hint: 'Petik yang matang' },
  { id: 'cabut', name: 'Cabut', icon: '🌿', hint: 'Usir gulma & hama' },
];

function el(id) { return document.getElementById(id); }

function buildToolbar() {
  const bar = el('tools');
  bar.innerHTML = '';
  for (const [index, tool] of TOOLS.entries()) {
    const btn = document.createElement('button');
    btn.className = 'tool';
    btn.dataset.tool = tool.id;
    btn.title = `${tool.hint} (tombol ${index + 1})`;
    btn.innerHTML = `<span class="tool-icon">${tool.icon}</span><span>${tool.name}</span><kbd>${index + 1}</kbd>`;
    btn.addEventListener('click', () => { game.tool = tool.id; refresh(); });
    bar.appendChild(btn);
  }
}

function buildShop() {
  const shop = el('shop');
  shop.innerHTML = '';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const btn = document.createElement('button');
    btn.className = 'seed';
    btn.dataset.seed = id;
    btn.title = `${crop.blurb} Panen ${crop.days} hari, jual ${crop.sell} koin.`;
    btn.innerHTML = `<b>${crop.name}</b><span class="seed-price">${crop.seed} koin</span><span class="seed-owned">punya ${game.seeds[id]}</span>`;
    btn.addEventListener('click', () => {
      const res = buySeed(game, id);
      if (res.ok) { game.selectedSeed = id; game.tool = 'benih'; sfx.coin(); }
      else sfx.error();
      refresh();
    });
    shop.appendChild(btn);
  }
}

function refresh() {
  const season = seasonNow(game);
  el('hud-day').textContent = `Hari ${Math.min(game.day, YEAR_DAYS)} / ${YEAR_DAYS}`;
  el('hud-season').textContent = `☀️ ${season.name}`;
  el('hud-season').title = season.note;
  el('hud-coins').textContent = `🪙 ${game.coins}`;
  el('hud-goal').textContent = `Target ${TARGET_COINS} koin`;
  el('goal-fill').style.width = `${Math.min(100, (game.coins / TARGET_COINS) * 100)}%`;
  el('goal-text').textContent = `${game.coins} / ${TARGET_COINS} koin`;

  for (const btn of document.querySelectorAll('.tool')) {
    btn.classList.toggle('active', btn.dataset.tool === game.tool);
  }
  for (const btn of document.querySelectorAll('.seed')) {
    btn.classList.toggle('selected', btn.dataset.seed === game.selectedSeed && game.tool === 'benih');
    btn.querySelector('.seed-owned').textContent = `punya ${game.seeds[btn.dataset.seed]}`;
  }

  // Kalender musim 28 hari: baris = musim, kolom = hari dalam musim.
  const cal = el('calendar');
  cal.innerHTML = '';
  for (let d = 1; d <= YEAR_DAYS; d++) {
    const s = SEASONS[Math.floor((d - 1) / 7) % SEASONS.length];
    const cell = document.createElement('div');
    cell.className = `cal-day season-${s.id}${d === game.day ? ' today' : ''}${d < game.day ? ' past' : ''}`;
    cell.textContent = d;
    cell.title = `Hari ${d} — ${s.name}`;
    cal.appendChild(cell);
  }
  el('cal-note').textContent = `${season.name}: ${season.note}`;

  // Inventaris: benih yang dimiliki + hasil panen + nilai jual.
  const inv = el('inventory');
  inv.innerHTML = '';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const row = document.createElement('div');
    row.className = 'inv-row';
    row.innerHTML = `<span>${crop.name}</span><span>benih ${game.seeds[id]}</span><span>panen ${game.harvest[id]} × ${sellPrice(id, season.id)}</span>`;
    inv.appendChild(row);
  }
  const value = harvestValue(game);
  el('sell-value').textContent = value > 0 ? `Jual semua panen (+${value} koin)` : 'Belum ada panen';
  el('btn-sell').disabled = value <= 0;
  el('btn-next-day').disabled = game.over;

  el('log').innerHTML = game.log.map((m) => `<div>• ${m}</div>`).join('');

  const banner = el('banner');
  if (game.over) {
    banner.hidden = false;
    banner.innerHTML = game.won
      ? `<b>🎉 Panen raya!</b> Kamu mencapai ${TARGET_COINS} koin di Kebun Senja. <button id="btn-again">Main lagi</button>`
      : `<b>🌇 Satu tahun berlalu.</b> Koin ${game.coins}/${TARGET_COINS}. <button id="btn-again">Coba musim baru</button>`;
    el('btn-again')?.addEventListener('click', () => location.reload());
  } else {
    banner.hidden = true;
  }
}

el('btn-next-day').addEventListener('click', () => {
  const res = advanceDay(game);
  if (res.ok) sfx.day();
  refresh();
});

el('btn-sell').addEventListener('click', () => {
  const res = sellHarvest(game);
  if (res.ok) sfx.coin();
  else sfx.error();
  refresh();
});

buildToolbar();
buildShop();
attachInput(canvas, game, ui, refresh);
refresh();
checkGoal(game);

function resize() {
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  canvas.width = Math.round(canvas.clientWidth * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const d of ui.drops) {
    d.y += d.vy * dt;
    d.life -= dt;
  }
  ui.drops = ui.drops.filter((d) => d.life > 0);
  drawScene(ctx, game, ui, canvas.clientWidth, canvas.clientHeight, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Untuk play-test otomatis: keadaan permainan bisa dibaca dari konsol.
window.__kebun = { game, params };
