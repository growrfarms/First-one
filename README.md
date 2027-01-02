# Lorenzo and the Boys

Juego 3D de surf, snowboard y downhill en longboard para navegador. En el menú se elige Olas, Nieve o Asfalto. Abrir `index.html`; no requiere instalación ni compilación.

- `index.html`: pantallas y estilos.
- `olas.js`: 46 olas reales (22 en Perú, 24 en el mundo) con su posición, dirección y ajustes de juego. Lugares: © colaboradores de OpenStreetMap (ODbL). Contornos: Natural Earth.
- `playas.js`: carácter propio de cada ola: tamaño, velocidad, forma de la pared, color del agua, luz, orilla e hitos.
- `game.js`: física del surf, cámara, sonido, taller y controles.
- `aire.js`: los trucos aéreos de surf y nieve: 48 en el mar y 48 en la nieve, y las reglas de caída.
- `nieve.js`: física del snowboard, modos, copas, récords, trofeos y escuela de nieve.
- `ladera.js`: montaña 3D: nieve virgen, pinos, rocas, cornisas, labios de viento, quebradas, troncos y avalancha. Sin pistas, postes ni letreros.
- `montes.js`: 20 montañas reales (8 en Perú, 12 en el mundo) y el relieve de cada bajada. Los recorridos son inventados. Lugares y altitudes: © colaboradores de OpenStreetMap (ODbL).
- `bajada.js`: física del longboard, derrapes, turbo, rivales, modos, copas, récords, trofeos y escuela de downhill.
- `carretera.js`: carretera 3D: asfalto, laderas, vegetación, barandas, señales, marcas de goma y arcos.
- `rutas.js`: 12 rutas (6 en Perú, 6 en el mundo) y el trazado de cada una. Los lugares existen; los trazados son inventados.
- `mar.js`: cielo HDR, agua, espuma, partículas y estela.
- `costa.js`: costa 3D de cada lugar: terreno, vegetación, pueblo, faro, muelle, islotes, botes y aves.
- `modos.js`: datos de circuitos, zonas y retos.
- `mitos.js`: criaturas. Cabezas esculpidas con campos de distancia, 10 pieles generadas por código, piezas (cuernos, tentáculos, coronas, armas), elenco y firmas.
- `humanos.js`: los 12 personajes humanos, inventados.
- `poderes.js`: siete poderes elementales: partículas, rayos y onda de choque.
- `musica.js`: ocho temas originales, dos para la nieve y uno para el asfalto, generados por código, con guitarra de cuerda pulsada.
- `surfista.js`: cuerpo con esqueleto, ropa, peinados, tablas y poses.
- `tex/`: pieles, ojos, cabello y ropa; cada archivo se carga solo cuando se usa.
- `gente.js`: mallas, esqueleto y formas de rostro y cuerpo en base64. Lo genera `herramientas/conv.py` (Python con numpy y Pillow) a partir de los datos de `ara3d-data` 1.4.0.
- `three.min.js`: Three.js r128 (licencia MIT).

## Modos de olas
Mangas, campeonato (3 circuitos de 4 fechas contra 7 rivales, con jueces), gira arcade (8 zonas con 6 objetivos), 5 retos, escuela de 11 pasos, práctica y duelo por turnos.

