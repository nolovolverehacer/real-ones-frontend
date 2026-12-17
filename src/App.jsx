import { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import Confetti from 'react-confetti';
import html2canvas from 'html2canvas';
import { QRCodeCanvas } from 'qrcode.react';
import { SignoIcon, Avatar, Icono, Logo } from './icons.jsx';
import { Carta, CartaPlana, datosCarta } from './Carta.jsx';
import { COLOR_SIGNO } from './cartas.js';
import { sonidos } from './sonidos.js';

// En producción apunta a Render. Para probar en local: VITE_SERVER_URL=http://localhost:3002
const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'https://real-ones-backend.onrender.com';
const socket = io(SERVER_URL);

// Debe coincidir exactamente con los ids de perfiles_finales.json
const SIGNOS = [
  { id: 'ARIES', nombre: 'Aries' },
  { id: 'TAURO', nombre: 'Tauro' },
  { id: 'GEMINIS', nombre: 'Géminis' },
  { id: 'CANCER', nombre: 'Cáncer' },
  { id: 'LEO', nombre: 'Leo' },
  { id: 'VIRGO', nombre: 'Virgo' },
  { id: 'LIBRA', nombre: 'Libra' },
  { id: 'ESCORPIO', nombre: 'Escorpio' },
  { id: 'SAGITARIO', nombre: 'Sagitario' },
  { id: 'CAPRICORNIO', nombre: 'Capricornio' },
  { id: 'ACUARIO', nombre: 'Acuario' },
  { id: 'PISCIS', nombre: 'Piscis' }
];

const TIPOS = {
  FC: { label: 'Fuego Cruzado', icono: 'fuego' },
  RANKING: { label: 'Ranking', icono: 'podio' },
  QUE_HARIA: { label: 'Qué haría', icono: 'balanza' }
};

function generarToken() {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
}

function Fondo() {
  return (
    <div className="fondo" aria-hidden="true">
      <div className="orbe o1" /><div className="orbe o2" /><div className="orbe o3" />
      <div className="grano" />
    </div>
  );
}

function Marca() {
  return (
    <div className="marca">
      <div className="marca-fila">
        <Logo size={42} />
        <span className="marca-nombre">REAL ONES</span>
      </div>
      <div className="marca-sub">Amigos Reales</div>
    </div>
  );
}

function Esperando({ children }) {
  return <span className="espera-voto">{children}<span className="puntitos" /></span>;
}

function App() {
  const [pantalla, setPantalla] = useState('INICIO');
  const [cargando, setCargando] = useState(false);
  const [conectado, setConectado] = useState(socket.connected);
  const [tardando, setTardando] = useState(false);
  const [aviso, setAviso] = useState('');
  const [nombre, setNombre] = useState('');
  const [signoElegido, setSignoElegido] = useState('ARIES');
  const [codigoSala, setCodigoSala] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('sala') || '';
  });

  const [miToken] = useState(() => {
    let t = localStorage.getItem('realOnes_token');
    if (!t) {
      t = generarToken();
      localStorage.setItem('realOnes_token', t);
    }
    return t;
  });

  const [jugadores, setJugadores] = useState([]);
  const [miSala, setMiSala] = useState('');
  const [miId, setMiId] = useState('');
  const [composicion, setComposicion] = useState('mixto');

  const [rondaActual, setRondaActual] = useState(null);
  const [resultadoRonda, setResultadoRonda] = useState(null);
  const [avanzando, setAvanzando] = useState(false);

  const [opcionFCElegida, setOpcionFCElegida] = useState(null);
  const [ordenRanking, setOrdenRanking] = useState([]);
  const [letraQueHariaElegida, setLetraQueHariaElegida] = useState(null);

  const [resultadosFinales, setResultadosFinales] = useState(null);
  const [cartaVolteada, setCartaVolteada] = useState(false);
  const [confeti, setConfeti] = useState(false);
  const [compartiendo, setCompartiendo] = useState(false);
  const exportRef = useRef(null);
  const [silencio, setSilencio] = useState(sonidos.estaSilenciado());

  const nombreRef = useRef(nombre);
  useEffect(() => { nombreRef.current = nombre; }, [nombre]);
  const signoRef = useRef(signoElegido);
  useEffect(() => { signoRef.current = signoElegido; }, [signoElegido]);

  const avisar = useCallback((texto) => {
    sonidos.error();
    setAviso(texto);
    setTimeout(() => setAviso(''), 3200);
  }, []);

  // Sonido de toque en cualquier botón (el navegador exige un toque previo para habilitar el audio)
  useEffect(() => {
    const alTocar = (e) => {
      if (e.target.closest && e.target.closest('button:not(:disabled), [role="button"]')) sonidos.tap();
    };
    document.addEventListener('pointerdown', alTocar);
    return () => document.removeEventListener('pointerdown', alTocar);
  }, []);

  // ---------- Estado de la conexión (Render duerme el servidor si nadie juega) ----------
  useEffect(() => {
    const alConectar = () => setConectado(true);
    const alCaer = () => setConectado(false);
    socket.on('connect', alConectar);
    socket.on('disconnect', alCaer);
    socket.on('connect_error', alCaer);
    // Si el socket ya conectó antes de que se registraran los listeners, lo tomamos acá.
    setConectado(socket.connected);
    return () => {
      socket.off('connect', alConectar);
      socket.off('disconnect', alCaer);
      socket.off('connect_error', alCaer);
    };
  }, []);

  useEffect(() => {
    if (conectado) { setTardando(false); return; }
    const t = setTimeout(() => setTardando(true), 4000);
    return () => clearTimeout(t);
  }, [conectado]);

  // ---------- Reconexión automática (mismo patrón que Sin Careta) ----------
  useEffect(() => {
    const guardado = localStorage.getItem('realOnes_sesion');
    if (!guardado) return;
    try {
      const sesion = JSON.parse(guardado);
      if (sesion.codigoSala && sesion.nombre && sesion.signo) {
        setNombre(sesion.nombre);
        setSignoElegido(sesion.signo);
        setCodigoSala(sesion.codigoSala);
        setMiSala(sesion.codigoSala);
        setCargando(true);
        socket.emit('unirse_sala', {
          codigoSala: sesion.codigoSala,
          nombreUsuario: sesion.nombre,
          signo: sesion.signo,
          token: miToken
        });
      }
    } catch (e) {
      localStorage.removeItem('realOnes_sesion');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    socket.on('sala_creada', (data) => {
      setMiSala(data.codigoSala);
      setJugadores(data.jugadores);
      setMiId(socket.id);
      setCargando(false);
      setPantalla('LOBBY');
      localStorage.setItem('realOnes_sesion', JSON.stringify({
        codigoSala: data.codigoSala,
        nombre: nombreRef.current,
        signo: signoRef.current
      }));
    });

    socket.on('actualizar_jugadores', (data) => {
      setJugadores(data.jugadores);
      if (!miId) setMiId(socket.id);
      setCargando(false);
      setPantalla(prev => prev === 'INICIO' ? 'LOBBY' : prev);
    });

    socket.on('error_conexion', (data) => {
      avisar(data.mensaje);
      setCargando(false);
      if (data.mensaje === 'Sala no encontrada') {
        localStorage.removeItem('realOnes_sesion');
      }
    });

    socket.on('pantalla_reglas', (data) => {
      setComposicion(data.composicion);
      setPantalla('REGLAS');
    });

    socket.on('nueva_ronda', (data) => {
      sonidos.ronda();
      setRondaActual(data);
      setResultadoRonda(null);
      setOpcionFCElegida(null);
      setOrdenRanking([]);
      setLetraQueHariaElegida(null);
      setAvanzando(false);
      setPantalla('RONDA');
    });

    socket.on('resultado_ronda', (data) => {
      sonidos.revelar();
      setResultadoRonda(data);
      if (data.jugadores) setJugadores(data.jugadores);
      setPantalla('INTERMEDIO');
    });

    socket.on('juego_terminado', (data) => {
      setResultadosFinales(data.resultados);
      setCartaVolteada(false);
      setConfeti(false);
      setPantalla('RESULTADOS');
    });

    return () => {
      socket.off('sala_creada');
      socket.off('actualizar_jugadores');
      socket.off('error_conexion');
      socket.off('pantalla_reglas');
      socket.off('nueva_ronda');
      socket.off('resultado_ronda');
      socket.off('juego_terminado');
    };
  }, [miId, avisar]);

  // ---------- Acciones ----------

  const crearSala = () => {
    if (!nombre.trim()) return avisar('¡Ponete un nombre!');
    setCargando(true);
    socket.emit('crear_sala', { nombreUsuario: nombre, signo: signoElegido, token: miToken });
  };

  const unirseSala = () => {
    if (!nombre.trim()) return avisar('¡Ponete un nombre!');
    if (!codigoSala.trim()) return avisar('Ingresá el código de la sala');
    const codigo = codigoSala.trim().toUpperCase();
    setCargando(true);
    socket.emit('unirse_sala', { codigoSala: codigo, nombreUsuario: nombre, signo: signoElegido, token: miToken });
    setMiSala(codigo);
    localStorage.setItem('realOnes_sesion', JSON.stringify({ codigoSala: codigo, nombre, signo: signoElegido }));
  };

  const prepararJuego = (composicionElegida) => {
    socket.emit('preparar_juego', { codigoSala: miSala, composicion: composicionElegida });
  };

  const iniciarJuego = () => {
    socket.emit('iniciar_juego', { codigoSala: miSala });
  };

  const siguienteRonda = () => {
    if (avanzando) return;
    setAvanzando(true);
    socket.emit('siguiente_ronda', { codigoSala: miSala });
  };

  const votarFC = (idVotado) => {
    if (opcionFCElegida) return;
    sonidos.voto();
    setOpcionFCElegida(idVotado);
    socket.emit('votar_fc', { codigoSala: miSala, idVotado });
  };

  const tocarJugadorRanking = (idJugador) => {
    if (ordenRanking.includes(idJugador)) return;
    setOrdenRanking(prev => [...prev, idJugador]);
  };

  const deshacerUltimoRanking = () => {
    setOrdenRanking(prev => prev.slice(0, -1));
  };

  const confirmarRanking = () => {
    sonidos.voto();
    socket.emit('votar_ranking', { codigoSala: miSala, orden: ordenRanking });
  };

  const votarQueHaria = (letra) => {
    if (letraQueHariaElegida) return;
    sonidos.voto();
    setLetraQueHariaElegida(letra);
    socket.emit('votar_que_haria', { codigoSala: miSala, letra });
  };

  const darVueltaCarta = () => {
    if (cartaVolteada) return;
    setCartaVolteada(true);
    sonidos.girar();
    setTimeout(() => { setConfeti(true); sonidos.fanfarria(); }, 650);
  };

  // Genera la imagen vertical (formato historia) y la comparte o la descarga.
  const compartirCarta = async () => {
    if (compartiendo || !exportRef.current) return;
    setCompartiendo(true);
    try {
      if (document.fonts?.ready) await document.fonts.ready;
      const canvas = await html2canvas(exportRef.current, {
        scale: 3,
        backgroundColor: '#0a0214',
        useCORS: true,
        onclone: (doc) => {
          const el = doc.querySelector('.export-story');
          if (el) { el.style.left = '0'; el.style.top = '0'; }
        }
      });
      const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
      const archivo = new File([blob], `RealOnes_${nombre || 'carta'}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
        await navigator.share({ files: [archivo], title: 'Real Ones', text: '¿Qué carta te toca a vos? 👀' });
      } else {
        const link = document.createElement('a');
        link.download = archivo.name;
        link.href = URL.createObjectURL(blob);
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 4000);
        avisar('Carta guardada. ¡Subila a tus historias!');
      }
    } catch (e) {
      if (e?.name !== 'AbortError') avisar('No pude generar la imagen. Probá de nuevo.');
    } finally {
      setCompartiendo(false);
    }
  };

  // ---------- Derivados ----------

  const soyAnfitrion = jugadores.find(j => j.id === miId)?.esAnfitrion;
  const otrosParaRanking = rondaActual?.tipo === 'RANKING'
    ? (rondaActual.jugadores || []).filter(j => j.id !== miId)
    : [];
  const miResultadoFinal = resultadosFinales ? resultadosFinales.find(r => r.id === miId) : null;
  const rankingGeneral = resultadosFinales
    ? [...resultadosFinales].sort((a, b) => b.puntosDescaroTotal - a.puntosDescaroTotal)
    : [];
  const maxPuntos = Math.max(1, ...rankingGeneral.map(r => r.puntosDescaroTotal));
  const datosMiCarta = miResultadoFinal ? datosCarta(miResultadoFinal, miSala) : null;
  const mostrarMarca = ['INICIO', 'LOBBY', 'REGLAS'].includes(pantalla);
  const conectando = cargando && !conectado;

  return (
    <>
      <Fondo />
      <div className={`app${pantalla === 'RONDA' ? ' arriba' : ''}`}>
        {pantalla === 'RESULTADOS' && confeti && (
          <Confetti
            width={window.innerWidth}
            height={window.innerHeight}
            colors={['#FFD700', '#FF4FA3', '#8B2BFF', '#38D6FF']}
            recycle={false}
            numberOfPieces={420}
            style={{ position: 'fixed', zIndex: 30, pointerEvents: 'none' }}
          />
        )}

        <div className="col">
          {mostrarMarca && <Marca />}

          {/* ---------------- INICIO ---------------- */}
          {pantalla === 'INICIO' && (
            <div className="pantalla">
              <div className={`estado ${conectado ? 'ok' : ''}`}>
                <span className="punto" />
                {conectado ? 'Servidor en línea' : 'Despertando el servidor'}
                {!conectado && <span className="puntitos" />}
              </div>
              {!conectado && tardando && (
                <p className="aviso-carga">El servidor gratuito se duerme cuando nadie juega. La primera vez puede tardar hasta 40 segundos. Ya estamos en eso.</p>
              )}

              <div className="panel">
                <p className="etiqueta">Elegí tu signo</p>
                <div className="signos">
                  {SIGNOS.map(s => (
                    <button
                      key={s.id}
                      className={`signo-btn${signoElegido === s.id ? ' activo' : ''}`}
                      style={{ '--sc': `${COLOR_SIGNO[s.id][0]}88` }}
                      onClick={() => setSignoElegido(s.id)}
                      aria-pressed={signoElegido === s.id}
                    >
                      <Avatar signo={s.id} size={38} />
                      <span className="n">{s.nombre}</span>
                    </button>
                  ))}
                </div>

                <input className="campo" placeholder="Tu nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={12} />
                <button className="btn btn-primario" onClick={crearSala} disabled={cargando}>
                  {conectando ? 'Conectando' : cargando ? 'Creando…' : 'Crear sala'}
                  {conectando && <span className="puntitos" />}
                </button>

                <div className="separador" />

                <input className="campo codigo-in" placeholder="Código de sala" value={codigoSala} onChange={(e) => setCodigoSala(e.target.value)} maxLength={8} />
                <button className="btn btn-secundario" onClick={unirseSala} disabled={cargando} style={{ marginBottom: 0 }}>
                  {conectando ? 'Conectando' : 'Unirse'}
                  {conectando && <span className="puntitos" />}
                </button>
              </div>
            </div>
          )}

          {/* ---------------- LOBBY ---------------- */}
          {pantalla === 'LOBBY' && (
            <div className="pantalla">
              <div className="panel">
                <p className="etiqueta">Código de la sala</p>
                <div className="sala-codigo">
                  {miSala.split('').map((c, i) => <span key={i} style={{ animationDelay: `${i * 70}ms` }}>{c}</span>)}
                </div>
                <div className="qr">
                  <QRCodeCanvas value={`${window.location.origin}/?sala=${miSala}`} size={132} level="H" />
                </div>
                <p className="pista">Escaneá el QR o pasales el código</p>

                <div className="jugadores">
                  {jugadores.map((j, i) => (
                    <div key={j.id || i} className={`jugador${j.id === miId ? ' yo' : ''}${j.conectado === false ? ' fuera' : ''}`}>
                      <Avatar signo={j.avatarSigno} size={38} />
                      <span className="nom">{j.nombre}</span>
                      {j.conectado === false && <Icono nombre="desconectado" size={18} />}
                      {j.esAnfitrion && <span className="tag"><Icono nombre="corona" size={12} />Anfitrión</span>}
                    </div>
                  ))}
                </div>

                {soyAnfitrion ? (
                  <div style={{ width: '100%' }}>
                    <p className="etiqueta">Composición del grupo</p>
                    <div className="segmentos">
                      {[{ id: 'mixto', label: 'Mixto' }, { id: 'hombres', label: 'Hombres' }, { id: 'mujeres', label: 'Mujeres' }].map(c => (
                        <button key={c.id} className={composicion === c.id ? 'on' : ''} onClick={() => setComposicion(c.id)}>{c.label}</button>
                      ))}
                    </div>
                    <button className="btn btn-primario" onClick={() => prepararJuego(composicion)} style={{ marginBottom: 10 }}>Empezar</button>
                    {jugadores.length < 3 && (
                      <p className="minimo">
                        {[0, 1, 2].map(n => <i key={n} className={n < jugadores.length ? 'on' : ''} />)}
                        Necesitás al menos 3 jugadores
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="esperando">Esperando que el anfitrión arranque<span className="puntitos" /></p>
                )}
              </div>
            </div>
          )}

          {/* ---------------- REGLAS ---------------- */}
          {pantalla === 'REGLAS' && (
            <div className="pantalla">
              <div className="panel">
                <h2 className="titulo-seccion">Cómo se juega</h2>
                <div className="reglas">
                  <div className="regla">
                    <span className="ic"><Icono nombre="rondas" size={22} /></span>
                    <div><b>12 rondas</b><p>Votás sobre la gente de esta sala, de tres formas distintas.</p></div>
                  </div>
                  <div className="regla">
                    <span className="ic"><Icono nombre="candado" size={22} /></span>
                    <div><b>Todo anónimo</b><p>Nunca se revela quién votó qué. Solo se ve el resultado, jamás quién lo eligió.</p></div>
                  </div>
                  <div className="regla">
                    <span className="ic"><Icono nombre="carta" size={22} /></span>
                    <div><b>Tu carta final</b><p>Al terminar, a cada uno le toca una carta según cómo lo vieron los demás. Hay ranking general.</p></div>
                  </div>
                </div>
                {soyAnfitrion ? (
                  <button className="btn btn-primario" onClick={iniciarJuego} style={{ marginBottom: 0 }}>Empezar a jugar</button>
                ) : (
                  <p className="esperando">Esperando al anfitrión<span className="puntitos" /></p>
                )}
              </div>
            </div>
          )}

          {/* ---------------- RONDA ---------------- */}
          {pantalla === 'RONDA' && rondaActual && (
            <div className="pantalla" key={`ronda-${rondaActual.numero}`}>
              <div className="progreso" aria-hidden="true">
                {Array.from({ length: rondaActual.total }, (_, i) => (
                  <i key={i} className={i + 1 < rondaActual.numero ? 'hecha' : i + 1 === rondaActual.numero ? 'actual' : ''} />
                ))}
              </div>
              <div className="ronda-cabecera">
                <span className="chip-tipo"><Icono nombre={TIPOS[rondaActual.tipo]?.icono || 'chispa'} size={15} />{TIPOS[rondaActual.tipo]?.label}</span>
                <span className="chip-num">Ronda {rondaActual.numero} de {rondaActual.total}</span>
              </div>

              {rondaActual.tipo === 'FC' && (
                <>
                  <h2 className="pregunta">{rondaActual.texto}</h2>
                  <div className="opciones">
                    {rondaActual.opciones.map(o => (
                      <button key={o.id} className={`opcion${opcionFCElegida === o.id ? ' elegida' : ''}`} onClick={() => votarFC(o.id)} disabled={opcionFCElegida !== null}>
                        <Avatar signo={o.avatar} size={38} />
                        <span className="nom">{o.nombre}</span>
                        {opcionFCElegida === o.id && <Icono nombre="check" size={20} />}
                      </button>
                    ))}
                  </div>
                  {opcionFCElegida && <Esperando>Esperando al resto</Esperando>}
                </>
              )}

              {rondaActual.tipo === 'RANKING' && (
                <>
                  <h2 className="pregunta chica">{rondaActual.titulo}</h2>
                  <p className="instruccion">{rondaActual.instruccion}</p>
                  <p className="ayuda">Tocá en orden: primero {rondaActual.etiqueta_1?.toLowerCase()}, último {rondaActual.etiqueta_ultima?.toLowerCase()}</p>
                  <div className="opciones">
                    {otrosParaRanking.map(j => {
                      const posicion = ordenRanking.indexOf(j.id);
                      const completo = ordenRanking.length === otrosParaRanking.length;
                      return (
                        <button key={j.id} className={`opcion${posicion !== -1 ? ' elegida' : ''}`} onClick={() => tocarJugadorRanking(j.id)} disabled={posicion !== -1 || completo}>
                          <Avatar signo={j.avatar} size={38} />
                          <span className="nom">{j.nombre}</span>
                          {posicion !== -1 && <span className="orden">{posicion + 1}°</span>}
                        </button>
                      );
                    })}
                  </div>
                  {ordenRanking.length > 0 && ordenRanking.length < otrosParaRanking.length && (
                    <button className="btn btn-fantasma btn-chico" style={{ marginTop: 14 }} onClick={deshacerUltimoRanking}>
                      <Icono nombre="deshacer" size={16} />Deshacer último
                    </button>
                  )}
                  {ordenRanking.length === otrosParaRanking.length && otrosParaRanking.length > 0 && (
                    <button className="btn btn-primario" style={{ marginTop: 14 }} onClick={confirmarRanking}>Confirmar orden</button>
                  )}
                </>
              )}

              {rondaActual.tipo === 'QUE_HARIA' && (
                <>
                  <h2 className="pregunta">{rondaActual.texto}</h2>
                  <div className="opciones">
                    {rondaActual.opciones.map(o => (
                      <button key={o.letra} className={`opcion${letraQueHariaElegida === o.letra ? ' elegida' : ''}`} onClick={() => votarQueHaria(o.letra)} disabled={letraQueHariaElegida !== null}>
                        <span className="letra">{o.letra}</span>
                        <span className="txt">{o.texto}</span>
                      </button>
                    ))}
                  </div>
                  {letraQueHariaElegida && <Esperando>Esperando al resto</Esperando>}
                </>
              )}
            </div>
          )}

          {/* ---------------- INTERMEDIO ---------------- */}
          {pantalla === 'INTERMEDIO' && resultadoRonda && (
            <div className="pantalla" key={`res-${resultadoRonda.tipo}-${rondaActual?.numero}`}>
              {resultadoRonda.tipo === 'FC' && (
                <div className="reveal">
                  <div className="halo" />
                  <p className="pre">El grupo eligió a...</p>
                  <div className="grande">
                    {resultadoRonda.ganador
                      ? <Avatar signo={resultadoRonda.ganador.avatar} size={104} />
                      : <Avatar signo="" size={104} />}
                  </div>
                  <h1 className="nombre">{resultadoRonda.ganador ? resultadoRonda.ganador.nombre : '—'}</h1>
                  <span className="votos"><Icono nombre="ojo" size={18} />{resultadoRonda.votos} {resultadoRonda.votos === 1 ? 'voto' : 'votos'}</span>
                </div>
              )}

              {resultadoRonda.tipo === 'RANKING' && (
                <div className="panel tabla">
                  <h3 className="titulo-seccion">Resultado de la ronda</h3>
                  {(() => {
                    const maxR = Math.max(1, ...resultadoRonda.resultado.map(r => r.puntos));
                    return resultadoRonda.resultado.map((r, i) => (
                      <div key={i} className={`fila${i === 0 ? ' top1' : ''}`} style={{ animationDelay: `${i * 90}ms` }}>
                        <span className="barra" style={{ '--w': `${Math.round((r.puntos / maxR) * 100)}%` }} />
                        <span className="pos">{i + 1}°</span>
                        <Avatar signo={r.avatar} size={32} />
                        <span className="nom">{r.nombre}</span>
                        <span className="pts">{r.puntos} pts</span>
                      </div>
                    ));
                  })()}
                </div>
              )}

              {resultadoRonda.tipo === 'QUE_HARIA' && (
                resultadoRonda.todosInocentes ? (
                  <div className="reveal">
                    <p className="frase">{resultadoRonda.frase}</p>
                  </div>
                ) : (
                  <div className="reveal rosa">
                    <p className="pre">El veredicto fue...</p>
                    <h1 className="nombre">{resultadoRonda.objetivos.map(o => o.nombre).join(' · ')}</h1>
                    <p className="cita">“{resultadoRonda.textoOpcion}”</p>
                  </div>
                )
              )}

              {soyAnfitrion ? (
                <button className="btn btn-primario siguiente" onClick={siguienteRonda} disabled={avanzando}>
                  Siguiente<Icono nombre="flecha" size={18} />
                </button>
              ) : (
                <p className="siguiente"><Esperando>Esperando que el anfitrión avance</Esperando></p>
              )}
            </div>
          )}

          {/* ---------------- RESULTADOS ---------------- */}
          {pantalla === 'RESULTADOS' && miResultadoFinal && datosMiCarta && (
            <div className="pantalla resultados">
              <h2 className="gancho">{cartaVolteada ? '¡Esta es tu carta!' : 'Tu carta está lista'}</h2>
              <p className="gancho-sub">{cartaVolteada ? `${datosMiCarta.rol.rareza.charAt(0)}${datosMiCarta.rol.rareza.slice(1).toLowerCase()} · ${datosMiCarta.titulo}` : 'Armada con lo que votaron los demás'}</p>

              <div className="carta-escena" style={{ '--esc': datosMiCarta.rol.glow }}>
                <Carta d={datosMiCarta} volteada={cartaVolteada} onTocar={darVueltaCarta} flotar />
              </div>

              {!cartaVolteada && <p className="toca">Tocá para darla vuelta</p>}

              {cartaVolteada && (
                <>
                  {miResultadoFinal.signo?.apertura && (
                    <div className="horoscopo"><b>El horóscopo opina</b>{miResultadoFinal.signo.apertura}</div>
                  )}

                  <div className="rasgos">
                    <div className="rasgo r1"><b>{miResultadoFinal.alineacion.titulo}</b><p>{miResultadoFinal.alineacion.descripcion}</p></div>
                    <div className="rasgo r2"><b>{miResultadoFinal.mecanica.titulo}</b><p>{miResultadoFinal.mecanica.descripcion}</p></div>
                  </div>

                  <div className="acciones">
                    <button className="btn btn-primario" onClick={compartirCarta} disabled={compartiendo}>
                      <Icono nombre="compartir" size={18} />{compartiendo ? 'Armando imagen…' : 'Compartir mi carta'}
                    </button>
                  </div>

                  <h3 className="mazo-titulo">El mazo del grupo</h3>
                  <p className="gancho-sub" style={{ marginBottom: 0 }}>Las cartas de todos los de la mesa</p>
                  <div className="mazo">
                    {rankingGeneral.map(r => (
                      <div key={r.id} className="item">
                        <Carta mini volteada d={datosCarta(r, miSala)} />
                      </div>
                    ))}
                  </div>

                  <div className="panel tabla" style={{ marginTop: 18 }}>
                    <h3 className="titulo-seccion" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                      <Icono nombre="trofeo" size={20} />Ranking de descaro
                    </h3>
                    {rankingGeneral.map((r, i) => (
                      <div key={r.id} className={`fila${i === 0 ? ' top1' : ''}`} style={{ animationDelay: `${i * 80}ms` }}>
                        <span className="barra" style={{ '--w': `${Math.round((r.puntosDescaroTotal / maxPuntos) * 100)}%` }} />
                        <span className="pos">{i === 0 ? <Icono nombre="corona" size={18} /> : `${i + 1}°`}</span>
                        <Avatar signo={r.avatarSigno} size={32} />
                        <span className="nom">{r.nombre}</span>
                        <span className="pts">{r.puntosDescaroTotal} pts</span>
                      </div>
                    ))}
                  </div>

                  <button className="btn btn-fantasma" style={{ marginTop: 18 }} onClick={() => { localStorage.removeItem('realOnes_sesion'); window.location.href = window.location.pathname; }}>
                    <Icono nombre="reiniciar" size={18} />Volver a empezar
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Imagen para compartir: fuera de pantalla, sólo la usa html2canvas */}
        {pantalla === 'RESULTADOS' && datosMiCarta && (
          <div className="export-story" ref={exportRef} aria-hidden="true">
            <div style={{ textAlign: 'center' }}>
              <div className="ex-hook">¿Qué carta te toca a vos?</div>
              <div className="ex-sub">Real Ones · el juego de votación anónima</div>
            </div>
            <div className="ex-carta"><CartaPlana d={datosMiCarta} /></div>
            <div className="ex-pie"><b>REAL ONES</b><span>{window.location.host}</span></div>
          </div>
        )}

        <button className="btn-sonido" aria-label={silencio ? 'Activar sonido' : 'Silenciar'} onClick={() => setSilencio(sonidos.alternar())}>
          <Icono nombre={silencio ? 'silencio' : 'sonido'} size={20} />
        </button>

        {aviso && <div className="toast" role="status">{aviso}</div>}
      </div>
    </>
  );
}

export default App;
