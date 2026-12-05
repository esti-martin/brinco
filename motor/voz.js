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
  const DISTANCIA_CAMINAR = 50; // píxeles que avanza cada "camina"
  const TIEMPO_MAX_CAMINAR = 1.5; // segundos: por si se queda parado contra un muro

  const estado = {
    activa: false, // el micrófono está escuchando
    caminando: false, // avanzando el tramo de un "camina"
    x0: 0, // posición de la jugadora al empezar el "camina"
    tiempoCaminando: 0,
    saltoAdelante: false,
    enSalto: false,
    tiempoSalto: 0,
    direccion: 1, // 1 = derecha, -1 = izquierda (para "camina" y "camina atrás")
    pulsadas: new Set(), // teclas que estamos pulsando nosotros, no el teclado
  };

  const boton = document.getElementById("boton-voz");
  const subtitulo = document.getElementById("voz-subtitulo");
  const modal = document.getElementById("modal-voz");
  const botonAceptar = document.getElementById("boton-voz-aceptar");
  const botonCancelar = document.getElementById("boton-voz-cancelar");
  const botonApagar = document.getElementById("boton-voz-apagar");
  const textoIntro = document.getElementById("modal-voz-intro");
  const textoEstado = document.getElementById("modal-voz-estado");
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

  // Pulsa (on) o suelta una tecla del motor, solo si la pulsamos nosotros
  function fijarTecla(codigo, on) {
    if (on) {
      Juego.teclas[codigo] = true;
      estado.pulsadas.add(codigo);
    } else if (estado.pulsadas.has(codigo)) {
      Juego.teclas[codigo] = false;
      estado.pulsadas.delete(codigo);
    }
  }

  // Mantener el salto da la altura completa
  function fijarEspacio(on) {
    fijarTecla("Space", on);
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
    } else if (/\bcamina atras\b/.test(t) || /\bcamina\b/.test(t)) {
      const atras = /\bcamina atras\b/.test(t);
      if (Juego.estado === "jugando" && Juego.jugadora) {
        estado.caminando = true;
        estado.direccion = atras ? -1 : 1;
        estado.x0 = Juego.jugadora.x;
        estado.tiempoCaminando = 0;
      }
      mostrar(`Oído: ${texto}`);
    } else if (/\bpara\b/.test(t)) {
      estado.caminando = false;
      estado.saltoAdelante = false;
      mostrar(`Oído: ${texto}`);
    }
  }

  // Mientras avanza un "camina" (o un salto adelante), la derecha queda pulsada en cada fotograma
  Juego.al("fotograma", (dt) => {
    const jugando = Juego.estado === "jugando";
    if (estado.caminando) {
      estado.tiempoCaminando += dt;
      const j = Juego.jugadora;
      const recorrido = (j.x - estado.x0) * estado.direccion;
      // Lo que todavía avanzaría por inercia al soltar la tecla (frenado del motor)
      const inercia = (j.vx * j.vx) / (2 * Juego.ajustes.friccion);
      if (recorrido + inercia >= DISTANCIA_CAMINAR || estado.tiempoCaminando > TIEMPO_MAX_CAMINAR) {
        estado.caminando = false; // suelta la tecla: la inercia lleva el resto de la distancia
      }
    }
    const dir = estado.caminando ? estado.direccion : estado.saltoAdelante ? 1 : 0;
    fijarTecla("ArrowRight", jugando && dir === 1);
    fijarTecla("ArrowLeft", jugando && dir === -1);
    if (estado.enSalto && jugando) {
      fijarEspacio(true);
      estado.tiempoSalto += dt;
      if (estado.tiempoSalto > TIEMPO_MAX_SALTO) terminarSalto();
    }
  });
  Juego.al("aterrizar", terminarSalto);
  Juego.al("muerte", () => {
    estado.caminando = false;
    terminarSalto();
  });
  Juego.al("nivel", () => {
    estado.caminando = false;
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
      if (!estado.activa) return; // ya apagado: se ignora lo que quede por llegar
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
        if (!modal.hidden) mostrarEstadoVentana();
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
    // Si el micro ya está activo, la ventana ofrece apagarlo en vez de activarlo
    modal.hidden = false;
    mostrarEstadoVentana();
    (estado.activa ? botonApagar : botonAceptar).focus();
  }

  // Muestra la ventana según el micro esté activo o no
  function mostrarEstadoVentana() {
    const activa = estado.activa;
    textoIntro.hidden = activa;
    textoEstado.hidden = !activa;
    botonAceptar.hidden = activa;
    botonApagar.hidden = !activa;
  }

  function apagar() {
    estado.activa = false;
    try {
      if (reco) reco.stop();
    } catch (e) {
      /* ya estaba parado */
    }
    actualizarBoton();
    cerrarVentana();
    mostrar("Micrófono apagado. El teclado sigue funcionando.");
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
        // Mantener el foco dentro de la ventana, entre los botones visibles
        e.preventDefault();
        const botones = [...modal.querySelectorAll("button")].filter((b) => !b.hidden);
        const i = botones.indexOf(document.activeElement);
        botones[(i + 1) % botones.length].focus();
        return;
      }
      if (e.code !== "Enter" && e.code !== "Space") e.stopImmediatePropagation();
    },
    true
  );

  boton.addEventListener("click", abrirVentana);
  botonAceptar.addEventListener("click", aceptar);
  botonCancelar.addEventListener("click", cerrarVentana);
  botonApagar.addEventListener("click", apagar);
  actualizarBoton();

  // Para probar desde la consola o el navegador sin micrófono
  Juego.voz = {
    ejecutar,
    activa: () => estado.activa,
  };
})();
