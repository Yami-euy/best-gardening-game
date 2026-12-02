// Semua gambar Kebun Senja: langit senja, bedengan, tanaman di tiap tahap,
// tukang kebun dengan kaleng siram, hujan, dan kursor alat.
// Tidak ada gambar dari luar — semua digambar prosedural di canvas.

import { COLS, ROWS, seasonNow } from './state.js';
import { CROPS } from './crops.js';

export function plotRect(W, H, i) {
  const areaX = 24;
  const areaY = 104;
  const areaW = W - 48;
  const areaH = H - 178;
  const gap = 10;
  const pw = (areaW - gap * (COLS - 1)) / COLS;
  const ph = (areaH - gap * (ROWS - 1)) / ROWS;
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  return {
    x: areaX + col * (pw + gap),
    y: areaY + row * (ph + gap),
    w: pw,
    h: ph,
  };
}

export function plotAtPoint(W, H, x, y) {
  for (let i = 0; i < COLS * ROWS; i++) {
    const r = plotRect(W, H, i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, cropId, stage, cx, baseY, s) {
  const crop = CROPS[cropId];
  if (!crop) return;
  const u = s / 100; // unit skala mengikuti lebar petak
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = Math.max(2, 3 * u);
  ctx.lineCap = 'round';

  if (stage === 0) {
    leaf(ctx, cx - 4 * u, baseY - 4 * u, 12 * u, -0.6, crop.leaf);
    leaf(ctx, cx + 4 * u, baseY - 4 * u, 12 * u, Math.PI + 0.6, crop.leaf);
    return;
  }
  // Batang + daun muda.
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - 22 * u);
  ctx.stroke();
  leaf(ctx, cx, baseY - 10 * u, 16 * u, -0.7, crop.leaf);
  leaf(ctx, cx, baseY - 16 * u, 16 * u, Math.PI + 0.7, crop.leaf);
  if (stage === 1) return;

  // Semak: rumpun daun lebih besar.
  leaf(ctx, cx - 8 * u, baseY - 22 * u, 20 * u, -0.9, crop.leaf);
  leaf(ctx, cx + 8 * u, baseY - 22 * u, 20 * u, Math.PI + 0.9, crop.leaf);
  leaf(ctx, cx, baseY - 28 * u, 20 * u, -1.4, crop.leaf);
  if (stage === 2) return;

  // Matang: buah khas tiap tanaman.
  if (cropId === 'bayam') {
    ellipse(ctx, cx - 8 * u, baseY - 26 * u, 12 * u, 8 * u, crop.fruit);
    ellipse(ctx, cx + 8 * u, baseY - 26 * u, 12 * u, 8 * u, crop.fruit);
    ellipse(ctx, cx, baseY - 32 * u, 12 * u, 8 * u, '#a3e635');
  } else if (cropId === 'tomat') {
    for (const [dx, dy] of [[-10, -26], [8, -30], [0, -20]]) {
      ellipse(ctx, cx + dx * u, baseY + dy * u, 7 * u, 7 * u, crop.fruit);
    }
  } else if (cropId === 'cabai') {
    for (const [dx, dy, a] of [[-10, -28, 0.7], [6, -32, -0.6], [12, -22, 1.1]]) {
      ctx.save();
      ctx.translate(cx + dx * u, baseY + dy * u);
      ctx.rotate(a);
      ellipse(ctx, 0, 0, 4 * u, 10 * u, crop.fruit);
      ctx.restore();
    }
  } else if (cropId === 'wortel') {
    leaf(ctx, cx - 6 * u, baseY - 30 * u, 18 * u, -1.2, crop.leaf);
    leaf(ctx, cx + 6 * u, baseY - 30 * u, 18 * u, Math.PI + 1.2, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 7 * u, baseY - 4 * u);
    ctx.lineTo(cx + 7 * u, baseY - 4 * u);
    ctx.lineTo(cx, baseY + 6 * u);
    ctx.closePath();
    ctx.fill();
  } else if (cropId === 'jagung') {
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 46 * u);
    ctx.stroke();
    leaf(ctx, cx, baseY - 30 * u, 24 * u, -0.8, crop.leaf);
    leaf(ctx, cx, baseY - 38 * u, 24 * u, Math.PI + 0.8, crop.leaf);
    ellipse(ctx, cx - 8 * u, baseY - 30 * u, 5 * u, 11 * u, crop.fruit);
    ellipse(ctx, cx + 8 * u, baseY - 36 * u, 5 * u, 11 * u, crop.fruit);
  } else if (cropId === 'labu') {
    ctx.beginPath();
    ctx.moveTo(cx - 16 * u, baseY - 2 * u);
    ctx.quadraticCurveTo(cx, baseY - 14 * u, cx + 16 * u, baseY - 2 * u);
    ctx.stroke();
    ellipse(ctx, cx, baseY - 10 * u, 15 * u, 11 * u, crop.fruit);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = Math.max(1, 1.5 * u);
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 20 * u);
    ctx.lineTo(cx, baseY - 2 * u);
    ctx.stroke();
  }
}

