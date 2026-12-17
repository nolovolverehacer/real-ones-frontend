import { useId } from 'react';

// Ilustraciones de las 5 cartas. Cada una usa colores explícitos (no variables CSS)
// para que se exporten bien a imagen.

function Destello({ x, y, s = 1, color = '#fff', o = 1 }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6Z"
      fill={color}
      opacity={o}
    />
  );
}

function Corona({ a1, a2, id }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF3A8" />
          <stop offset="0.45" stopColor={a1} />
          <stop offset="1" stopColor={a2} />
        </linearGradient>
      </defs>
      {/* cuernitos */}
      <path d="M50 92 C34 76 36 52 52 44 C52 62 60 74 72 84Z" fill="#FF2E7A" />
      <path d="M150 92 C166 76 164 52 148 44 C148 62 140 74 128 84Z" fill="#FF2E7A" />
      {/* corona */}
      <g transform="rotate(-6 100 110)">
        <path d="M44 138 L34 72 L72 102 L100 56 L128 102 L166 72 L156 138 Z" fill={`url(#${id}g)`} stroke="#fff6c9" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="44" y="134" width="112" height="20" rx="9" fill={`url(#${id}g)`} stroke="#fff6c9" strokeWidth="2.5" />
        <circle cx="34" cy="70" r="8" fill="#FF2E7A" stroke="#fff" strokeWidth="2" />
        <circle cx="100" cy="54" r="9" fill="#00B8FF" stroke="#fff" strokeWidth="2" />
        <circle cx="166" cy="70" r="8" fill="#FF2E7A" stroke="#fff" strokeWidth="2" />
        <circle cx="72" cy="144" r="3.5" fill="#7A3B00" opacity=".6" />
        <circle cx="100" cy="144" r="3.5" fill="#7A3B00" opacity=".6" />
        <circle cx="128" cy="144" r="3.5" fill="#7A3B00" opacity=".6" />
      </g>
      <Destello x={30} y={120} s={0.9} color="#FFF3A8" />
      <Destello x={172} y={118} s={0.7} color="#FFF3A8" />
      <Destello x={152} y={34} s={0.6} color="#fff" />
    </>
  );
}

function CaraPicara({ a1, a2, id }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a1} />
          <stop offset="1" stopColor={a2} />
        </linearGradient>
      </defs>
      <circle cx="100" cy="102" r="62" fill={`url(#${id}g)`} stroke="#fff" strokeWidth="3" />
      {/* ojos */}
      <ellipse cx="78" cy="96" rx="11" ry="13" fill="#fff" />
      <circle cx="81" cy="98" r="6" fill="#1a0630" />
      <path d="M108 98 Q122 88 136 98" fill="none" stroke="#1a0630" strokeWidth="6" strokeLinecap="round" />
      {/* cejas: una levantada */}
      <path d="M62 78 Q78 72 92 80" fill="none" stroke="#1a0630" strokeWidth="6" strokeLinecap="round" />
      <path d="M108 70 Q124 54 142 66" fill="none" stroke="#1a0630" strokeWidth="6" strokeLinecap="round" />
      {/* sonrisa de costado */}
      <path d="M72 126 Q104 146 134 116" fill="none" stroke="#1a0630" strokeWidth="6" strokeLinecap="round" />
      <path d="M134 116 L142 112" stroke="#1a0630" strokeWidth="5" strokeLinecap="round" />
      <Destello x={166} y={52} s={1} color="#fff" />
      <Destello x={32} y={60} s={0.7} color="#fff" o={0.9} />
      <path d="M160 150 l10 -18 l-4 12 l9 -3 l-12 20 l4 -12z" fill="#FFD700" />
    </>
  );
}

function SombreroComodin({ a1, a2, id }) {
  const cuernos = [
    'M82 118 C62 98 30 98 28 132', // izquierdo, cae
    'M118 118 C138 98 170 98 172 132', // derecho, cae
    'M96 114 C88 84 100 56 128 46' // central, sube y se curva
  ];
  return (
    <>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1="20" y1="30" x2="180" y2="150">
          <stop offset="0" stopColor={a1} />
          <stop offset="1" stopColor={a2} />
        </linearGradient>
      </defs>
      {/* contorno blanco de los cuernos */}
      {cuernos.map((d, i) => <path key={`o${i}`} d={d} fill="none" stroke="#fff" strokeWidth="28" strokeLinecap="round" />)}
      {cuernos.map((d, i) => <path key={`c${i}`} d={d} fill="none" stroke={`url(#${id}g)`} strokeWidth="22" strokeLinecap="round" />)}
      {/* rombos en los cuernos */}
      <path d="M44 106 l6 8 -6 8 -6 -8z M156 106 l6 8 -6 8 -6 -8z M93 82 l6 8 -6 8 -6 -8z" fill="#1a0630" opacity=".28" />
      {/* domo y banda */}
      <path d="M56 138 C56 98 144 98 144 138Z" fill={`url(#${id}g)`} stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      <path d="M100 108 l12 16 -12 16 -12 -16z" fill="#1a0630" opacity=".3" />
      <rect x="46" y="134" width="108" height="22" rx="11" fill="#FFD700" stroke="#fff" strokeWidth="3" />
      <circle cx="74" cy="145" r="3.2" fill="#7A3B00" opacity=".55" />
      <circle cx="100" cy="145" r="3.2" fill="#7A3B00" opacity=".55" />
      <circle cx="126" cy="145" r="3.2" fill="#7A3B00" opacity=".55" />
      {/* cascabeles */}
      <circle cx="28" cy="140" r="11" fill="#FFD700" stroke="#fff" strokeWidth="2.5" />
      <circle cx="172" cy="140" r="11" fill="#FFD700" stroke="#fff" strokeWidth="2.5" />
      <circle cx="132" cy="44" r="12" fill="#FFD700" stroke="#fff" strokeWidth="2.5" />
      <path d="M24 136 q4 -5 9 -1" fill="none" stroke="#fff6c9" strokeWidth="2.5" strokeLinecap="round" />
      <Destello x={28} y={64} s={0.8} color="#fff" />
      <Destello x={176} y={70} s={0.9} color="#fff" />
    </>
  );
}

