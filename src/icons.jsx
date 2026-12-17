import { SIGN_PATHS } from './signPaths.js';
import { COLOR_SIGNO } from './cartas.js';

const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };

// Ícono de un signo, sólo trazo (hereda el color del texto).
export function SignoIcon({ id, size = 24, ...rest }) {
  const paths = SIGN_PATHS[id] || [];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} aria-hidden="true" {...rest}>
      {paths.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

// Avatar redondo de un jugador: el ícono del signo sobre un degradé según su elemento.
export function Avatar({ signo, size = 40, activo = false }) {
  const [c1, c2] = COLOR_SIGNO[signo] || ['#8B2BFF', '#FF4FA3'];
  return (
    <span
      className={`avatar${activo ? ' avatar-activo' : ''}`}
      style={{ width: size, height: size, background: `linear-gradient(140deg, ${c1}, ${c2})` }}
      aria-hidden="true"
    >
      <SignoIcon id={signo} size={Math.round(size * 0.58)} strokeWidth={2.1} />
    </span>
  );
}

const ICONOS = {
  corona: <><path d="M3.5 18.5L2.5 7.5l5.2 4.3L12 5l4.3 6.8 5.2-4.3-1 11z" /><path d="M5 21h14" /></>,
  trofeo: <><path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11" /><path d="M12 13v4M8.5 20h7M10 17h4" /></>,
  compartir: <><path d="M12 15V3.5M7.5 8L12 3.5 16.5 8" /><path d="M5 13v6a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6" /></>,
  descargar: <><path d="M12 3.5V15M7.5 11L12 15.5 16.5 11" /><path d="M5 19.5h14" /></>,
  deshacer: <><path d="M9 7L4.5 11.5 9 16" /><path d="M5 11.5h8.5a5.5 5.5 0 0 1 0 11H11" transform="translate(0 -4)" /></>,
  candado: <><rect x="5" y="10.5" width="14" height="10" rx="2.5" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>,
  rondas: <><path d="M20 12a8 8 0 1 1-2.4-5.7" /><path d="M20 4v4.5h-4.5" /></>,
  carta: <><rect x="5.5" y="3" width="13" height="18" rx="2.5" /><path d="M12 8.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z" /></>,
  desconectado: <><path d="M3 3l18 18" /><path d="M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 4-2.4M19 13a10 10 0 0 0-5.6-2.9" /><circle cx="12" cy="19.5" r=".6" /></>,
  usuarios: <><circle cx="9" cy="8.5" r="3.2" /><path d="M3 20c0-3.4 2.7-5.5 6-5.5s6 2.1 6 5.5" /><path d="M16 5.6a3 3 0 0 1 0 5.8M18 14.8c1.8.7 3 2.3 3 5.2" /></>,
  fuego: <><path d="M12 3c.5 3-1.5 4.5-3 6.5C7.5 11.5 7 13 7 14.5A5 5 0 0 0 12 20a5 5 0 0 0 5-5c0-2-1-3.5-2-4.5-.3 1-1 1.8-2 2 .6-3-.3-6-1-9.5z" /></>,
  podio: <><path d="M3.5 20.5v-6h5v6M9.5 20.5V8.5h5v12M15.5 20.5v-9h5v9" /></>,
  balanza: <><path d="M12 4v16M7 20h10M5 7h14" /><path d="M5 7l-2.5 6a3 3 0 0 0 5 0zM19 7l-2.5 6a3 3 0 0 0 5 0z" transform="translate(-.5 0)" /></>,
  flecha: <><path d="M5 12h14M13.5 6.5L19 12l-5.5 5.5" /></>,
  copiar: <><rect x="8.5" y="8.5" width="11" height="11" rx="2.5" /><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" /></>,
  reiniciar: <><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v4.5h4.5" /></>,
  ojo: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  chispa: <><path d="M12 3l1.8 5.7L19.5 10.5 13.8 12.3 12 18l-1.8-5.7L4.5 10.5l5.7-1.8z" /></>,
  check: <><path d="M5 12.5l4.5 4.5L19 7.5" /></>,
  sonido: <><path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5z" /><path d="M16 9a4.2 4.2 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" /></>,
  silencio: <><path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5z" /><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" /></>
};

export function Icono({ nombre, size = 20, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} aria-hidden="true" {...rest}>
      {ICONOS[nombre]}
    </svg>
  );
}

// Logo: dos círculos que se pisan (amigos) + destello.
export function Logo({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFD700" /><stop offset="1" stopColor="#FF9F1C" /></linearGradient>
        <linearGradient id="lg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF4FA3" /><stop offset="1" stopColor="#8B2BFF" /></linearGradient>
      </defs>
      <circle cx="18" cy="26" r="13" fill="url(#lg1)" />
      <circle cx="30" cy="22" r="13" fill="url(#lg2)" opacity="0.92" />
      <path d="M24 12l1.4 4.2 4.2 1.4-4.2 1.4L24 23.2l-1.4-4.2-4.2-1.4 4.2-1.4z" fill="#fff" />
    </svg>
  );
}