function drawGardener(ctx, x, y, u, watering) {
  // Tukang kebun kecil berdiri di jalan tanah, kaleng siram di tangan.
  ctx.fillStyle = '#5b4a3a';
  ctx.fillRect(x - 13 * u, y - 6 * u, 10 * u, 22 * u); // kaki kiri
  ctx.fillRect(x + 3 * u, y - 6 * u, 10 * u, 22 * u); // kaki kanan
  ctx.fillStyle = '#2a9d8f';
  ctx.fillRect(x - 15 * u, y - 30 * u, 30 * u, 26 * u); // baju
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.arc(x, y - 38 * u, 9 * u, 0, Math.PI * 2);
  ctx.fill(); // kepala
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(x, y - 44 * u, 16 * u, 4 * u, 0, 0, Math.PI * 2);
  ctx.fill(); // topi
  ctx.beginPath();
  ctx.moveTo(x - 10 * u, y - 45 * u);
  ctx.lineTo(x, y - 58 * u);
  ctx.lineTo(x + 10 * u, y - 45 * u);
  ctx.closePath();
  ctx.fill();
  // Lengan + kaleng siram di tangan kanan.
  ctx.strokeStyle = '#2a9d8f';
  ctx.lineWidth = 5 * u;
  ctx.beginPath();
  ctx.moveTo(x + 12 * u, y - 26 * u);
  ctx.lineTo(x + 26 * u, y - 18 * u);
  ctx.stroke();
  const tilt = watering ? -0.5 : -0.12;
  ctx.save();
  ctx.translate(x + 30 * u, y - 16 * u);
  ctx.rotate(tilt);
  ctx.fillStyle = '#3a86ff';
  ctx.fillRect(-8 * u, -8 * u, 16 * u, 14 * u);
  ctx.beginPath();
  ctx.moveTo(8 * u, -4 * u);
  ctx.lineTo(20 * u, -10 * u);
  ctx.lineTo(20 * u, -4 * u);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a86ff';
  ctx.lineWidth = 3 * u;
  ctx.beginPath();
  ctx.arc(-8 * u, -1 * u, 6 * u, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.stroke();
  ctx.restore();
}

function drawToolCursor(ctx, tool, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (tool === 'siram') {
    ctx.fillStyle = '#3a86ff';
    ctx.fillRect(-9, -8, 18, 15);
    ctx.beginPath();
    ctx.moveTo(9, -4);
    ctx.lineTo(24, -11);
    ctx.lineTo(24, -3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#90e0ef';
    for (const [dx, dy] of [[26, -2], [30, 4], [24, 8]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (tool === 'cangkul') {
    ctx.strokeStyle = '#8d5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.lineTo(10, -10);
    ctx.stroke();
    ctx.fillStyle = '#adb5bd';
    ctx.beginPath();
    ctx.moveTo(10, -10);
    ctx.lineTo(22, -2);
    ctx.lineTo(14, 4);
    ctx.closePath();
    ctx.fill();
  } else if (tool === 'benih') {
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 9, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-2, -3, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (tool === 'panen') {
    ctx.strokeStyle = '#8d5a2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 4, 12, 0, Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#e5484d';
    ctx.beginPath();
    ctx.arc(-5, -2, 5, 0, Math.PI * 2);
    ctx.arc(5, -4, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#2f9e44';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(-6, -8);
    ctx.moveTo(0, 10);
    ctx.lineTo(6, -8);
    ctx.moveTo(0, 10);
    ctx.lineTo(0, -12);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawScene(ctx, game, ui, W, H, timeMs) {
  const season = seasonNow(game);
  const t = timeMs / 1000;

  // Langit senja sesuai musim.
  const sky = ctx.createLinearGradient(0, 0, 0, 150);
  sky.addColorStop(0, season.sky[0]);
  sky.addColorStop(0.6, season.sky[1]);
  sky.addColorStop(1, season.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 150);
  // Matahari rendah.
  ctx.fillStyle = '#fff8e1';
  ctx.beginPath();
  ctx.arc(W - 130, 62, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 248, 225, 0.35)';
  ctx.beginPath();
  ctx.arc(W - 130, 62, 40, 0, Math.PI * 2);
  ctx.fill();
  // Awan bergerak pelan.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 340 + t * 6) % (W + 220)) - 110;
    const cy = 34 + i * 26;
    ellipse(ctx, cx, cy, 44, 13, 'rgba(255,255,255,0.75)');
    ellipse(ctx, cx + 30, cy + 5, 32, 10, 'rgba(255,255,255,0.75)');
  }
  // Bukit + palem di kejauhan.
  ctx.fillStyle = '#588157';
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(W * 0.3, 96, W * 0.62, 150);
  ctx.quadraticCurveTo(W * 0.85, 116, W, 150);
  ctx.lineTo(W, 150);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#386641';
  ctx.lineWidth = 4;
  for (const px of [70, W - 90]) {
    ctx.beginPath();
    ctx.moveTo(px, 150);
    ctx.lineTo(px, 108);
    ctx.stroke();
    for (let f = 0; f < 5; f++) {
      const a = -Math.PI / 2 + (f - 2) * 0.5;
      ctx.beginPath();
      ctx.moveTo(px, 108);
      ctx.quadraticCurveTo(px + Math.cos(a) * 26, 108 + Math.sin(a) * 22, px + Math.cos(a) * 40, 108 + Math.sin(a) * 30);
      ctx.stroke();
    }
  }

  // Tanah kebun.
  ctx.fillStyle = '#a47148';
  ctx.fillRect(0, 150, W, H - 150);
  ctx.fillStyle = '#96653f';
  for (let i = 0; i < 40; i++) {
    const dx = ((i * 97) % W) + 10;
    const dy = 160 + ((i * 53) % (H - 170));
    ctx.fillRect(dx, dy, 5, 3);
  }

  // Bedengan.
  for (let i = 0; i < COLS * ROWS; i++) {
    const r = plotRect(W, H, i);
    const plot = game.plots[i];
    ctx.fillStyle = plot.tilled ? (plot.watered ? '#5d3a26' : season.soil) : '#6a994e';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (plot.tilled) {
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (let f = 1; f < 4; f++) {
        ctx.beginPath();
        ctx.moveTo(r.x + 6, r.y + (r.h / 4) * f);
        ctx.lineTo(r.x + r.w - 6, r.y + (r.h / 4) * f);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      for (let b = 0; b < 5; b++) {
        ctx.fillRect(r.x + 8 + b * ((r.w - 16) / 5), r.y + r.h - 12, 3, 6);
      }
    }
    if (plot.watered && plot.crop) {
      ctx.fillStyle = 'rgba(144,224,239,0.85)';
      for (const [dx, dy] of [[0.2, 0.2], [0.7, 0.35], [0.45, 0.6]]) {
        ctx.beginPath();
        ctx.arc(r.x + r.w * dx, r.y + r.h * dy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const cx = r.x + r.w / 2;
    const baseY = r.y + r.h - 8;
    if (plot.crop) {
      if (plot.wilted) {
        ctx.strokeStyle = '#8d6b4a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, baseY);
        ctx.quadraticCurveTo(cx - 8, baseY - 14, cx - 16, baseY - 6);
        ctx.stroke();
        ctx.fillStyle = '#a98a5f';
        ellipse(ctx, cx - 16, baseY - 8, 7, 4, '#a98a5f');
      } else {
        drawPlant(ctx, plot.crop, plot.stage, cx, baseY, r.w);
      }
      if (plot.pest) {
        ctx.fillStyle = '#1b1b1b';
        for (const [dx, dy] of [[-12, -26], [10, -18]]) {
          ellipse(ctx, cx + dx, baseY + dy, 5, 3.5, '#1b1b1b');
        }
      }
    }
    if (plot.weed) {
      ctx.strokeStyle = '#1b4332';
      ctx.lineWidth = 3;
      for (const dx of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx, baseY);
        ctx.lineTo(cx + dx - 5, baseY - 16);
        ctx.moveTo(cx + dx, baseY);
        ctx.lineTo(cx + dx + 5, baseY - 16);
        ctx.stroke();
      }
    }
    if (i === ui.hoverPlot && !game.over) {
      ctx.strokeStyle = '#ffd60a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4, 9);
      ctx.stroke();
    }
  }

  // Jalan tanah + tukang kebun dengan kaleng siram (lebih besar, di kiri bawah).
  ctx.fillStyle = '#c89b6d';
  ctx.fillRect(0, H - 62, W, 62);
  drawGardener(ctx, 76, H - 26, 1.35, game.tool === 'siram');

  // Tetesan air dari penyiraman.
  for (const d of ui.drops) {
    ctx.fillStyle = 'rgba(144,224,239,0.9)';
    ctx.beginPath();
    ctx.arc(d.x, d.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hujan di musim hujan.
  if (season.id === 'hujan') {
    ctx.strokeStyle = 'rgba(174,194,224,0.7)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      const rx = ((i * 173 + t * 90) % (W + 40)) - 20;
      const ry = ((i * 89 + t * 260) % (H + 40)) - 20;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 14);
      ctx.stroke();
    }
  }

  // Kursor alat.
  if (ui.mouseInside && !game.over) {
    drawToolCursor(ctx, game.tool, ui.mouseX, ui.mouseY);
  }
}
