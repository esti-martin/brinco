/*
 * VOZ · control del muñeco con la voz (opcional)
 *
 * Palabras:
 *   "camina"         avanza a la derecha sin parar
 *   "para"           se detiene
 *   "salta"          salta hacia arriba
 *   "salta adelante" salta hacia arriba y avanza
 *
 * El micrófono no se activa hasta que la jugadora acepta la ventana de explicación.
 * El teclado funciona siempre. Este archivo no cambia el motor: usa Juego.teclas,
 * Juego.saltar y los eventos del motor (Juego.al).
 */
(function () {
  const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition;
  const TIEMPO_MAX_SALTO = 1.5; // segundos: si no aterriza antes, se suelta la tecla de salto
  const TIEMPO_CAMINAR = 0.6; // segundos que se pulsa la derecha con cada "camina"

  const estado = {
    activa: false, // el micrófono está escuchando
    caminaRestante: 0, // segundos de derecha que quedan por el último "camina"
    saltoAdelante: false,
    enSalto: false,
    tiempoSalto: 0,
    pulsaDerecha: false, // la derecha la estamos pulsando nosotros, no el teclado
    pulsaEspacio: false,
  };

  const boton = document.getElementById("boton-voz");
  const subtitulo = document.getElementById("voz-subtitulo");
  const modal = document.getElementById("modal-voz");
  const botonAceptar = document.getElementById("boton-voz-aceptar");
  const botonCancelar = document.getElementById("boton-voz-cancelar");
  let estabaJugando = false;
  let reco = null;
  let temporizadorSubtitulo = null;

  // --- Texto que se muestra al usuario -----------------------------------------

  function mostrar(texto) {
    subtitulo.textContent = texto;
    clearTimeout(temporizadorSubtitulo);
    temporizadorSubtitulo = setTimeout(() => (subtitulo.textContent = ""), 2000);
  }

  function actualizarBoton() {
    boton.setAttribute("aria-pressed", String(estado.activa));
  }

  // --- Pulsar teclas por la voz -----------------------------------------------------

  function fijarDerecha(on) {
    if (on) {
      Juego.teclas.ArrowRight = true;
      estado.pulsaDerecha = true;
    } else if (estado.pulsaDerecha) {
      Juego.teclas.ArrowRight = false;
      estado.pulsaDerecha = false;
    }
  }

  function fijarEspacio(on) {
    if (on) {
      Juego.teclas.Space = true; // mantener el salto da la altura completa
      estado.pulsaEspacio = true;
    } else if (estado.pulsaEspacio) {
      Juego.teclas.Space = false;
      estado.pulsaEspacio = false;
    }
  }

  function terminarSalto() {
    estado.enSalto = false;
    estado.saltoAdelante = false;
    fijarEspacio(false);
  }

  function saltar(adelante) {
    const j = Juego.jugadora;
    if (Juego.estado !== "jugando" || !j || !j.enSuelo) return false; // solo se salta desde el suelo
    Juego.saltar();
    Juego.sonido("salto");
    Juego.emitir("salto", j);
    estado.enSalto = true;
    estado.tiempoSalto = 0;
    estado.saltoAdelante = adelante;
    fijarEspacio(true);
    return true;
  }

  // --- Comandos ------------------------------------------------------------------

  function normalizar(texto) {
    return texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[.,;:!?¡¿]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function ejecutar(texto) {
    const t = normalizar(texto);
    if (/\bsalta adelante\b/.test(t)) {
      if (saltar(true)) mostrar(`Oído: ${texto}`);
    } else if (/\bsalta\b/.test(t)) {
      if (saltar(false)) mostrar(`Oído: ${texto}`);
    } else if (/\bcamina\b/.test(t)) {
      estado.caminaRestante = TIEMPO_CAMINAR; // pulsa la derecha un momento y para solo
      mostrar(`Oído: ${texto}`);
    } else if (/\bpara\b/.test(t)) {
      estado.caminaRestante = 0;
      estado.saltoAdelante = false;
      mostrar(`Oído: ${texto}`);
    }
  }

  // Mientras dura un "camina" (o un salto adelante), la derecha queda pulsada en cada fotograma
  Juego.al("fotograma", (dt) => {
    const jugando = Juego.estado === "jugando";
    if (estado.caminaRestante > 0) estado.caminaRestante = Math.max(0, estado.caminaRestante - dt);
    fijarDerecha(jugando && (estado.caminaRestante > 0 || estado.saltoAdelante));
    if (estado.enSalto && jugando) {
      fijarEspacio(true);
      estado.tiempoSalto += dt;
      if (estado.tiempoSalto > TIEMPO_MAX_SALTO) terminarSalto();
    }
  });
  Juego.al("aterrizar", terminarSalto);
  Juego.al("muerte", () => {
    estado.caminaRestante = 0;
    terminarSalto();
  });
  Juego.al("nivel", () => {
    estado.caminaRestante = 0;
    terminarSalto();
  });

  // --- Micrófono ---------------------------------------------------------------

  function escuchar() {
    if (!Reconocimiento) return false;
    reco = new Reconocimiento();
    reco.lang = "es-ES";
    reco.continuous = true;
    reco.interimResults = false;
    reco.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) ejecutar(e.results[i][0].transcript);
      }
    };
    reco.onend = () => {
      // El navegador corta el reconocimiento tras un rato en silencio: lo reanudamos
      if (estado.activa) setTimeout(() => arrancar(), 300);
    };
    reco.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        estado.activa = false;
        actualizarBoton();
        mostrar("El micrófono no está permitido. Puedes seguir con el teclado.");
      }
    };
    return arrancar();
  }

  function arrancar() {
    try {
      reco.start();
      return true;
    } catch (e) {
      return false; // ya estaba escuchando
    }
  }

  // --- Ventana de explicación --------------------------------------------------

  function abrirVentana() {
    estabaJugando = Juego.estado === "jugando";
    if (estabaJugando) Juego.pausar();
    modal.hidden = false;
    botonAceptar.focus();
  }

  function cerrarVentana() {
    modal.hidden = true;
    if (estabaJugando && Juego.estado === "pausa") Juego.continuar();
    estabaJugando = false;
    boton.focus();
  }

  function aceptar() {
    cerrarVentana();
    if (!Reconocimiento) {
      mostrar("Este navegador no tiene control por voz. Usa el teclado.");
      return;
    }
    estado.activa = true;
    actualizarBoton();
    escuchar();
    mostrar('Micrófono activado: di "Camina", "Para", "Salta" o "Salta adelante"');
  }

  // Con la ventana abierta, solo funcionan sus botones y Esc: el resto de teclas no llega al juego
  window.addEventListener(
    "keydown",
    (e) => {
      if (modal.hidden) return;
      if (e.code === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        cerrarVentana();
        return;
      }
      if (e.code === "Tab") {
        // Mantener el foco dentro de la ventana
        e.preventDefault();
        (document.activeElement === botonAceptar ? botonCancelar : botonAceptar).focus();
        return;
      }
      if (e.code !== "Enter" && e.code !== "Space") e.stopImmediatePropagation();
    },
    true
  );

  boton.addEventListener("click", abrirVentana);
  botonAceptar.addEventListener("click", aceptar);
  botonCancelar.addEventListener("click", cerrarVentana);
  actualizarBoton();

  // Para probar desde la consola o el navegador sin micrófono
  Juego.voz = {
    ejecutar,
    activa: () => estado.activa,
  };
})();
