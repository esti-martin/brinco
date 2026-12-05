/*
 * MECÁNICA · Pantano (letra ~)
 *
 * Agua turbia y moscas. Si la jugadora la toca, muere.
 * Cada casilla de pantano es mortal, así que un pantano largo no se puede saltar.
 */
Juego.registrarElemento("~", {
  crear: (x, y) => ({ x, y: y + 8, w: 32, h: 24 }), // solo la superficie y el agua cuentan

  tocar(pantano, jugadora, J) {
    J.morir();
  },

  dibujar(ctx, p, t) {
    const y0 = p.y - 8; // arriba de la casilla, donde empieza la superficie
    ctx.fillStyle = "#2F4A22";
    ctx.fillRect(p.x, y0 + 6, 32, 26);
    ctx.fillStyle = "#4B6B2E";
    ctx.beginPath();
    ctx.moveTo(p.x, y0 + 10);
    for (let x = 0; x <= 32; x += 4) {
      ctx.lineTo(p.x + x, y0 + 8 + Math.sin(t * 2 + p.x * 0.1 + x * 0.5) * 1.5);
    }
    ctx.lineTo(p.x + 32, y0 + 14);
    ctx.lineTo(p.x, y0 + 14);
    ctx.fill();

    // Burbujas lentas
    ctx.fillStyle = "#8FB35A";
    for (let i = 0; i < 2; i++) {
      const fase = (t * 0.4 + i * 0.5 + p.x * 0.01) % 1;
      ctx.beginPath();
      ctx.arc(p.x + 10 + i * 12, y0 + 26 - fase * 14, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Moscas que zumban encima del agua
    for (let k = 0; k < 2; k++) {
      const mx = p.x + 8 + k * 16 + Math.sin(t * 2 + k * 3 + p.x) * 6;
      const my = y0 - 4 + Math.cos(t * 3 + k * 2 + p.x) * 3;
      const aleteo = Math.sin(t * 22 + k) * 0.5 + 0.5;
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.beginPath();
      ctx.ellipse(mx - 2, my - 3, 3, 1.5 + aleteo, -0.4, 0, Math.PI * 2);
      ctx.ellipse(mx + 2, my - 3, 3, 1.5 + aleteo, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1A1A1A";
      ctx.beginPath();
      ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  },
});
