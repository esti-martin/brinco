/*
 * Nivel 2 · El Bosque.
 *
 * Así se dibuja un nivel: cada letra es una casilla de 32 × 32 píxeles.
 *   @ inicio   # suelo   = rama o puente   ~ pantano   P pájaro
 *   S seta (rebota alto)   A tronco   o moneda   C bandera de control   G meta   . aire
 *
 * Al principio hay una pasarela con monedas: se llega con la seta. Luego, un pantano
 * pequeño que se salta de un brinco y, después, un pantano demasiado largo para saltarlo.
 * Hay que subir por los dos árboles de cada lado, de rama en rama, y cruzar el puente que
 * une sus copas. Los pájaros te matan si los tocas de lado; si caes encima de ellos, mueren.
 *
 * El fondo es un bosque de pinos: se dibuja con la opción `fondo` del nivel.
 */
const dRelleno = (n) => ".".repeat(n);

Juego.registrarNivel({
  nombre: "El Bosque",
  tema: {
    cielo: ["#8FD3B6", "#E7F6D8"],
    tierra: "#5A3E26",
    hierba: "#3F9A3A",
    madera: "#A0703E",
    jugadora: "#FF5A5F",
  },

  // Fondo de pinos frondosos, con dos capas que se mueven a distinta velocidad
  fondo(ctx, J) {
    const { ANCHO, ALTO, camara } = J;
    const azar = (n) => {
      const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
      return s - Math.floor(s);
    };

    // Un pino: tronco y tres pisos de copa, cada uno más ancho que el de arriba
    const pino = (x, base, alto, color) => {
      ctx.fillStyle = "#3D2B1F";
      ctx.fillRect(x - 3, base - alto * 0.12, 6, alto * 0.12);
      ctx.fillStyle = color;
      for (let piso = 0; piso < 3; piso++) {
        const y = base - alto * (0.1 + piso * 0.28);
        const ancho = alto * (0.3 - piso * 0.05);
        const alt = alto * 0.36;
        ctx.beginPath();
        ctx.moveTo(x, y - alt);
        ctx.quadraticCurveTo(x + ancho * 0.6, y - alt * 0.35, x + ancho, y);
        ctx.quadraticCurveTo(x, y + alt * 0.2, x - ancho, y);
        ctx.quadraticCurveTo(x - ancho * 0.6, y - alt * 0.35, x, y - alt);
        ctx.fill();
      }
    };

    const capa = (lento, altoMin, altoMax, base, color, semilla) => {
      const paso = 46;
      const desde = Math.floor((camara.x * lento) / paso) - 1;
      const hasta = desde + Math.ceil(ANCHO / paso) + 3;
      for (let i = desde; i <= hasta; i++) {
        const r = azar(i * 3.7 + semilla);
        const r2 = azar(i * 1.3 + semilla * 2);
        const x = i * paso + r2 * 20 - camara.x * lento;
        pino(x, base + r * 14, altoMin + r2 * (altoMax - altoMin), color);
      }
    };

    capa(0.25, 170, 240, ALTO - 40, "#3C7A55", 1); // lejos, más claro
    capa(0.5, 110, 170, ALTO - 10, "#22573A", 7); // cerca, más oscuro
  },

  // 17 filas: el suelo (fila 15) queda pegado al borde inferior de la pantalla
  mapa: [
    dRelleno(100), // 0
    dRelleno(100), // 1
    dRelleno(100), // 2
    dRelleno(37) + dRelleno(17) + dRelleno(46), // 3
    dRelleno(37) + dRelleno(17) + dRelleno(46), // 4
    dRelleno(42) + "o.o.o.o" + dRelleno(51), // 5 · monedas sobre el puente
    dRelleno(37) + "=".repeat(17) + dRelleno(46), // 6 · puente
    dRelleno(37) + ".A" + dRelleno(13) + "A." + dRelleno(46), // 7
    dRelleno(37) + ".A" + dRelleno(13) + "A." + dRelleno(10) + "P" + dRelleno(23) + "P" + dRelleno(11), // 8 · pájaros
    dRelleno(37) + "===" + dRelleno(11) + "===" + dRelleno(46), // 9 · ramas
    dRelleno(22) + "ooo" + dRelleno(12) + ".A" + dRelleno(13) + "A." + dRelleno(46), // 10
    dRelleno(20) + "======" + dRelleno(11) + ".A" + dRelleno(13) + "A." + dRelleno(7) + "oo" + dRelleno(37), // 11 · pasarela con monedas
    dRelleno(10) + "ooo" + dRelleno(24) + "===" + dRelleno(11) + "===" + dRelleno(6) + "====" + dRelleno(36), // 12
    dRelleno(37) + ".A" + dRelleno(13) + "A." + dRelleno(20) + "ooo" + dRelleno(23), // 13
    "..@" + dRelleno(20) + "S" + dRelleno(13) + ".A" + dRelleno(13) + "A." + dRelleno(4) + "C" + dRelleno(36) + "G" + dRelleno(4), // 14 · inicio y seta
    "#".repeat(30) + "~~" + "#".repeat(5) + "###" + "~".repeat(11) + "###" + "#".repeat(46), // 15 · suelo y pantanos
    "#".repeat(37) + "#".repeat(17) + "#".repeat(46), // 16
  ],
});