Las 46 olas son distintas entre sí. Lado, fondo y paisaje siguen fichas públicas de surf; el trazado de la costa es una interpretación. Tono del agua medido en satélite en cada zona: [Sentinel-2 cloudless 2020](https://s2maps.eu) by EOX IT Services GmbH (datos Copernicus Sentinel modificados, CC BY-NC-SA 4.0) y Esri World Imagery para Cacimba do Padre.

Repetición de los últimos 11 segundos en Pausa y del mejor momento al terminar: cinco cámaras, tres velocidades y fotos. 52 trofeos: 24 de olas, 16 de nieve y 12 de asfalto.

## Modos de nieve
Todo fuera de pista: Freeride, Línea natural (troncos y labios de viento), Quebrada, Cornisa, Canaleta (pasos entre rocas, a contrarreloj) y Avalancha en cada montaña, con medallas de bronce, plata y oro y récords. Copa: tres copas de cuatro fechas (Canaleta, Línea natural, Quebrada y Cornisa) contra 7 rivales. Escuela de 10 pasos.

## Modos de asfalto
Carrera (6 corredores), Eliminación (cada 14 segundos cae el último), Contrarreloj (contra tu fantasma) y Kilómetro lanzado (velocidad en el radar), en cada ruta, con medallas y récords. Tres niveles de rivales. Copa: tres copas de cuatro carreras. Escuela de 6 pasos.

Rebufo: cada corredor deja una estela de viento blanca, visible, de 24 m. Quien va dentro, jugador o rival, corre más; el impulso dura unos instantes al abrirse para pasar.

## Personajes
40 personajes: 12 humanos y 28 monstruos. Humanos (`humanos.js`, personas inventadas): Mateo, Camila, Kaleo, Bruno, Aiko, Thabo, Ingrid, Salvador, Zuri, Declan, Renata y Kenji. Llevan chaqueta y guantes en la nieve, y casco, guantes y polera en el asfalto.

28 monstruos, definidos en `ELENCO` (`mitos.js`): Zeus, Poseidón, Tiki, Kanaloa, Maui, Tritón, Neptuno, Anubis, Quetzalcóatl, Wiracocha, Inti, Thor, Sun Wukong, Hades, Medusa, Minotauro, Cíclope, Ra, Sobek, Fenrir, Surtr, Naylamp, Ai Apaec, Yacumama, Mama Cocha, Kraken, Hulk y Maestro Roshi. Los 26 mitológicos son diseño propio. Hulk y Maestro Roshi son versiones monstruo de personajes con dueño: solo para uso privado; quitarlos de `ELENCO`, `FIRMA` y `PODERES.DE` antes de publicar.

Cada uno tiene un poder que se enciende 10 segundos al caer un especial: Rayo, Fuego, Marea, Coloso, Viento, Sol o Sombra.

## Modo dios
El juego normal no tiene personalización: se elige personaje, playa y montaña. Modo dios, en el menú, abre lo demás:

- Ola del sitio: tamaño, velocidad, gorda o tubo, pared, labio, ojo del tubo, hombro, escalón, hoyo, viento, tres colores de agua, hora y clima, lado y ritmo, con la ola real detrás del panel. Se guarda por playa y se puede volver a la original.
- Surfista, rostro y cuerpo, criatura, tabla y controles (teclas, zona muerta, respuesta y sensibilidad).

## Calidad
Rápida, Alta, Máxima y 4K (3840 × 2160 en pantalla 16:9). Desde Alta: escena HDR, suavizado de bordes 4x y resplandor.

## Controles
Palanca analógica en pantalla (base fija), en mando y en teclado (las teclas entran de forma gradual), y cuatro botones. Ningún truco pide más de dos botones.

| Control | Olas | Nieve | Asfalto | Teclado | Mando |
|---|---|---|---|---|---|
| Palanca a los lados | Subir y bajar la pared | Cantos | Doblar | ← → (A D) | Palanca izquierda o cruceta |
| Palanca adelante | Más velocidad | Más velocidad | Agacharse: más velocidad | ↑ (W) | Palanca o gatillo derecho |
| Palanca atrás | Pisar la cola y frenar para el tubo | Frenar | Frenar con el pie | ↓ (S) | Palanca o gatillo izquierdo |
| Botón 1 | Aire (cargar y soltar) | Ollie (cargar y soltar) | Impulso; en marcha, turbo | Espacio | A |
| Botón 2 | Cutback | Slash | Derrape | Z | X |
| Botón 3 | 180/360 | 180/360 | Frenada cruzada | X | B |
| Botón 4 | Estilo | Estilo | No se usa | C | Y |
| Cámara, pausa, sonido, reiniciar | | | | V, P, M, R | Select, Start |

En el aire cada botón tiene nueve trucos: uno por dirección de la palanca y uno sin ella. Dos botones a la vez dan otros seis y, con la barra llena, seis especiales. Los rótulos de los botones cambian según el momento. Lista completa en Personajes > Trucos.

Ajustes: cámara, calidad, música, efectos, tamaño y lado de la palanca, vibración y nivel de ayuda (Experto, Normal, Fácil).

## Licencias
Cuerpos, pieles, peinados y ropa derivados de MakeHuman, CC0 1.0.