function Capucha({ a1, a2, id }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a1} />
          <stop offset="1" stopColor={a2} />
        </linearGradient>
        <radialGradient id={`${id}o`} cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor="#000" />
          <stop offset="1" stopColor="#14052a" />
        </radialGradient>
      </defs>
      <path d="M34 168 C32 80 62 32 100 32 C138 32 168 80 166 168 Z" fill={`url(#${id}g)`} stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      <path d="M62 160 C58 100 76 66 100 66 C124 66 142 100 138 160 Z" fill={`url(#${id}o)`} />
      {/* ojos que espían */}
      <ellipse cx="86" cy="108" rx="7" ry="9" fill="#fff" />
      <ellipse cx="114" cy="108" rx="7" ry="9" fill="#fff" />
      <circle cx="88" cy="110" r="3.6" fill="#14052a" />
      <circle cx="116" cy="110" r="3.6" fill="#14052a" />
      <path d="M76 96 Q86 91 96 95" fill="none" stroke={a1} strokeWidth="3" strokeLinecap="round" />
      <path d="M104 95 Q114 91 124 96" fill="none" stroke={a1} strokeWidth="3" strokeLinecap="round" />
      <path d="M46 150 C70 160 130 160 154 150" fill="none" stroke="#fff" strokeWidth="2" opacity=".5" />
      <Destello x={30} y={52} s={0.7} color="#fff" />
      <Destello x={172} y={86} s={0.9} color="#fff" />
    </>
  );
}

function Angel({ a1, a2, id }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor={a2} />
        </linearGradient>
        <radialGradient id={`${id}f`} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor={a2} />
        </radialGradient>
      </defs>
      <g>
        <path d="M78 112 C48 122 22 104 12 66 C34 70 50 64 62 50 C60 70 72 84 90 92Z" fill={`url(#${id}w)`} stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M122 112 C152 122 178 104 188 66 C166 70 150 64 138 50 C140 70 128 84 110 92Z" fill={`url(#${id}w)`} stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M24 82 C40 88 52 84 62 74M176 82 C160 88 148 84 138 74" fill="none" stroke={a2} strokeWidth="2.5" strokeLinecap="round" opacity=".7" />
      </g>
      <circle cx="100" cy="112" r="40" fill={`url(#${id}f)`} stroke="#fff" strokeWidth="3" />
      <ellipse cx="100" cy="56" rx="34" ry="10" fill="none" stroke="#FFE066" strokeWidth="7" />
      <ellipse cx="100" cy="56" rx="34" ry="10" fill="none" stroke="#fff6c9" strokeWidth="2" />
      {/* cara: ojitos cerrados y sonrisa de costado */}
      <path d="M80 108 Q87 101 94 108" fill="none" stroke="#2b1a52" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M106 108 Q113 101 120 108" fill="none" stroke="#2b1a52" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M86 126 Q102 138 120 122" fill="none" stroke="#2b1a52" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="78" cy="122" r="6" fill="#FF8FB8" opacity=".55" />
      <circle cx="124" cy="118" r="6" fill="#FF8FB8" opacity=".55" />
      <Destello x={30} y={40} s={0.8} color="#fff" />
      <Destello x={172} y={38} s={0.6} color="#fff" />
      <Destello x={160} y={150} s={0.8} color="#fff" o={0.9} />
    </>
  );
}

const ARTES = {
  DESCARADO_OFICIAL: Corona,
  PROVOCADOR: CaraPicara,
  COMODIN: SombreroComodin,
  BAJO_PERFIL: Capucha,
  ANGEL_IMPOSIBLE: Angel
};

export default function CartaArte({ rolId, a1, a2 }) {
  const id = useId().replace(/:/g, '');
  const Arte = ARTES[rolId] || SombreroComodin;
  return (
    <svg className="carta-arte" viewBox="0 0 200 200" aria-hidden="true">
      <Arte a1={a1} a2={a2} id={id} />
    </svg>
  );
}
