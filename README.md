# Lorenzo and the Boys

Juego de surf y snowboard 3D para navegador. En el menú se elige Olas o Nieve. Abrir `index.html`; no requiere instalación ni compilación.

- `index.html`: pantallas y estilos.
- `olas.js`: 46 olas reales (22 en Perú, 24 en el mundo) con su posición, dirección y ajustes de juego. Lugares: © colaboradores de OpenStreetMap (ODbL). Contornos: Natural Earth.
- `game.js`: física del surf, cámara, sonido, taller y controles.
- `aire.js`: los trucos aéreos de los dos deportes: 48 en el mar y 48 en la nieve, y las reglas de caída.
- `nieve.js`: física del snowboard, modos, copas, récords, trofeos y escuela de nieve.
- `ladera.js`: montaña 3D: nieve, pinos, rocas, barandas, rampas, medio tubo, telesilla y avalancha.
- `montes.js`: 20 montañas reales (8 en Perú, 12 en el mundo) y el trazado de cada bajada. Los recorridos son inventados. Lugares y altitudes: © colaboradores de OpenStreetMap (ODbL).
- `mar.js`: cielo HDR, agua, espuma, partículas y estela.
- `costa.js`: costa 3D de cada lugar: terreno, vegetación, pueblo, faro, muelle, islotes, botes y aves.
- `modos.js`: datos de circuitos, zonas y retos.
- `mitos.js`: criaturas. Cabezas esculpidas con campos de distancia, 10 pieles generadas por código, piezas (cuernos, tentáculos, coronas, armas), elenco y firmas.
- `poderes.js`: siete poderes elementales: partículas, rayos y onda de choque.
- `musica.js`: siete temas originales, dos de ellos para la nieve, generados por código, con guitarra de cuerda pulsada.
- `surfista.js`: cuerpo con esqueleto, ropa, peinados, tablas y poses.
- `tex/`: pieles, ojos, cabello y ropa; cada archivo se carga solo cuando se usa.
- `gente.js`: mallas, esqueleto y formas de rostro y cuerpo en base64. Lo genera `herramientas/conv.py` (Python con numpy y Pillow) a partir de los datos de `ara3d-data` 1.4.0.
- `three.min.js`: Three.js r128 (licencia MIT).

## Modos de olas
Mangas, campeonato (3 circuitos de 4 fechas contra 7 rivales, con jueces), gira arcade (8 zonas con 6 objetivos), 5 retos, escuela de 11 pasos, práctica, duelo por turnos y ola libre.

Repetición de los últimos 11 segundos en Pausa y del mejor momento al terminar: cinco cámaras, tres velocidades y fotos. 40 trofeos: 24 de olas y 16 de nieve.

## Modos de nieve
Descenso, parque, medio tubo, salto gigante, slalom y avalancha en cada montaña, con medallas de bronce, plata y oro y récords. Copa: tres copas de cuatro fechas (slalom, parque, medio tubo y salto gigante) contra 7 rivales. Escuela de 10 pasos.

## Personajes
28 monstruos, definidos en `ELENCO` (`mitos.js`): Zeus, Poseidón, Tiki, Kanaloa, Maui, Tritón, Neptuno, Anubis, Quetzalcóatl, Wiracocha, Inti, Thor, Sun Wukong, Hades, Medusa, Minotauro, Cíclope, Ra, Sobek, Fenrir, Surtr, Naylamp, Ai Apaec, Yacumama, Mama Cocha, Kraken, Hulk y Maestro Roshi. Los 26 mitológicos son diseño propio. Hulk y Maestro Roshi son versiones monstruo de personajes con dueño: solo para uso privado; quitarlos de `ELENCO`, `FIRMA` y `PODERES.DE` antes de publicar.

Cada uno tiene un poder que se enciende 10 segundos al caer un especial: Rayo, Fuego, Marea, Coloso, Viento, Sol o Sombra.

## Personalización
Criatura: 17 cabezas, 10 pieles, 3 colores, 3 tamaños y 6 armas, combinables. Cuerpo, edad, físico, 40 ajustes de rostro y cuerpo más estatura, 6 pieles, 4 colores de ojos, 13 peinados, 5 barbas, sombrero, 13 vestuarios, 4 tablas de surf, 4 de nieve y 8 diseños. Forma de la ola ajustable, de gorda a tubo, para todos los modos (`forma` en `game.js`). Ola libre con tamaño, velocidad, viento y clima.

## Calidad
Rápida, Alta, Máxima y 4K (3840 × 2160 en pantalla 16:9). Desde Alta: escena HDR, suavizado de bordes 4x y resplandor.

## Controles
Palanca analógica en pantalla, en mando y en teclado (las teclas entran de forma gradual), y cuatro botones. Ningún truco pide más de dos botones.

| Control | Olas | Nieve | Teclado | Mando |
|---|---|---|---|---|
| Palanca a los lados | Subir y bajar la pared | Cantos | ← → (A D) | Palanca izquierda o cruceta |
| Palanca adelante | Más velocidad | Más velocidad | ↑ (W) | Palanca o gatillo derecho |
| Palanca atrás | Pisar la cola y frenar para el tubo | Frenar | ↓ (S) | Palanca o gatillo izquierdo |
| Botón 1 | Aire (cargar y soltar) | Ollie (cargar y soltar) | Espacio | A |
| Botón 2 | Cutback | Slash | Z | X |
| Botón 3 | 180/360 | 180/360 | X | B |
| Botón 4 | Estilo | Estilo | C | Y |
| Cámara, pausa, sonido, reiniciar | | | V, P, M, R | Select, Start |

En el aire cada botón tiene nueve trucos: uno por dirección de la palanca y uno sin ella. Dos botones a la vez dan otros seis y, con la barra llena, seis especiales. Los rótulos de los botones cambian según el momento. Lista completa en Tu estilo > Trucos.

Ajustes: tamaño y lado de la palanca, zona muerta, respuesta, sensibilidad, teclas, vibración y nivel de ayuda (Experto, Normal, Fácil).

## Licencias
Cuerpos, pieles, peinados y ropa derivados de MakeHuman, CC0 1.0.
