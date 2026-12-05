/*
 * MECÁNICA · Árbol (letra A)
 *
 * Solo es el tronco, y se ve pero no bloquea. Para subir por el árbol se usan
 * ramas de madera ("=") en las casillas de encima: se atraviesan desde abajo y se
 * pisan desde arriba, así que se puede saltar de rama en rama hasta la copa.
 */
Juego.registrarElemento("A", {
  dibujar(ctx, a) {
    ctx.fillStyle = "#6B4226";
    ctx.fillRect(a.x + 11, a.y, 10, 32);
    ctx.fillStyle = "#8A5A36";
    ctx.fillRect(a.x + 14, a.y + 4, 2, 10);
    ctx.fillRect(a.x + 17, a.y + 18, 2, 8);
  },
});
