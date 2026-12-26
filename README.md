# Rompiente

Juego de surf 3D para navegador. Abrir `index.html`; no requiere instalación ni compilación.

- `index.html`: pantallas y estilos.
- `olas.js`: 46 olas reales (22 en Perú, 24 en el mundo) con su posición, dirección y ajustes de juego. Lugares: © colaboradores de OpenStreetMap (ODbL). Contornos: Natural Earth.
- `game.js`: física, trucos, cámara, sonido, taller y controles.
- `mar.js`: cielo HDR, agua, espuma, partículas y estela.
- `costa.js`: costa 3D de cada lugar: terreno, vegetación, pueblo, faro, muelle, islotes, botes y aves.
- `modos.js`: datos de circuitos, zonas y retos.
- `mitos.js`: criaturas. Cabezas esculpidas con campos de distancia, 10 pieles generadas por código, piezas (cuernos, tentáculos, coronas, armas), elenco y firmas.
- `poderes.js`: siete poderes elementales: partículas, rayos y onda de choque.
- `musica.js`: cinco temas originales generados por código, con guitarra de cuerda pulsada.
- `surfista.js`: cuerpo con esqueleto, ropa, peinados, tablas y poses.
- `tex/`: pieles, ojos, cabello y ropa; cada archivo se carga solo cuando se usa.
- `gente.js`: mallas, esqueleto y formas de rostro y cuerpo en base64. Lo genera `herramientas/conv.py` (Python con numpy y Pillow) a partir de los datos de `ara3d-data` 1.4.0.
- `three.min.js`: Three.js r128 (licencia MIT).

## Modos
Mangas, campeonato (3 circuitos de 4 fechas contra 7 rivales, con jueces), gira arcade (8 zonas con 6 objetivos), 5 retos, escuela de 11 pasos, práctica, duelo por turnos y ola libre.

Repetición de los últimos 11 segundos en Pausa y del mejor momento al terminar: cinco cámaras, tres velocidades y fotos. 24 trofeos en Modos > Trofeos.

## Personajes
28 monstruos, definidos en `ELENCO` (`mitos.js`): Zeus, Poseidón, Tiki, Kanaloa, Maui, Tritón, Neptuno, Anubis, Quetzalcóatl, Wiracocha, Inti, Thor, Sun Wukong, Hades, Medusa, Minotauro, Cíclope, Ra, Sobek, Fenrir, Surtr, Naylamp, Ai Apaec, Yacumama, Mama Cocha, Kraken, Hulk y Maestro Roshi. Los 26 mitológicos son diseño propio. Hulk y Maestro Roshi son versiones monstruo de personajes con dueño: solo para uso privado; quitarlos de `ELENCO`, `FIRMA` y `PODERES.DE` antes de publicar.

Cada uno tiene un poder que se enciende 10 segundos al caer un especial: Rayo, Fuego, Marea, Coloso, Viento, Sol o Sombra.

## Personalización
Criatura: 17 cabezas, 10 pieles, 3 colores, 3 tamaños y 6 armas, combinables. Cuerpo, edad, físico, 40 ajustes de rostro y cuerpo más estatura, 6 pieles, 4 colores de ojos, 13 peinados, 5 barbas, sombrero, 13 vestuarios, 4 tablas y 8 diseños. Forma de la ola ajustable, de gorda a tubo, para todos los modos (`forma` en `game.js`). Ola libre con tamaño, velocidad, viento y clima.

## Calidad
Rápida, Alta, Máxima y 4K (3840 × 2160 en pantalla 16:9). Desde Alta: escena HDR, suavizado de bordes 4x y resplandor.

## Trucos
56, listados con sus teclas en Tu estilo > Trucos (`TRU` en `game.js`).

## Controles
| Tecla | Acción |
|---|---|
| ← → (A D) | Subir y bajar la pared; girar en el aire |
| ↑ (W) | Adelante: más velocidad |
| ↓ (S) | Atrás: pisar la cola y frenar para el tubo |
| Z | Cutback |
| X | Giro: un toque 180, mantener 360; en el aire, cada toque suma 180 |
| Espacio | Salto; en el aire, cada toque hace un truco distinto (se elige con ↑, ↓, Q, F, T) |
| Q | Flotar en la cresta |
| F | Derrape al girar; en el aire, gira la tabla |
| T | Estilo |
| T dos veces | Cambio de guardia |
| T + Espacio | Parado de manos |
| E + Q + T | Firma del personaje, en el aire |
| E | Trompo en la pared; en el aire, especial con la barra llena (combina con ↑, ↓, Q, F, T) |
| C, P, M, R | Cámara, pausa, sonido, reiniciar |

Mando: A aire, X cutback, Y giro, B flotar, LB especial, RB derrape, gatillos para acelerar y frenar. También pantalla táctil.

## Licencias
Cuerpos, pieles, peinados y ropa derivados de MakeHuman, CC0 1.0.
