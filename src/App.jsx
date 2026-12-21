
import { useState, useRef } from "react";
import "./App.css";

const SIMBOLOS = ["🌸", "💗", "⭐", "🦋"];
const OBJETIVO_RECUERDOS = 12;
const MOVIMIENTOS_INICIALES = 10;

// FORMATEAR AUTOMATICAMENTE LA FECHA DEL MENSAJE DE AMOR
function formatearCodigoAmor(valor) {
  const digitos = valor.replace(/\D/g, "").slice(0, 4);

  if (digitos.length <= 2) {
    return digitos;
  }

  return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
}

// CREAR TABLERO
function crearTablero() {
  const tablero = [];

  for (let fila = 0; fila < 4; fila++) {
    for (let columna = 0; columna < 4; columna++) {
      let opciones = [...SIMBOLOS];

      if (
        columna >= 2 &&
        tablero[fila * 4 + columna - 1].simbolo ===
          tablero[fila * 4 + columna - 2].simbolo
      ) {
        opciones = opciones.filter(
          (simbolo) =>
            simbolo !== tablero[fila * 4 + columna - 1].simbolo
        );
      }

      if (
        fila >= 2 &&
        tablero[(fila - 1) * 4 + columna].simbolo ===
          tablero[(fila - 2) * 4 + columna].simbolo
      ) {
        opciones = opciones.filter(
          (simbolo) =>
            simbolo !== tablero[(fila - 1) * 4 + columna].simbolo
        );
      }

      const simbolo =
        opciones[Math.floor(Math.random() * opciones.length)];

      tablero.push({
        id: `${Date.now()}-${fila}-${columna}-${Math.random()}`,
        simbolo
      });
    }
  }

  return tablero;
}

// BUSCAR COINCIDENCIAS
function buscarCoincidencias(tablero) {
  const coincidencias = new Set();

  for (let fila = 0; fila < 4; fila++) {
    let columna = 0;

    while (columna < 4) {
      const inicio = columna;
      const simbolo = tablero[fila * 4 + columna]?.simbolo;

      if (!simbolo) {
        columna++;
        continue;
      }

      while (
        columna < 4 &&
        tablero[fila * 4 + columna]?.simbolo === simbolo
      ) {
        columna++;
      }

      if (columna - inicio >= 3) {
        for (let c = inicio; c < columna; c++) {
          coincidencias.add(fila * 4 + c);
        }
      }
    }
  }

  for (let columna = 0; columna < 4; columna++) {
    let fila = 0;

    while (fila < 4) {
      const inicio = fila;
      const simbolo = tablero[fila * 4 + columna]?.simbolo;

      if (!simbolo) {
        fila++;
        continue;
      }

      while (
        fila < 4 &&
        tablero[fila * 4 + columna]?.simbolo === simbolo
      ) {
        fila++;
      }

      if (fila - inicio >= 3) {
        for (let f = inicio; f < fila; f++) {
          coincidencias.add(f * 4 + columna);
        }
      }
    }
  }

  return coincidencias;
}

// GRAVEDAD DEL TABLERO
function aplicarGravedad(tablero) {
  const nuevoTablero = Array(16).fill(null);

  for (let columna = 0; columna < 4; columna++) {
    const piezas = [];

    for (let fila = 3; fila >= 0; fila--) {
      const pieza = tablero[fila * 4 + columna];

      if (pieza) {
        piezas.push(pieza);
      }
    }

    for (let fila = 3; fila >= 0; fila--) {
      nuevoTablero[fila * 4 + columna] =
        piezas.shift() || {
          id: `${Date.now()}-${Math.random()}`,
          simbolo: SIMBOLOS[
            Math.floor(Math.random() * SIMBOLOS.length)
          ]
        };
    }
  }

  return nuevoTablero;
}

// RESOLVER COMBINACIONES
function resolverTablero(tablero) {
  let nuevoTablero = [...tablero];
  let totalEliminadas = 0;
  let coincidencias = buscarCoincidencias(nuevoTablero);
  let intentos = 0;

  while (coincidencias.size > 0 && intentos < 30) {
    totalEliminadas += coincidencias.size;

    nuevoTablero = nuevoTablero.map((pieza, indice) =>
      coincidencias.has(indice) ? null : pieza
    );

    nuevoTablero = aplicarGravedad(nuevoTablero);
    coincidencias = buscarCoincidencias(nuevoTablero);
    intentos++;
  }

  return {
    tablero: nuevoTablero,
    eliminadas: totalEliminadas
  };
}

