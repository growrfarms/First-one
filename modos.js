'use strict';
/* Datos de los modos: circuitos, zonas de la gira, retos y firmas. Todo es original. */
const MODOS = {
  CIRC: [
    { n: 'Circuito Costero', d: 'Rivales principiantes', k: 2200, hab: 4.6, ola: [0, 1, 0, 2] },
    { n: 'Circuito Nacional', d: 'Rivales con experiencia', k: 3200, hab: 6, ola: [1, 2, 1, 3] },
    { n: 'Circuito Mundial', d: 'La élite', k: 4400, hab: 7.2, ola: [2, 1, 3, 3] }
  ],
  PTS: [10, 8, 6, 5, 4, 3, 2, 1],
  // k: tipo de objetivo, n: cantidad o nombre del truco
  ZONAS: [
    { n: 'Caleta Vieja', d: 'Ola mansa para calentar', H: 3.4, c: 9.6, pal: 'Amanecer', vie: .1, o: [['pts', 6000], ['combo', 2000], ['boyas', 3], ['tmax', 1.5], ['truco', 'Golpe al labio'], ['giro', 180]] },
    { n: 'Punta Espina', d: 'Pared larga y limpia', H: 4, c: 10.4, pal: 'Día', vie: .2, o: [['pts', 10000], ['combo', 3000], ['boyas', 4], ['aire', 3], ['truco', 'Corte de regreso'], ['truco', 'Estilo']] },
    { n: 'Faro Roto', d: 'Viento de costado', H: 4.4, c: 11, pal: 'Tormenta', vie: .7, o: [['pts', 15000], ['combo', 4000], ['boyas', 5], ['tmax', 2.5], ['truco', 'Flotante'], ['giro', 360]] },
    { n: 'Bahía Cobriza', d: 'Tubos al atardecer', H: 4.8, c: 11.4, pal: 'Atardecer', vie: .25, o: [['pts', 20000], ['combo', 5000], ['tmax', 3.5], ['truco', 'Mano en la pared'], ['truco', 'Tabla giratoria'], ['caidas', 1]] },
    { n: 'Los Tres Picos', d: 'Rampa para aéreos', H: 5.2, c: 12, pal: 'Día', vie: .45, o: [['pts', 26000], ['combo', 6500], ['aire', 4.5], ['truco', 'Agarre estirado'], ['truco', 'Mortal'], ['giro', 540]] },
    { n: 'Isla Vidrio', d: 'Agua lisa, ola veloz', H: 5.4, c: 12.8, pal: 'Amanecer', vie: 0, o: [['pts', 32000], ['combo', 8000], ['boyas', 6], ['truco', 'Parado de manos'], ['truco', 'Del tubo al aire'], ['caidas', 1]] },
    { n: 'Muro Negro', d: 'Pesada y oscura', H: 6.2, c: 13.4, pal: 'Tormenta', vie: .9, o: [['pts', 40000], ['combo', 10000], ['tmax', 5], ['truco', 'Remolino'], ['truco', 'Cambio de agarre'], ['giro', 720]] },
    { n: 'La Catedral', d: 'La ola más grande de la gira', H: 7.6, c: 14.4, pal: 'Atardecer', vie: .5, o: [['pts', 50000], ['combo', 13000], ['boyas', 7], ['aire', 6], ['truco', 'Firma'], ['caidas', 0]] }
  ],
  RETOS: [
    { k: 'tubo', n: 'Tubo eterno', d: 'El tubo más largo en 90 s', l: 1, t: 90, u: ' s' },
    { k: 'vuelo', n: 'Vuelo alto', d: 'El aéreo más alto en 60 s', l: 2, t: 60, u: ' m' },
    { k: 'boyas', n: 'Carrera de boyas', d: 'Junta todas las que puedas en 75 s', l: 0, t: 75, u: ' boyas' },
    { k: 'vidas', n: 'Supervivencia', d: 'Tres caídas y la ola acelera sin parar', l: 1, t: 0, u: ' puntos' },
    { k: 'truco', n: 'Truco a truco', d: 'Haz el truco pedido y gana tiempo', l: 0, t: 25, u: ' trucos' }
  ],
  // firma de cada personaje: nombre, eje, vueltas
  FIRMA: [['Rayo doble', [0, 0, 1], 2], ['Vuelta del abuelo', [.4, 1, 0], 2], ['Salida de escena', [1, .3, 0], 2], ['Luna llena', [0, 0, -1], 2], ['Caracola', [.6, .8, 0], 2], ['Ojo del tifón', [0, 1, .5], 3], ['Niebla baja', [-1, .4, 0], 2], ['Forja', [0, 0, 1], 2], ['Faro giratorio', [0, 1, .25], 3], ['Charlestón', [-1, 0, .5], 2], ['Corte negro', [1, 0, 0], 3], ['Estampida', [0, 0, -1], 2], ['Tallo al viento', [.3, 1, .3], 2], ['Paradoja', [.7, 0, .7], 2], ['Entrada triunfal', [0, .6, .8], 2], ['Salud', [-.7, .5, 0], 2], ['Llave inglesa', [1, 0, 0], 2], ['Remolino de arena', [.2, 1, 0], 3], ['Panal', [.5, .5, .7], 2], ['Marea verde', [-.4, .9, 0], 2], ['Fosa', [1, -.5, 0], 2], ['Erupción', [0, .3, 1], 3], ['Eclipse', [0, .8, -.6], 2]]
};
