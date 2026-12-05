/*
 * MECÁNICA · Pájaro (letra P)
 *
 * Vuela de derecha a izquierda siguiendo una onda: sube y baja mientras avanza.
 * Si caes encima de él, muere (y tú rebotas). Si te toca de lado o desde abajo, mueres tú.
 */
const PAJARO_VELOCIDAD = 70; // píxeles por segundo
const PAJARO_RECORRIDO = 800; // píxeles antes de volver a empezar desde el punto de partida
const PAJARO_ONDA = 70; // cuanto más grande, más larga es cada subida y bajada

Juego.registrarElemento("P", {
  crear: (x, y) => ({ x: x + 3, y: y + 6, w: 26, h: 18, origen: x + 3, base: y + 6, t: 0 }),

  actualizar(pajaro, dt) {
    pajaro.t += dt;
    const avance = (pajaro.t * PAJARO_VELOCIDAD) % PAJARO_RECORRIDO;
    pajaro.x = pajaro.origen - avance;
    pajaro.y = pajaro.base + Math.sin(avance / PAJARO_ONDA) * 36;
  },

  tocar(pajaro, jugadora, J) {
    // Donde estaban los pies en el fotograma anterior
    const piesAntes = jugadora.y + jugadora.h - jugadora.vy * 0.033;
    if (jugadora.vy > 0 && piesAntes <= pajaro.y + 8) {
      pajaro.viva = false;
      J.saltar(J.ajustes.salto * 0.6);
      J.sonido("rebote");
      J.particulas(pajaro.x + 13, pajaro.y + 9, "#2B2D42", 14);
    } else {
      J.morir();
    }
  },

  dibujar(ctx, p, t) {
    const cx = p.x + 13;
    const cy = p.y + 9;
    const aleteo = Math.sin(t * 14 + p.origen); // de -1 a 1
    ctx.fillStyle = "#2B2D42";
    ctx.beginPath(); // ala
    ctx.moveTo(cx + 2, cy);
    ctx.lineTo(cx + 6, cy - 4 - aleteo * 8);
    ctx.lineTo(cx - 4, cy + 1);
    ctx.fill();
    ctx.beginPath(); // cuerpo
    ctx.ellipse(cx, cy, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FF9F1C"; // pico (mira a la izquierda)
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy - 1);
    ctx.lineTo(cx - 15, cy + 1);
    ctx.lineTo(cx - 9, cy + 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF"; // ojo
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.arc(cx - 4.5, cy - 2, 1.1, 0, Math.PI * 2);
    ctx.fill();
  },
});
