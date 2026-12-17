import CartaArte from './CartaArte.jsx';
import { SignoIcon, Logo } from './icons.jsx';
import { ROLES, rolIdDesdeTitulo, alineacionIdDesdeTitulo, elegirFrase } from './cartas.js';

// Datos de la carta a partir del resultado que manda el servidor.
export function datosCarta(resultado, semilla = '') {
  const rolId = rolIdDesdeTitulo(resultado.rol.titulo);
  const alineacionId = alineacionIdDesdeTitulo(resultado.alineacion.titulo);
  return {
    rolId,
    rol: ROLES[rolId],
    titulo: resultado.rol.titulo,
    frase: elegirFrase(rolId, alineacionId, `${resultado.nombre}${semilla}`),
    alineacion: resultado.alineacion.titulo,
    mecanica: resultado.mecanica.titulo,
    nombre: resultado.nombre,
    signoId: resultado.avatarSigno,
    puntos: resultado.puntosDescaroTotal
  };
}

function Frente({ d, plana }) {
  const { rol } = d;
  return (
    <div
      className={`carta-cara carta-frente rar-${d.rolId}${rol.holo ? ' con-holo' : ''}${plana ? ' plana' : ''}`}
      style={{ '--a1': rol.a1, '--a2': rol.a2, '--glow': rol.glow }}
    >
      <div className="carta-marco">
        <div className="carta-top">
          <span className="carta-numero">{rol.numero}</span>
          <span className="carta-rareza">{rol.rareza}</span>
          <span className="carta-signo"><SignoIcon id={d.signoId} size={22} strokeWidth={2} /></span>
        </div>

        <div className="carta-ventana">
          <div className="carta-rayos" />
          <CartaArte rolId={d.rolId} a1={rol.a1} a2={rol.a2} />
        </div>

        <h3 className="carta-titulo">{d.titulo}</h3>
        <p className="carta-frase">{d.frase}</p>

        <div className="carta-chips">
          <span className="carta-chip">{d.alineacion}</span>
          <span className="carta-chip carta-chip-2">{d.mecanica}</span>
        </div>

        <div className="carta-pie">
          <span className="carta-nombre">{d.nombre}</span>
          <span className="carta-puntos">{d.puntos} pts</span>
        </div>
      </div>
      {!plana && rol.holo && <div className="carta-holo" />}
    </div>
  );
}

function Dorso() {
  return (
    <div className="carta-cara carta-dorso">
      <div className="carta-marco-dorso">
        <div className="dorso-patron" />
        <div className="dorso-centro">
          <Logo size={64} />
          <span className="dorso-texto">REAL ONES</span>
        </div>
      </div>
    </div>
  );
}

// Carta que se da vuelta al tocarla. `volteada` la controla quien la usa.
export function Carta({ d, volteada, onTocar, flotar = false, mini = false }) {
  return (
    <div className={`carta-wrap${mini ? ' mini' : ''}${flotar && !volteada ? ' flota' : ''}`}>
      <div
        role="button"
        tabIndex={mini ? -1 : 0}
        className={`carta${volteada ? ' volteada' : ''}`}
        onClick={onTocar}
        onKeyDown={(e) => { if (onTocar && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onTocar(); } }}
        aria-label={volteada ? `Carta: ${d.titulo}` : 'Dar vuelta la carta'}
      >
        <Dorso />
        <Frente d={d} />
      </div>
    </div>
  );
}

// Versión plana (sin 3D) para sacar la imagen de compartir.
export function CartaPlana({ d }) {
  return (
    <div className="carta-wrap plana-wrap">
      <div className="carta plana-carta">
        <Frente d={d} plana />
      </div>
    </div>
  );
}
