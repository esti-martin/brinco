/*
 * MECÁNICA · Pájaro (letra P)
 *
 * Un pájaro grande y redondo que vuela de derecha a izquierda describiendo una onda:
 * sube hasta el cielo y baja hasta el suelo mientras avanza.
 * Si caes encima de él, muere (y tú rebotas). Si te toca de lado o desde abajo, mueres tú.
 */
const PAJARO_VELOCIDAD = 70; // píxeles por segundo
const PAJARO_RECORRIDO = 800; // píxeles antes de volver a empezar desde el punto de partida
const PAJARO_ONDA = 70; // cuanto más grande, más larga es cada subida y bajada
const PAJARO_MEDIO = 250; // altura media de su vuelo (arriba del cuerpo)
const PAJARO_AMPLITUD = 190; // hasta dónde sube y baja; con 190 llega al suelo

Juego.registrarElemento("P", {
  crear: (x, y) => ({ x: x - 9, y: 0, w: 44, h: 40, origen: x - 9, t: 0 }),

  actualizar(pajaro, dt) {
    pajaro.t += dt;
    const avance = (pajaro.t * PAJARO_VELOCIDAD) % PAJARO_RECORRIDO;
    pajaro.x = pajaro.origen - avance;
    pajaro.y = PAJARO_MEDIO + Math.sin(avance / PAJARO_ONDA) * PAJARO_AMPLITUD;
  },

  tocar(pajaro, jugadora, J) {
    // Donde estaban los pies en el fotograma anterior
    const piesAntes = jugadora.y + jugadora.h - jugadora.vy * 0.033;
    if (jugadora.vy > 0 && piesAntes <= pajaro.y + 16) {
      pajaro.viva = false;
      J.saltar(J.ajustes.salto * 0.6);
      J.sonido("rebote");
      J.particulas(pajaro.x + 22, pajaro.y + 20, "#3A2350", 18);
    } else {
      J.morir();
    }
  },

  dibujar(ctx, p, t) {
    const cx = p.x + 22;
    const cy = p.y + 20;
    const aleteo = Math.sin(t * 14 + p.origen); // de -1 a 1

    // Alas: dos plumas a cada lado que suben y bajan
    ctx.fillStyle = "#1E1430";
    ctx.beginPath();
    ctx.ellipse(cx + 6, cy + 2 - aleteo * 6, 13, 6, 0.4 + aleteo * 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Cuerpo redondo y barriga
    ctx.fillStyle = "#2A1E3F";
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4B3A6B";
    ctx.beginPath();
    ctx.arc(cx + 3, cy + 7, 11, 0, Math.PI * 2);
    ctx.fill();

    // Pico afilado que mira a la izquierda, con dientes
    ctx.fillStyle = "#FF7A1A";
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 2);
    ctx.lineTo(cx - 28, cy + 3);
    ctx.lineTo(cx - 16, cy + 6);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(cx - 19, cy + 4);
    ctx.lineTo(cx - 23, cy + 5);
    ctx.lineTo(cx - 18, cy + 6);
    ctx.fill();

    // Ojos rojos y furiosos: blanco, pupila y cejas inclinadas
    [-9, 5].forEach((dx) => {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(cx + dx, cy - 5, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#E10600";
      ctx.beginPath();
      ctx.arc(cx + dx - 1.5, cy - 5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.arc(cx + dx - 1.5, cy - 5, 1.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy - 13);
    ctx.lineTo(cx - 3, cy - 9);
    ctx.moveTo(cx + 1, cy - 9);
    ctx.lineTo(cx + 13, cy - 13);
    ctx.stroke();
  },
});
