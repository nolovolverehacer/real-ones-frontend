import { useState } from 'react';
import { Carta, datosCarta } from './Carta.jsx';

// Vista previa del mazo completo: /?demo=cartas
const MUESTRAS = [
  ['El Descarado Oficial', 'El Contreras', 'Lucho', 'ARIES', 98],
  ['El Provocador', 'El Que Sigue al Rebaño', 'Mara', 'CANCER', 71],
  ['El Comodín', 'El Contreras', 'Tomi', 'LIBRA', 44],
  ['El Bajo Perfil', 'El Que Sigue al Rebaño', 'Cande', 'CAPRICORNIO', 21],
  ['El Ángel Imposible', 'El Contreras', 'Fede', 'PISCIS', 6]
].map(([rol, alin, nombre, signo, pts]) => ({
  nombre, avatarSigno: signo, puntosDescaroTotal: pts,
  rol: { titulo: rol, descripcion: '' }, alineacion: { titulo: alin, descripcion: '' }, mecanica: { titulo: 'Trepador del Ranking', descripcion: '' }
}));

export default function DemoCartas() {
  const [volteadas, setVolteadas] = useState({});
  return (
    <div className="app" style={{ justifyContent: 'flex-start' }}>
      <div className="fondo"><div className="orbe o1" /><div className="orbe o2" /><div className="grano" /></div>
      <div className="col" style={{ maxWidth: 980 }}>
        <h2 className="gancho" style={{ margin: '8px 0 18px' }}>El mazo de Real Ones</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'center', width: '100%' }}>
          {MUESTRAS.map((m, i) => (
            <div key={i} style={{ width: 260 }}>
              <Carta d={datosCarta(m)} volteada={volteadas[i] ?? true} onTocar={() => setVolteadas(v => ({ ...v, [i]: !(v[i] ?? true) }))} />
            </div>
          ))}
        </div>
        <p className="gancho-sub" style={{ marginTop: 22 }}>Tocá una carta para darla vuelta</p>
      </div>
    </div>
  );
}
