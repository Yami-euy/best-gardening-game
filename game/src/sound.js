// Bunyi kecil Kebun Senja via WebAudio — tanpa file audio sama sekali.

let ctx = null;

function audio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type, gain, when = 0) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + when);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur);
}

export const sfx = {
  plant() { tone(420, 0.12, 'sine', 0.12); tone(620, 0.1, 'sine', 0.08, 0.06); },
  water() { tone(900, 0.25, 'sine', 0.05); tone(700, 0.3, 'sine', 0.05, 0.08); },
  harvest() { tone(660, 0.12, 'triangle', 0.12); tone(880, 0.18, 'triangle', 0.12, 0.09); },
  coin() { tone(990, 0.1, 'square', 0.06); tone(1320, 0.22, 'square', 0.06, 0.08); },
  error() { tone(160, 0.18, 'sawtooth', 0.07); },
  day() { tone(523, 0.14, 'sine', 0.1); tone(784, 0.2, 'sine', 0.1, 0.12); },
};
