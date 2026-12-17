// Datos del mazo final: una carta por rol, con rareza, colores y frases.
// El servidor manda el título del rol; acá lo convertimos en carta.

export const ROLES = {
  DESCARADO_OFICIAL: { numero: 'I', rareza: 'LEGENDARIA', a1: '#FFD700', a2: '#FF9F1C', glow: '255, 215, 0', holo: true },
  PROVOCADOR: { numero: 'II', rareza: 'ÉPICA', a1: '#FF4FA3', a2: '#8B2BFF', glow: '255, 79, 163', holo: true },
  COMODIN: { numero: 'III', rareza: 'RARA', a1: '#38D6FF', a2: '#6C5CFF', glow: '56, 214, 255', holo: false },
  BAJO_PERFIL: { numero: 'IV', rareza: 'POCO COMÚN', a1: '#5EEAD4', a2: '#2BB5A0', glow: '94, 234, 212', holo: false },
  ANGEL_IMPOSIBLE: { numero: 'V', rareza: 'SOSPECHOSA', a1: '#EAF2FF', a2: '#9DBCFF', glow: '190, 215, 255', holo: false }
};

export function rolIdDesdeTitulo(titulo = '') {
  const t = titulo.toLowerCase();
  if (t.includes('descarado')) return 'DESCARADO_OFICIAL';
  if (t.includes('provocador')) return 'PROVOCADOR';
  if (t.includes('comod')) return 'COMODIN';
  if (t.includes('bajo')) return 'BAJO_PERFIL';
  if (t.includes('ángel') || t.includes('angel')) return 'ANGEL_IMPOSIBLE';
  return 'COMODIN';
}

export function alineacionIdDesdeTitulo(titulo = '') {
  return titulo.toLowerCase().includes('reba') ? 'REBANO' : 'CONTRERAS';
}

// Frases de las cartas: 3 variantes por combinación rol x alineación.
export const FRASES = {
  DESCARADO_OFICIAL: {
    REBANO: [
      'Todos te señalaron y vos votaste con todos. Te condenaron en equipo.',
      'El villano oficial de la noche... con aprobación de la mayoría.',
      'Sos la comidilla y ni siquiera fuiste original: votaste con la manada.'
    ],
    CONTRERAS: [
      'Todos para un lado, vos para el otro. Y encima el grupo te eligió a vos.',
      'Cero consenso, máximo descaro. Cuando nadie te esperaba, aparecías.',
      'Fuiste contra la corriente y la corriente te devolvió el favor.'
    ]
  },
  PROVOCADOR: {
    REBANO: [
      'Picás cerca del trono, pero siempre con la mayoría. Revolucionario de living.',
      'Generás opiniones fuertes... siempre que la mesa esté de acuerdo.',
      'Te gusta la polémica, pero sin salirte del libreto.'
    ],
    CONTRERAS: [
      'Tirás la piedra y esperás a ver quién la levanta. Siempre del lado opuesto.',
      'No ganaste la corona, pero hiciste temblar la mesa.',
      'Si todos dicen blanco, vos ya dijiste negro.'
    ]
  },
  COMODIN: {
    REBANO: [
      'Ni fu ni fa, pero siempre con la mayoría. El grupo te quiere cómodo.',
      'Sos el aliado perfecto: nunca molestás, siempre coincidís.',
      'Un voto más para el consenso. La paz del grupo te lo agradece.'
    ],
    CONTRERAS: [
      'Tranquilo por fuera, rebelde en el voto. Nadie te vio venir.',
      'Parecés neutral, pero votaste distinto a todos. Te tenemos fichado.',
      'El agente doble de la mesa: sonríe y vota al revés.'
    ]
  },
  BAJO_PERFIL: {
    REBANO: [
      'Pasaste desapercibido y votaste con la mayoría. ¿Espía o santo?',
      'Discreto, obediente y casi invisible. El sueño de cualquier jefe.',
      'Tan callado que el grupo casi se olvida de que estabas.'
    ],
    CONTRERAS: [
      'Nadie te señaló, pero votaste contra todos. Plan maestro sospechoso.',
      'Bajo perfil, voto rebelde. Ya sabemos quién mueve los hilos.',
      'Te escondés bien, pero tus votos hablan por vos: contra todos.'
    ]
  },
  ANGEL_IMPOSIBLE: {
    REBANO: [
      'Casi nadie te señaló y encima votás con la mayoría. Demasiado perfecto.',
      'Un angelito. Sospechoso, pero angelito.',
      'Ni una sola flecha en tu dirección. Qué gran actor que sos.'
    ],
    CONTRERAS: [
      'Nadie te señaló y vos contra todos. El villano mejor escondido de la sala.',
      'Cara de ángel, votos de demonio. Acá hay algo oculto.',
      'Inocente en los números, culpable en el corazón.'
    ]
  }
};

function hash(texto) {
  let h = 0;
  for (let i = 0; i < texto.length; i++) h = (h * 31 + texto.charCodeAt(i)) >>> 0;
  return h;
}

// La variante depende del nombre: siempre le toca la misma a la misma persona.
export function elegirFrase(rolId, alineacionId, semilla = '') {
  const pool = FRASES[rolId]?.[alineacionId] || FRASES.COMODIN.REBANO;
  return pool[hash(semilla) % pool.length];
}

// Color e identidad de cada signo por elemento (fuego, tierra, aire, agua).
export const COLOR_SIGNO = {
  ARIES: ['#FF6B4A', '#FFB020'], LEO: ['#FF9F1C', '#FFD700'], SAGITARIO: ['#FF4F7B', '#FF9F1C'],
  TAURO: ['#3DDC97', '#A7E34B'], VIRGO: ['#34C98E', '#7AE582'], CAPRICORNIO: ['#2FB5A0', '#5B8DEF'],
  GEMINIS: ['#38D6FF', '#7AE0FF'], LIBRA: ['#6CB8FF', '#B48CFF'], ACUARIO: ['#4DA3FF', '#00E0C6'],
  CANCER: ['#9B7BFF', '#E27BFF'], ESCORPIO: ['#C23BFF', '#FF3B8D'], PISCIS: ['#7A6CFF', '#38D6FF']
};
