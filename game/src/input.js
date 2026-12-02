// Masukan Kebun Senja: klik petak dengan alat aktif, tombol keyboard,
// dan pelacakan mouse untuk kursor alat di canvas.

import { plotAtPoint, plotRect } from './render.js';
import { useToolOn } from './garden.js';
import { pushLog } from './state.js';
import { sfx } from './sound.js';

export const TOOL_KEYS = { 1: 'cangkul', 2: 'benih', 3: 'siram', 4: 'panen', 5: 'cabut' };

export function attachInput(canvas, game, ui, refresh) {
  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPos(event);
    ui.mouseX = p.x;
    ui.mouseY = p.y;
    ui.mouseInside = true;
    ui.hoverPlot = plotAtPoint(canvas.clientWidth, canvas.clientHeight, p.x, p.y);
  });

  canvas.addEventListener('mouseleave', () => {
    ui.mouseInside = false;
    ui.hoverPlot = -1;
  });

  canvas.addEventListener('click', (event) => {
    if (game.over) return;
    const p = canvasPos(event);
    const i = plotAtPoint(canvas.clientWidth, canvas.clientHeight, p.x, p.y);
    if (i < 0) return;
    const res = useToolOn(game, i, game.selectedSeed);
    if (res.ok) {
      if (game.tool === 'siram') {
        const r = plotRect(canvas.clientWidth, canvas.clientHeight, i);
        for (let d = 0; d < 14; d++) {
          ui.drops.push({
            x: r.x + Math.random() * r.w,
            y: r.y + Math.random() * r.h * 0.4,
            vy: 90 + Math.random() * 60,
            life: 0.5,
          });
        }
        sfx.water();
      } else if (game.tool === 'benih') sfx.plant();
      else if (game.tool === 'panen') sfx.harvest();
      else sfx.plant();
      pushLog(game, res.msg);
    } else {
      sfx.error();
      pushLog(game, res.msg);
    }
    refresh();
  });

  window.addEventListener('keydown', (event) => {
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;
    const tool = TOOL_KEYS[event.key];
    if (tool) {
      game.tool = tool;
      refresh();
      return;
    }
    if (event.key === 'n' || event.key === 'N') {
      document.getElementById('btn-next-day')?.click();
    } else if (event.key === 'j' || event.key === 'J') {
      document.getElementById('btn-sell')?.click();
    }
  });
}
