// Sonidos del juego, sintetizados con Web Audio (no hay archivos que cargar).
// El silencio se recuerda en el navegador.

let ctx = null;
let silenciado = false;
try { silenciado = localStorage.getItem('realOnes_mute') === '1'; } catch (e) { /* sin storage */ }

function contexto() {
  if (silenciado) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch (e) {
    return null;
  }
}

// Una nota con envolvente suave. `hasta` permite deslizar la frecuencia.
function nota({ freq, inicio = 0, dur = 0.15, tipo = 'sine', vol = 0.12, hasta = null }) {
  const c = contexto();
  if (!c) return;
  const t0 = c.currentTime + inicio;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, t0);
  if (hasta) osc.frequency.exponentialRampToValueAtTime(hasta, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sonidos = {
  tap() { nota({ freq: 540, dur: 0.06, tipo: 'triangle', vol: 0.07 }); },
  voto() {
    nota({ freq: 440, dur: 0.09, tipo: 'triangle', vol: 0.1 });
    nota({ freq: 660, inicio: 0.08, dur: 0.14, tipo: 'triangle', vol: 0.1 });
  },
  ronda() {
    nota({ freq: 784, dur: 0.22, vol: 0.09 });
    nota({ freq: 1175, dur: 0.3, vol: 0.04 });
  },
  revelar() {
    nota({ freq: 180, dur: 0.35, tipo: 'sawtooth', vol: 0.05, hasta: 720 });
    [523, 659, 784].forEach((f, i) => nota({ freq: f, inicio: 0.38 + i * 0.02, dur: 0.55, vol: 0.08 }));
  },
  girar() {
    nota({ freq: 260, dur: 0.5, tipo: 'sine', vol: 0.08, hasta: 1000 });
  },
  fanfarria() {
    [523, 659, 784, 1047].forEach((f, i) => nota({ freq: f, inicio: i * 0.11, dur: 0.3, tipo: 'triangle', vol: 0.1 }));
    [1568, 2093].forEach((f, i) => nota({ freq: f, inicio: 0.5 + i * 0.08, dur: 0.5, vol: 0.035 }));
  },
  error() { nota({ freq: 220, dur: 0.22, tipo: 'square', vol: 0.05, hasta: 140 }); },

  estaSilenciado() { return silenciado; },
  alternar() {
    silenciado = !silenciado;
    try { localStorage.setItem('realOnes_mute', silenciado ? '1' : '0'); } catch (e) { /* sin storage */ }
    if (!silenciado) sonidos.tap();
    return silenciado;
  }
};
