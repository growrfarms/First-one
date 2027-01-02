# Lorenzo and the Boys

Juego 3D de surf, snowboard, downhill en longboard, skatepark y wingsuit para navegador. En el menú se elige Olas, Nieve, Asfalto (Bajada o Skatepark) o Wingsuit. Abrir `index.html`; no requiere instalación ni compilación.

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
- `parque.js`: skatepark: tres parques inventados, física de rampas y rieles, trucos, rivales, modos, récords, trofeos y escuela.
- `alas.js`: física del wingsuit, rivales, modos, copas, sensor de inclinación, ratón, récords, trofeos y escuela.
- `canones.js`: pared y cañón 3D: roca, cuevas, rajas, arcos, agujas, puentes y bosque.
- `vuelos.js`: 8 paredes (4 en Perú, 4 en el mundo) y el recorrido de cada vuelo. Los lugares existen; los recorridos son inventados.
- `sangre.js`: choques del wingsuit: piezas, sangre y manchas. Se apaga en el menú de paredes.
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

Las 46 olas son distintas entre sí. Rompen a la izquierda 21, a la derecha 12 y son picos a los dos lados 13; solo en los picos se puede elegir el lado. Lado, fondo y paisaje siguen fichas públicas de surf (Wannasurf, Surf-Forecast y Wikipedia); el trazado de la costa es una interpretación. Tono del agua medido en satélite en cada zona: [Sentinel-2 cloudless 2020](https://s2maps.eu) by EOX IT Services GmbH (datos Copernicus Sentinel modificados, CC BY-NC-SA 4.0) y Esri World Imagery para Cacimba do Padre.

Repetición de los últimos 11 segundos en Pausa y del mejor momento al terminar: cinco cámaras, tres velocidades y fotos. 74 trofeos: 24 de olas, 16 de nieve, 12 de bajada, 12 de wingsuit y 10 de skatepark.

## Modos de nieve
Todo fuera de pista: Freeride, Línea natural (troncos y labios de viento), Quebrada, Cornisa, Canaleta (pasos entre rocas, a contrarreloj) y Avalancha en cada montaña, con medallas de bronce, plata y oro y récords. Copa: tres copas de cuatro fechas (Canaleta, Línea natural, Quebrada y Cornisa) contra 7 rivales. Escuela de 10 pasos.

## Modos de asfalto
Carrera (6 corredores), Eliminación (cada 14 segundos cae el último), Contrarreloj (contra tu fantasma) y Kilómetro lanzado (velocidad en el radar), en cada ruta, con medallas y récords. Tres niveles de rivales. Copa: tres copas de cuatro carreras. Escuela de 6 pasos.

Rebufo: cada corredor deja una estela de viento blanca, visible, de 24 m. Quien va dentro, jugador o rival, corre más; el impulso dura unos instantes al abrirse para pasar.

## Skatepark
Tres parques: Costa Verde (pool, medio tubo, rampa doble, pirámide), La Hacienda (dos piscinas) y La Mega (bajada de 9 metros con hueco). Modos: Libre, Todos contra todos (cuatro patinadores, dos minutos), Dos minutos (medallas por puntos) y Letras. Escuela de 6 pasos.

Ollie: mantener y soltar el botón 1. Sobre una rampa, soltarlo en el borde da más altura. Botón 4: manual en el piso; en el borde, pasa a la plataforma o a la rampa de atrás y, llegando despacio, hace grind. Botón 2 al caer de una rampa: revert. Manual, grind y revert mantienen la cadena de trucos.

## Wingsuit
Carrera (6 corredores), Contrarreloj, Rasante (puntos por volar pegado a la roca) y Una vida, en cada pared. Copas y escuela. Chocar despedaza al personaje; la sangre se puede apagar.

Computadora: el ratón o trackpad dirige, clic cierra las alas, clic derecho frena y doble clic hace un tonel. Teléfono: palanca o inclinación, que se activa en Paredes. La inclinación funciona en el navegador del teléfono; la app de Claude no entrega ese sensor.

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

| Control | Olas | Nieve | Bajada | Skatepark | Wingsuit | Teclado | Mando |
|---|---|---|---|---|---|---|---|
| Palanca a los lados | Subir y bajar la pared | Cantos | Doblar | Girar y equilibrar | Inclinarse y girar | ← → (A D) | Palanca izquierda o cruceta |
| Palanca adelante | Más velocidad | Más velocidad | Agacharse: más velocidad | Impulso | Subir el morro | ↑ (W) | Palanca o gatillo derecho |
| Palanca atrás | Pisar la cola y frenar para el tubo | Frenar | Frenar con el pie | Frenar | Picar | ↓ (S) | Palanca o gatillo izquierdo |
| Botón 1 | Aire (cargar y soltar) | Ollie (cargar y soltar) | Impulso; en marcha, turbo | Ollie (cargar y soltar) | Cerrar alas | Espacio | A |
| Botón 2 | Cutback | Slash | Derrape | Flip; en el piso, media vuelta y revert | Freno | Z | X |
| Botón 3 | 180/360 | 180/360 | Frenada cruzada | 180/360 | Tonel | X | B |
| Botón 4 | Estilo | Estilo | No se usa | Manual | No se usa | C | Y |
| Cámara, pausa, sonido, reiniciar | | | | | | V, P, M, R | Select, Start |

En el aire cada botón tiene nueve trucos: uno por dirección de la palanca y uno sin ella. Dos botones a la vez dan otros seis y, con la barra llena, seis especiales. Los rótulos de los botones cambian según el momento. Lista completa en Personajes > Trucos.

Ajustes: cámara, calidad, música, efectos, tamaño y lado de la palanca, vibración y nivel de ayuda (Experto, Normal, Fácil).

## Licencias
Cuerpos, pieles, peinados y ropa derivados de MakeHuman, CC0 1.0.
