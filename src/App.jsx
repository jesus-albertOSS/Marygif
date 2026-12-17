
import { useState, useRef } from "react";
import "./App.css";

function App() {
  const [mostrarRegalos, setMostrarRegalos] = useState(false);
  const [desbloqueado, setDesbloqueado] = useState(0);
  const [mensajeAbierto, setMensajeAbierto] = useState(null);

  const [mostrarFamilia, setMostrarFamilia] = useState(false);
  const [familiaDesbloqueada, setFamiliaDesbloqueada] = useState(0);
  const [personaAbierta, setPersonaAbierta] = useState(null);
  const [audioAbierto, setAudioAbierto] = useState({});

  // ESTADOS DE LOS RECUERDOS
  const [recuerdosIniciados, setRecuerdosIniciados] = useState(false);
  const [recuerdoActual, setRecuerdoActual] = useState(0);
  const [recuerdosTerminados, setRecuerdosTerminados] = useState(false);

  // MUSICA DE FONDO
  const musicaFondoRef = useRef(null);
  const musicaIniciadaRef = useRef(false);
  const audiosVozActivosRef = useRef(new Set());

  const VOLUMEN_NORMAL = 0.12;
  const VOLUMEN_VOZ = 0.04;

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
        "No importa la distancia, los días ni las circunstancias. Siempre tendrás un lugar enorme en mi corazón. Gracias por ser mi mamá. Te quiero muchísimo."
    },
    {
      titulo: "Un pequeño toque",
      icono: "🦋",
      mensaje:
        "Esto fue un poco de mi imaginación. De verdad me gustaría que fuera esta persona quien te dijera estas palabras, pero lo más cercano a eso que pude hacer fue esto. Sé que no se parece mucho y que nunca lo hará, pero espero que pueda llegar a tu corazón."
    }
  ];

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

  // LAS CINCO FOTOGRAFIAS DE RECUERDOS
  const recuerdos = [
    "/fotos/recuerdo1.jpg",
    "/fotos/recuerdo2.jpg",
    "/fotos/recuerdo3.jpg",
    "/fotos/recuerdo4.jpg",
    "/fotos/recuerdo5.jpg"
  ];

  // INICIAR MUSICA
  function iniciarMusicaFondo() {
    const musica = musicaFondoRef.current;

    if (!musica || musicaIniciadaRef.current) return;

    musica.volume = audiosVozActivosRef.current.size > 0
      ? VOLUMEN_VOZ
      : VOLUMEN_NORMAL;

    musica.play()
      .then(() => {
        musicaIniciadaRef.current = true;
      })
      .catch((error) => {
        console.error("No se pudo iniciar la música:", error);
      });
  }

  // CAMBIAR VOLUMEN CUANDO SE REPRODUCEN LAS VOCES
  function manejarAudioVoz(id, reproduciendo) {
    const musica = musicaFondoRef.current;

    if (reproduciendo) {
      audiosVozActivosRef.current.add(id);
    } else {
      audiosVozActivosRef.current.delete(id);
    }

    if (!musica || !musicaIniciadaRef.current) return;

    if (audiosVozActivosRef.current.size > 0) {
      musica.volume = VOLUMEN_VOZ;
    } else {
      musica.volume = VOLUMEN_NORMAL;
    }
  }

  // DETENER AUDIOS DE VOZ CUANDO SE CIERRA SU VENTANA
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
      musica.volume = VOLUMEN_NORMAL;
    }
  }

  // DETENER MUSICA AL FINALIZAR TODO
  function detenerMusicaFinal() {
    const musica = musicaFondoRef.current;

    const audios = document.querySelectorAll(".pagina audio");

    audios.forEach((audio) => {
      if (audio !== musica) {
        audio.pause();
        audio.currentTime = 0;
      }
    });

    audiosVozActivosRef.current.clear();

    if (musica) {
      musica.pause();
      musica.currentTime = 0;
      musica.volume = VOLUMEN_NORMAL;
    }

    musicaIniciadaRef.current = false;
  }

  // ABRIR REGALO
  function abrirRegalo(index) {
    if (index > desbloqueado) return;

    // LA MUSICA COMIENZA AL ABRIR EL PRIMER REGALO
    if (index === 0) {
      iniciarMusicaFondo();
    }

    // ABRIR LA SECCION DE LA FAMILIA
    if (index === 2) {
      setMostrarFamilia(true);
      return;
    }

    // REINICIAR PRESENTACION DE RECUERDOS
    if (index === 1) {
      setRecuerdosIniciados(false);
      setRecuerdoActual(0);
      setRecuerdosTerminados(false);
    }

    setMensajeAbierto(index);
  }

  // CONTINUAR AL SIGUIENTE REGALO
  function continuarRegalo() {
    if (mensajeAbierto === 4) {
      detenerMusicaFinal();
    } else {
      detenerAudiosVoz();
    }

    setDesbloqueado((anterior) =>
      Math.min(anterior + 1, regalos.length - 1)
    );

    setMensajeAbierto(null);
  }

  // INICIAR RECUERDOS
  function iniciarRecuerdos() {
    setRecuerdosIniciados(true);
    setRecuerdoActual(0);
    setRecuerdosTerminados(false);
  }

  // SIGUIENTE FOTOGRAFIA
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

  // TERMINAR DESCRIPCION
  function terminarDescripcion() {
    if (!personaAbierta) return;

    detenerAudiosVoz();

    const indice = familia.findIndex(
      (persona) => persona.id === personaAbierta.id
    );

    if (indice !== -1) {
      setFamiliaDesbloqueada((anterior) =>
        Math.max(anterior, indice + 1)
      );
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

  // VOLVER A FAMILIA
  function volverAFamilia() {
    detenerAudiosVoz();
    setPersonaAbierta(null);
  }

  return (
    <main className="pagina">

      {/* UNICA MUSICA AMBIENTAL */}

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

          {/* MENSAJES DE LOS REGALOS */}

          {mensajeAbierto !== null && (

            <div className="fondo-ventana">

              <div className="ventana">

                <div className="corazon">♡</div>

                <h2>{regalos[mensajeAbierto].titulo}</h2>

                <div className="flor">
                  {regalos[mensajeAbierto].icono}
                </div>

                {/* PRESENTACION DE RECUERDOS */}

                {mensajeAbierto === 1 ? (

                  <div className="sorpresa-audio">

                    {!recuerdosIniciados ? (

                      <>
                        <p>
                          He preparado cinco recuerdos especiales para ti...
                        </p>

                        <button
                          className="boton-candado"
                          onClick={iniciarRecuerdos}
                        >
                          🔒
                        </button>

                        <p className="texto-candado">
                          Toca el candado para descubrirlos ♡
                        </p>
                      </>

                    ) : !recuerdosTerminados ? (

                      <>
                        <p>
                          Un pequeño viaje por nuestros recuerdos ❤️
                        </p>

                        <p>
                          Foto {recuerdoActual + 1} de {recuerdos.length}
                        </p>

                        <img
                          src={recuerdos[recuerdoActual]}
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

                        <button
                          className="boton"
                          onClick={siguienteRecuerdo}
                        >
                          {recuerdoActual === recuerdos.length - 1
                            ? "Finalizar recuerdos ♡"
                            : "Siguiente foto ♡"}
                        </button>
                      </>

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
                  disabled={
                    mensajeAbierto === 1 && !recuerdosTerminados
                  }
                >
                  He terminado de leer ♡
                </button>

              </div>

            </div>

          )}

          {/* SECCION DE LOS HIJOS */}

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
                  {Math.min(familiaDesbloqueada + 1, 3)} de 3 hijos descubiertos ♡
                </p>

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

                {/* FOTOS Y AUDIOS DE LOS NIETOS DENTRO DE SARA */}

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