function App() {
  const [mostrarRegalos, setMostrarRegalos] = useState(false);
  const [desbloqueado, setDesbloqueado] = useState(0);
  const [mensajeAbierto, setMensajeAbierto] = useState(null);

  const [mostrarFamilia, setMostrarFamilia] = useState(false);
  const [familiaDesbloqueada, setFamiliaDesbloqueada] = useState(0);
  const [personaAbierta, setPersonaAbierta] = useState(null);
  const [audioAbierto, setAudioAbierto] = useState({});
  const [mostrarFinal, setMostrarFinal] = useState(false);

  // DESBLOQUEO DEL MENSAJE DE AMOR
  const [codigoAmor, setCodigoAmor] = useState("");
  const [amorDesbloqueado, setAmorDesbloqueado] = useState(false);
  const [errorCodigoAmor, setErrorCodigoAmor] = useState(false);

  // JUEGO DE RECUERDOS
  const [juegoIniciado, setJuegoIniciado] = useState(false);
  const [juegoGanado, setJuegoGanado] = useState(false);
  const [juegoPerdido, setJuegoPerdido] = useState(false);
  const [tablero, setTablero] = useState(() => crearTablero());
  const [piezaSeleccionada, setPiezaSeleccionada] = useState(null);
  const [piezasEliminadas, setPiezasEliminadas] = useState(0);
  const [movimientosRestantes, setMovimientosRestantes] = useState(
    MOVIMIENTOS_INICIALES
  );
  const [mensajeJuego, setMensajeJuego] = useState(
    "Combina tres piezas iguales para abrir el candado ♡"
  );

  // FOTOGRAFIAS DE RECUERDOS
  const [recuerdosIniciados, setRecuerdosIniciados] = useState(false);
  const [recuerdoActual, setRecuerdoActual] = useState(0);
  const [recuerdosTerminados, setRecuerdosTerminados] = useState(false);

  // MUSICA
  const musicaFondoRef = useRef(null);
  const musicaIniciadaRef = useRef(false);
  const audiosVozActivosRef = useRef(new Set());

  // CONTROL DE VOLUMEN COMPATIBLE CON MOVILES
  const audioContextRef = useRef(null);
  const gananciaMusicaRef = useRef(null);

  const VOLUMEN_NORMAL = 0.12;
  const VOLUMEN_VOZ = 0.02;

  // REGALOS
  const regalos = [
    {
      titulo: "Para mamá",
      icono: "💌",
      mensaje:
        "Mamá, hoy quiero recordarte lo especial que eres para mí. Gracias por tu amor, tus sacrificios y por estar siempre presente. Eres una persona maravillosa y me siento muy afortunado de tenerte en mi vida. ¡Feliz cumpleaños!"
    },
    {
      titulo: "Recuerdos",
      icono: "🌷",
      mensaje: ""
    },
    {
      titulo: "Lo que admiramos",
      icono: "✨",
      mensaje: ""
    },
    {
      titulo: "Un mensaje de amor",
      icono: "❤️",
      mensaje:
        "No importa la distancia, los días ni las circunstancias. Siempre tendrás un lugar enorme en nuestros corazones. Gracias por ser nuestra mamá. Te queremos muchísimo."
    },
    {
      titulo: "Un pequeño toque",
      icono: "🦋",
      mensaje:
        "Esto fue un poco de mi imaginación. De verdad me gustaría que fuera esta persona quien te dijera estas palabras, pero lo más cercano a eso que pude hacer fue esto, espero que pueda llegar a tu corazón."
    }
  ];

  // FAMILIA
  const familia = [
    {
      id: "sara",
      nombre: "Sara",
      foto: "/fotos/sara.jpg",
      descripcion: "Una hija que te quiere mucho.",
      audio: "/audio/sara.mp3"
    },
    {
      id: "alinson",
      nombre: "Alinson",
      foto: "/fotos/alinson.jpg",
      descripcion: "Un hijo que te quiere mucho.",
      audio: "/audio/alinson.mp3"
    },
    {
      id: "jesus",
      nombre: "Jesús",
      foto: "/fotos/jesus.jpg",
      descripcion: "Un hijo que te quiere mucho.",
      audio: "/audio/jesus.mp3"
    }
  ];

  // NIETOS
  const nietos = [
    {
      id: "nieto1",
      nombre: "Hannah",
      foto: "/fotos/nieto1.jpg",
      descripcion: "Una chiquita que te quiere muchisimo.",
      audio: "/audio/nieto1.mp3"
    },
    {
      id: "nieto2",
      nombre: "Fabian",
      foto: "/fotos/nieto2.jpg",
      descripcion: "Un chiquito que te quiere muchisimo.",
      audio: "/audio/nieto2.mp3"
    }
  ];

  // RECUERDOS CON DESCRIPCIONES INDIVIDUALES
  // Puedes cambiar cada descripción por el texto que quieras.
  const recuerdos = [
    {
      foto: "/fotos/recuerdo1.jpg",
      descripcion:
        "Una hija y unos nietos que te aman mucho y estan muy orgullosos. ❤️"
    },
    {
      foto: "/fotos/recuerdo2.jpg",
      descripcion:
        "Un hijo que te ama mucho y se le hace dificil expresartelo. 🌷"
    },
    {
      foto: "/fotos/recuerdo3.jpg",
      descripcion:
        "Un hijo que te ama mucho y siempre estara para ti. 💗"
    },
    {
      foto: "/fotos/recuerdo4.jpg",
      descripcion:
        "Tus pequeñas creaciones felices de tener a una mama como usted. 🦋"
    },
    {
      foto: "/fotos/recuerdo5.jpg",
      descripcion:
        "Un amor donde siempre tendras un corazon que te ama. ❤️"
    }
  ];

  // COMPROBAR FECHA DEL MENSAJE DE AMOR
  function comprobarCodigoAmor() {
    if (codigoAmor.trim() === "06/09") {
      setAmorDesbloqueado(true);
      setErrorCodigoAmor(false);
      setCodigoAmor("");
    } else {
      setErrorCodigoAmor(true);
    }
  }

  // CAMBIAR VOLUMEN DE LA MUSICA
  function cambiarVolumenMusica(volumen) {
    const musica = musicaFondoRef.current;
    const contexto = audioContextRef.current;
    const ganancia = gananciaMusicaRef.current;

    if (!musica) return;

    if (contexto && ganancia) {
      ganancia.gain.cancelScheduledValues(contexto.currentTime);
      ganancia.gain.setTargetAtTime(
        volumen,
        contexto.currentTime,
        0.08
      );
    } else {
      musica.volume = volumen;
    }
  }

  // INICIAR MUSICA DE FONDO
  async function iniciarMusicaFondo() {
    const musica = musicaFondoRef.current;

    if (!musica || musicaIniciadaRef.current) return;

    try {
      if (!audioContextRef.current) {
        const AudioContextClass =
          window.AudioContext || window.webkitAudioContext;

        if (AudioContextClass) {
          const contexto = new AudioContextClass();
          const fuente = contexto.createMediaElementSource(musica);
          const ganancia = contexto.createGain();

          fuente.connect(ganancia);
          ganancia.connect(contexto.destination);

          audioContextRef.current = contexto;
          gananciaMusicaRef.current = ganancia;

          musica.volume = 1;
        }
      }

      const contexto = audioContextRef.current;

      if (contexto && contexto.state !== "running") {
        await contexto.resume();
      }

      const volumenInicial =
        audiosVozActivosRef.current.size > 0
          ? VOLUMEN_VOZ
          : VOLUMEN_NORMAL;

      cambiarVolumenMusica(volumenInicial);
      await musica.play();
      musicaIniciadaRef.current = true;
    } catch (error) {
      console.error("No se pudo iniciar o controlar la música:", error);
    }
  }

  // CONTROLAR VOLUMEN DE LAS VOCES
  function manejarAudioVoz(id, reproduciendo) {
    if (reproduciendo) {
      audiosVozActivosRef.current.add(id);
    } else {
      audiosVozActivosRef.current.delete(id);
    }

    if (!musicaIniciadaRef.current) return;

    cambiarVolumenMusica(
      audiosVozActivosRef.current.size > 0
        ? VOLUMEN_VOZ
        : VOLUMEN_NORMAL
    );
  }

  // DETENER VOCES
  function detenerAudiosVoz() {
    const audios = document.querySelectorAll(".pagina audio");

    audios.forEach((audio) => {
      if (audio !== musicaFondoRef.current) {
        audio.pause();
        audio.currentTime = 0;
      }
    });

    audiosVozActivosRef.current.clear();

    const musica = musicaFondoRef.current;

    if (musica && musicaIniciadaRef.current) {
      cambiarVolumenMusica(VOLUMEN_NORMAL);
    }
  }

  // ABRIR REGALO
  function abrirRegalo(index) {
    if (index > desbloqueado) return;

    if (index === 4) {
      setMostrarFinal(false);
    }

    if (index === 0) {
      iniciarMusicaFondo();
    }

    if (index === 2) {
      setMostrarFamilia(true);
      return;
    }

    if (index === 1) {
      setJuegoIniciado(false);
      setJuegoGanado(false);
      setJuegoPerdido(false);
      setTablero(crearTablero());
      setPiezaSeleccionada(null);
      setPiezasEliminadas(0);
      setMovimientosRestantes(MOVIMIENTOS_INICIALES);
      setMensajeJuego(
        "Combina tres piezas iguales para abrir el candado ♡"
      );
      setRecuerdosIniciados(false);
      setRecuerdoActual(0);
      setRecuerdosTerminados(false);
    }

    setMensajeAbierto(index);
  }

  // COMPROBAR SI EL REGALO ACTUAL ESTA COMPLETADO
  function puedeTerminarRegalo() {
    if (mensajeAbierto === null) return false;
    if (mensajeAbierto === 0) return true;
    if (mensajeAbierto === 1) return recuerdosTerminados;
    if (mensajeAbierto === 3) return amorDesbloqueado;
    if (mensajeAbierto === 4) return Boolean(audioAbierto.abuelo);
    return false;
  }

  // CONTINUAR REGALOS
  function continuarRegalo() {
    if (!puedeTerminarRegalo()) return;

    detenerAudiosVoz();

    // AL TERMINAR EL ULTIMO REGALO, MOSTRAR EL MENSAJE FINAL
    if (mensajeAbierto === 4) {
      setMensajeAbierto(null);
      setMostrarFinal(true);
      return;
    }

    setDesbloqueado((anterior) =>
      Math.min(anterior + 1, regalos.length - 1)
    );

    setMensajeAbierto(null);
  }

  // INICIAR JUEGO
  function iniciarRecuerdos() {
    setJuegoIniciado(true);
    setJuegoGanado(false);
    setJuegoPerdido(false);
    setTablero(crearTablero());
    setPiezaSeleccionada(null);
    setPiezasEliminadas(0);
    setMovimientosRestantes(MOVIMIENTOS_INICIALES);
    setMensajeJuego("¡Vamos a encontrar las combinaciones! ♡");
  }

  // INTERCAMBIAR PIEZAS ADYACENTES
  function seleccionarPieza(indice) {
    if (juegoGanado || juegoPerdido) return;

    if (piezaSeleccionada === null) {
      setPiezaSeleccionada(indice);
      setMensajeJuego(
        "Ahora elige otra pieza que esté al lado ♡"
      );
      return;
    }

    if (piezaSeleccionada === indice) {
      setPiezaSeleccionada(null);
      setMensajeJuego("Selecciona otra pieza para intercambiarla.");
      return;
    }

    // SOLO PERMITIR INTERCAMBIOS ENTRE PIEZAS QUE SE TOCAN
    const fila1 = Math.floor(piezaSeleccionada / 4);
    const columna1 = piezaSeleccionada % 4;
    const fila2 = Math.floor(indice / 4);
    const columna2 = indice % 4;

    const sonAdyacentes =
      Math.abs(fila1 - fila2) + Math.abs(columna1 - columna2) === 1;

    if (!sonAdyacentes) {
      setPiezaSeleccionada(null);
      setMensajeJuego("Solo puedes mover piezas que estén al lado ♡");
      return;
    }

    const nuevoTablero = [...tablero];

    const temporal = nuevoTablero[piezaSeleccionada];
    nuevoTablero[piezaSeleccionada] = nuevoTablero[indice];
    nuevoTablero[indice] = temporal;

    const coincidencias = buscarCoincidencias(nuevoTablero);
    const nuevosMovimientos = movimientosRestantes - 1;

    // SI NO HAY COMBINACION, CONSERVAR EL INTERCAMBIO
    if (coincidencias.size === 0) {
      setTablero(nuevoTablero);
      setPiezaSeleccionada(null);
      setMovimientosRestantes(nuevosMovimientos);

      if (nuevosMovimientos <= 0) {
        setJuegoPerdido(true);
        setMensajeJuego(
          "¡Se acabaron los movimientos! Inténtalo otra vez ❤️"
        );
      } else {
        setMensajeJuego(
          "Las piezas se han movido. ¡Busca una combinación! ♡"
        );
      }

      return;
    }

    // SI HAY COMBINACION, ELIMINAR PIEZAS
    const resultado = resolverTablero(nuevoTablero);
    const nuevoTotal = piezasEliminadas + resultado.eliminadas;

    setTablero(resultado.tablero);
    setPiezaSeleccionada(null);
    setPiezasEliminadas(nuevoTotal);
    setMovimientosRestantes(nuevosMovimientos);

    if (nuevoTotal >= OBJETIVO_RECUERDOS) {
      setJuegoGanado(true);
      setMensajeJuego(
        "¡Lo conseguiste! El candado se ha abierto ❤️"
      );
    } else if (nuevosMovimientos <= 0) {
      setJuegoPerdido(true);
      setMensajeJuego(
        "¡Casi lo consigues! Puedes intentarlo otra vez."
      );
    } else {
      setMensajeJuego(
        "¡Muy bien! Has conseguido una combinación ❤️"
      );
    }
  }

  function reiniciarJuego() {
    iniciarRecuerdos();
  }

  function abrirFotosRecuerdos() {
    setRecuerdosIniciados(true);
    setRecuerdoActual(0);
    setRecuerdosTerminados(false);
  }

  function siguienteRecuerdo() {
    if (recuerdoActual < recuerdos.length - 1) {
      setRecuerdoActual((anterior) => anterior + 1);
    } else {
      setRecuerdosTerminados(true);
    }
  }

  // ABRIR PERSONA
  function abrirPersona(persona) {
    setPersonaAbierta(persona);
  }

  // TERMINAR DESCRIPCION DE CADA HIJO
  function terminarDescripcion() {
    if (!personaAbierta) return;

    detenerAudiosVoz();

    const indice = familia.findIndex(
      (persona) => persona.id === personaAbierta.id
    );

    if (indice !== -1) {
      const nuevoProgreso = indice + 1;

      setFamiliaDesbloqueada((anterior) =>
        Math.max(anterior, nuevoProgreso)
      );

      if (nuevoProgreso === familia.length) {
        setDesbloqueado((anterior) => Math.max(anterior, 3));
      }
    }

    setPersonaAbierta(null);
  }

  // DESBLOQUEAR AUDIO
  function desbloquearAudio(id) {
    setAudioAbierto((anterior) => ({
      ...anterior,
      [id]: true
    }));
  }

  function volverAFamilia() {
    detenerAudiosVoz();
    setPersonaAbierta(null);
  }

  // TERMINAR LO QUE ADMIRAMOS
  function terminarFamilia() {
    if (familiaDesbloqueada < familia.length) return;

    detenerAudiosVoz();
    setPersonaAbierta(null);
    setMostrarFamilia(false);

    setDesbloqueado((anterior) => Math.max(anterior, 3));
  }

  return (
    <main className="pagina">

      <audio
        ref={musicaFondoRef}
        src="/audio/fondo.mp3"
        loop
        preload="auto"
      />

      {!mostrarRegalos ? (

        <section className="portada">

          <p className="subtitulo">UN DÍA MUY ESPECIAL</p>

          <h1>¡Feliz cumpleaños!</h1>
          <h2>María ♡</h2>

          <p className="descripcion">
            Hoy el mundo celebra la suerte de tenerte.
          </p>

          <div className="decoracion">
            🌸 ✨ 🌷 ✨ 🌸
          </div>

          <p className="invitacion">
            He preparado algo muy especial para ti...
          </p>

          <button
            className="boton"
            onClick={() => setMostrarRegalos(true)}
          >
            Descubrir mi regalo ♡
          </button>

        </section>

      ) : (

        <section className="regalos">

          <p className="subtitulo">CON TODO MI CARIÑO</p>

          <h1>Para ti, mamá ♡</h1>

          <p className="descripcion">
            Cinco pequeños regalos para ti.
          </p>

          <div className="lista-regalos">

            {regalos.map((regalo, index) => (
              <button
                key={index}
                className={`regalo ${
                  index <= desbloqueado ? "activo" : "bloqueado"
                } ${index === 4 ? "ultimo-regalo" : ""}`}
                onClick={() => abrirRegalo(index)}
                disabled={index > desbloqueado}
              >
                <span className="icono">
                  {index <= desbloqueado ? regalo.icono : "🔒"}
                </span>

                <span>{regalo.titulo}</span>
              </button>
            ))}

          </div>

          <p className="progreso">
            {desbloqueado + 1} de {regalos.length} regalos desbloqueados ♡
          </p>

          {/* VENTANA DE CADA REGALO */}
          {mensajeAbierto !== null && (

            <div className="fondo-ventana">

              <div className="ventana">

                <div className="corazon">♡</div>

                <h2>{regalos[mensajeAbierto].titulo}</h2>

                <div className="flor">
                  {regalos[mensajeAbierto].icono}
                </div>

                {/* RECUERDOS */}
                {mensajeAbierto === 1 ? (

                  <div className="sorpresa-audio">

                    {!juegoIniciado ? (

                      <>
                        <p>
                          Antes de descubrir nuestros recuerdos,
                          tendrás que abrir este pequeño candado.
                        </p>

                        <p>
                          ¡Combina las piezas para conseguirlo! ❤️
                        </p>

                        <button
                          className="boton-candado"
                          onClick={iniciarRecuerdos}
                        >
                          🔒
                        </button>

                        <p className="texto-candado">
                          Toca el candado para comenzar ♡
                        </p>
                      </>

                    ) : !juegoGanado && !juegoPerdido ? (

                      <div className="juego-recuerdos">

                        <h3>Un pequeño desafío para ti ♡</h3>

                        <p className="instrucciones-juego">
                          ¡Se que conoces este juego! mama
                        </p>

                        <div className="marcador-juego">

                          <div>
                            <span>Eliminadas</span>
                            <strong>
                              {Math.min(
                                piezasEliminadas,
                                OBJETIVO_RECUERDOS
                              )}
                              /{OBJETIVO_RECUERDOS}
                            </strong>
                          </div>

                          <div>
                            <span>Movimientos</span>
                            <strong>{movimientosRestantes}</strong>
                          </div>

                        </div>

                        <div className="barra-progreso-juego">
                          <div
                            className="barra-progreso-llenado"
                            style={{
                              width: `${Math.min(
                                (piezasEliminadas /
                                  OBJETIVO_RECUERDOS) * 100,
                                100
                              )}%`
                            }}
                          />
                        </div>

                        <div className="tablero-juego">

                          {tablero.map((pieza, indice) => (

                            <button
                              key={pieza.id}
                              className={`pieza-juego ${
                                piezaSeleccionada === indice
                                  ? "pieza-seleccionada"
                                  : ""
                              }`}
                              onClick={() => seleccionarPieza(indice)}
                              aria-label={`Pieza ${pieza.simbolo}`}
                            >
                              {pieza.simbolo}
                            </button>

                          ))}

                        </div>

                        <p className="mensaje-juego">
                          {mensajeJuego}
                        </p>

                        <button
                          className="boton-secundario-juego"
                          onClick={reiniciarJuego}
                        >
                          Empezar de nuevo
                        </button>

                      </div>

                    ) : juegoPerdido ? (

                      <div className="resultado-juego">

                        <div className="candado-abierto">💗</div>

                        <h2>¡No te rindas!</h2>

                        <p>
                          Cada intento nos acerca a nuestros recuerdos.
                          ¡Vamos una vez más!
                        </p>

                        <button
                          className="boton"
                          onClick={reiniciarJuego}
                        >
                          Intentarlo otra vez ♡
                        </button>

                      </div>

                    ) : !recuerdosIniciados ? (

                      <div className="resultado-juego">

                        <div className="candado-abierto">🔓</div>

                        <h2>¡Lo conseguiste, mamá!</h2>

                        <p>
                          Has abierto el candado. Ahora puedes descubrir
                          nuestros cinco recuerdos especiales.
                        </p>

                        <button
                          className="boton"
                          onClick={abrirFotosRecuerdos}
                        >
                          Descubrir mis recuerdos ♡
                        </button>

                      </div>

                    ) : !recuerdosTerminados ? (

                      <div className="recuerdo-individual">

                        <p>
                          Un pequeño viaje por nuestros recuerdos ❤️
                        </p>

                        <p>
                          Foto {recuerdoActual + 1} de {recuerdos.length}
                        </p>

                        <img
                          src={recuerdos[recuerdoActual].foto}
                          alt={`Recuerdo ${recuerdoActual + 1}`}
                          style={{
                            width: "100%",
                            maxWidth: "420px",
                            maxHeight: "360px",
                            objectFit: "contain",
                            borderRadius: "18px",
                            margin: "15px auto",
                            display: "block"
                          }}
                        />

                        {/* DESCRIPCION PERSONALIZADA DE CADA FOTO */}
                        <div className="descripcion-recuerdo">
                          <p>
                            {recuerdos[recuerdoActual].descripcion}
                          </p>
                        </div>

                        <button
                          className="boton"
                          onClick={siguienteRecuerdo}
                        >
                          {recuerdoActual === recuerdos.length - 1
                            ? "Finalizar recuerdos ♡"
                            : "Siguiente foto ♡"}
                        </button>

                      </div>

                    ) : (

                      <div>

                        <div className="flor">❤️</div>

                        <h2>¡Te amamos!</h2>

                        <p>
                          Gracias por todos los recuerdos, por tu amor
                          y por cada momento que nos has regalado.
                        </p>

                      </div>

                    )}

                  </div>

                ) : mensajeAbierto === 3 ? (

                  /* MENSAJE DE AMOR CON AUDIO SECRETO */
                  <div className="sorpresa-audio">

                    <p>{regalos[mensajeAbierto].mensaje}</p>

                    <p>
                      Adicional a esto tu Esposo, Te quiere decirte algo. Su cumpleaños desbloqueara su candado. ❤️
                    </p>

                    {!amorDesbloqueado ? (

                      <>

                        <button
                          className="boton-candado"
                          onClick={() => {
                            setCodigoAmor("");
                            setErrorCodigoAmor(false);
                          }}
                        >
                          🔒
                        </button>

                        <p className="texto-candado">
                          Hay una sorpresa esperando por ti. ♡
                        </p>

                        {/* FECHA CORREGIBLE: PERMITE BORRAR Y VOLVER A ESCRIBIR */}
                        <input
                          type="text"
                          inputMode="numeric"
                          value={codigoAmor}
                          onChange={(e) => {
                            setCodigoAmor(
                              formatearCodigoAmor(e.target.value)
                            );
                            setErrorCodigoAmor(false);
                          }}
                          placeholder="DD/MM"
                          maxLength={5}
                          style={{
                            display: "block",
                            width: "100%",
                            maxWidth: "180px",
                            margin: "12px auto",
                            padding: "12px",
                            textAlign: "center",
                            borderRadius: "12px",
                            border: "1px solid #e8a9c5",
                            fontSize: "18px"
                          }}
                        />

                        <button
                          className="boton"
                          onClick={comprobarCodigoAmor}
                        >
                          Abrir sorpresa ♡
                        </button>

                        {errorCodigoAmor && (
                          <p style={{ color: "#d94b75" }}>
                            Esa fecha no es correcta. Inténtalo de nuevo ❤️
                          </p>
                        )}

                      </>

                    ) : (

                      <div className="audio-revelado">

                        <div className="candado-abierto">🔓</div>

                        <p>Un mensaje especial para ti, mamá. ❤️</p>

                        <audio
                          controls
                          preload="auto"
                          onPlay={() => manejarAudioVoz("amor", true)}
                          onPause={() => manejarAudioVoz("amor", false)}
                          onEnded={() => manejarAudioVoz("amor", false)}
                        >
                          <source
                            src="/audio/amor.mp3"
                            type="audio/mpeg"
                          />
                          Tu navegador no puede reproducir este audio.
                        </audio>

                      </div>

                    )}

                  </div>

                ) : (

                  <p>{regalos[mensajeAbierto].mensaje}</p>

                )}

                {/* AUDIO DEL ABUELO */}
                {mensajeAbierto === 4 && (

                  <div className="sorpresa-audio">

                    {!audioAbierto.abuelo ? (

                      <button
                        className="boton-candado"
                        onClick={() => desbloquearAudio("abuelo")}
                      >
                        🔒
                      </button>

                    ) : (

                      <div className="audio-revelado">

                        <div className="candado-abierto">🔓</div>

                        <p>Un último regalo para ti, mamá ❤️</p>

                        <audio
                          controls
                          preload="auto"
                          onPlay={() => manejarAudioVoz("abuelo", true)}
                          onPause={() => manejarAudioVoz("abuelo", false)}
                          onEnded={() => manejarAudioVoz("abuelo", false)}
                        >
                          <source
                            src="/audio/abuelo.mp3"
                            type="audio/mpeg"
                          />
                          Tu navegador no puede reproducir este audio.
                        </audio>

                      </div>

                    )}

                  </div>

                )}

                <p className="firma">
                  Con todo mi amor ❤️
                </p>

                <button
                  className="boton"
                  onClick={continuarRegalo}
                  disabled={!puedeTerminarRegalo()}
                >
                  He terminado de leer ♡
                </button>

              </div>

            </div>

          )}

          {/* MENSAJE FINAL DE CUMPLEAÑOS */}
          {mostrarFinal && (
            <div className="fondo-ventana">
              <div className="ventana">

                <button
                  className="cerrar-ventana"
                  onClick={() => setMostrarFinal(false)}
                >
                  ✕
                </button>

                <div className="corazon">♡</div>

                <h2>¡Felicidades por este día tan especial!</h2>

                <div className="flor">🌸</div>

                <p>
                  Espero que te haya gustado este pequeño detalle,
                  hecho con muchísimo amor.
                </p>

                <h2>¡Te amamos! ❤️</h2>

                <p className="firma">Con todo nuestro cariño ♡</p>
              </div>
            </div>
          )}

          {/* LO QUE ADMIRAMOS */}
          {mostrarFamilia && (

            <div className="fondo-ventana">

              <div className="ventana ventana-familia">

                <button
                  className="cerrar-ventana"
                  onClick={() => {
                    detenerAudiosVoz();
                    setMostrarFamilia(false);
                    setPersonaAbierta(null);
                  }}
                >
                  ✕
                </button>

                <div className="corazon">♡</div>

                <h2>Lo que admiramos</h2>

                <p>
                  Tres personas, tres corazones y mucho amor para ti.
                </p>

                <div className="lista-familia">

                  {familia.map((persona, index) => (

                    <button
                      key={persona.id}
                      className={`tarjeta-familia ${
                        index <= familiaDesbloqueada
                          ? "activo"
                          : "bloqueado"
                      }`}
                      disabled={index > familiaDesbloqueada}
                      onClick={() => abrirPersona(persona)}
                    >

                      <div className="contenedor-foto">

                        <img
                          src={persona.foto}
                          alt={persona.nombre}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />

                        {index > familiaDesbloqueada && (
                          <span className="candado-foto">🔒</span>
                        )}

                      </div>

                      <strong>{persona.nombre}</strong>

                      <span>
                        {index <= familiaDesbloqueada
                          ? "Toca para descubrir ♡"
                          : "Primero descubre el anterior"}
                      </span>

                    </button>

                  ))}

                </div>

                <p className="progreso">
                  {Math.min(familiaDesbloqueada, familia.length)} de {familia.length} hijos descubiertos ♡
                </p>

                <button
                  className="boton"
                  onClick={terminarFamilia}
                  disabled={familiaDesbloqueada < familia.length}
                >
                  He terminado de leer ♡
                </button>

              </div>

            </div>

          )}

          {/* DESCRIPCION DE CADA HIJO */}
          {personaAbierta && (

            <div className="fondo-ventana">

              <div className="ventana ventana-persona">

                <button
                  className="cerrar-ventana"
                  onClick={volverAFamilia}
                >
                  ✕
                </button>

                <div className="corazon">♡</div>

                <h2>{personaAbierta.nombre}</h2>

                <img
                  className="foto-persona"
                  src={personaAbierta.foto}
                  alt={personaAbierta.nombre}
                />

                <p>{personaAbierta.descripcion}</p>

                {/* NIETOS DE SARA */}
                {personaAbierta.id === "sara" && (

                  <div className="seccion-nietos">

                    <h2>Lo que piensan tus nietos ❤️</h2>

                    <p>
                      Ellos también tienen algo que decirte.
                    </p>

                    <div className="lista-nietos">

                      {nietos.map((nieto) => (

                        <div className="tarjeta-nieto" key={nieto.id}>

                          <img
                            src={nieto.foto}
                            alt={nieto.nombre}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />

                          <strong>{nieto.nombre}</strong>

                          <p>{nieto.descripcion}</p>

                          {!audioAbierto[nieto.id] ? (

                            <button
                              className="boton-candado"
                              onClick={() => desbloquearAudio(nieto.id)}
                            >
                              🔒
                            </button>

                          ) : (

                            <div className="audio-revelado">

                              <span className="candado-abierto">🔓</span>

                              <audio
                                controls
                                preload="auto"
                                onPlay={() =>
                                  manejarAudioVoz(nieto.id, true)
                                }
                                onPause={() =>
                                  manejarAudioVoz(nieto.id, false)
                                }
                                onEnded={() =>
                                  manejarAudioVoz(nieto.id, false)
                                }
                              >

                                <source
                                  src={nieto.audio}
                                  type="audio/mpeg"
                                />

                                Tu navegador no puede reproducir este audio.

                              </audio>

                            </div>

                          )}

                        </div>

                      ))}

                    </div>

                  </div>

                )}

                {/* AUDIO DEL HIJO */}
                <div className="sorpresa-audio">

                  {!audioAbierto[personaAbierta.id] ? (

                    <>
                      <p>Tengo algo más para decirte...</p>

                      <button
                        className="boton-candado"
                        onClick={() =>
                          desbloquearAudio(personaAbierta.id)
                        }
                      >
                        🔒
                      </button>

                      <p className="texto-candado">
                        Toca el candado para escuchar mi voz ♡
                      </p>
                    </>

                  ) : (

                    <div className="audio-revelado">

                      <div className="candado-abierto">🔓</div>

                      <p>Un mensaje especial para ti ❤️</p>

                      <audio
                        controls
                        preload="auto"
                        onPlay={() =>
                          manejarAudioVoz(personaAbierta.id, true)
                        }
                        onPause={() =>
                          manejarAudioVoz(personaAbierta.id, false)
                        }
                        onEnded={() =>
                          manejarAudioVoz(personaAbierta.id, false)
                        }
                      >

                        <source
                          src={personaAbierta.audio}
                          type="audio/mpeg"
                        />

                        Tu navegador no puede reproducir este audio.

                      </audio>

                    </div>

                  )}

                </div>

                <button
                  className="boton"
                  onClick={terminarDescripcion}
                >
                  He terminado de leer ♡
                </button>

              </div>

            </div>

          )}

        </section>

      )}

    </main>
  );
}

export default App;
