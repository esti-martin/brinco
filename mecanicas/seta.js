/*
 * MECÁNICA · Seta (letra S)
 *
 * Una seta que rebota más alto que el suelo normal. Solo rebota si caes encima
 * desde cierta altura, así que puedes quedarte de pie sobre ella sin que te lance.
 */
Juego.registrarElemento("S", {
  crear: (x, y) => ({ x: x + 2, y: y + 4, w: 28, h: 28, aplastada: 0 }),

  actualizar(seta, dt) {
    seta.aplastada = Math.max(0, seta.aplastada - dt * 4);
  },

  tocar(seta, jugadora, J) {
    if (jugadora.vy < 200) return; // solo si cae desde arriba con fuerza
    // Más fuerte que un salto normal. Aunque se suelte el salto antes, llega a la pasarela.
    J.saltar(J.ajustes.salto * 1.8);
    seta.aplastada = 1;
    J.sonido("rebote");
    J.particulas(seta.x + 14, seta.y + 4, "#FFFFFF", 10);
  },

  dibujar(ctx, s) {
    const hundida = s.aplastada * 5;
    ctx.fillStyle = "#F5E6C8"; // tallo
    ctx.fillRect(s.x + 10, s.y + 14 + hundida, 8, 18 - hundida);
    ctx.fillStyle = "#E53935"; // sombrero
    ctx.beginPath();
    ctx.roundRect(s.x - 2, s.y + 4 + hundida, 32, 13 - hundida, [14, 14, 4, 4]);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF"; // lunares
    [[7, 9], [21, 8], [14, 5]].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.arc(s.x + dx, s.y + dy + 4 + hundida, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
  },
});
