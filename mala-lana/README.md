# Mala Lana

Juego original de pelea cuerpo a cuerpo en tercera persona, en 3D, con humor negro y violencia explícita, para navegador. No hay armas de fuego. Abrir `index.html`; no requiere instalación ni compilación.

## Historia
Dos colonias llevan 112 años en guerra por una frazada. La ciudad quedó en ruinas. El objetivo es matar a la Baronesa.

## Campaña
1. **La Plaza**: cuatro oleadas.
2. **El Matadero**: reventar tres nidos.
3. **La Fundición**: matar a El Carnicero.
4. **El Foso**: la Baronesa, en tres fases, y remate final.

Hay emboscadas en el camino. Al cerrar una zona se elige una de tres mejoras y se guarda la partida. El modo **Supervivencia** lanza oleadas sin fin y guarda el récord. Tres dificultades; la inicial es Fácil.

## Luchadores
| Luchador | Animal | Vida | Arma | Habilidad |
|---|---|---|---|---|
| Sargento Facundo | Toro | 130 | Hacha | Cornada: embiste y atropella en línea recta |
| Brígida Colmillo | Jabalí | 175 | Comba | Piel de hierro: 6 s casi sin daño y lo devuelve |
| Zarza | Loba | 95 | Cuchillo | Acecho: 5 s invisible; por la espalda, daño cuádruple |
| Renata Mandíbula | Cocodrila | 125 | Machete | Giro mortal: 3 s girando con cola y filo |
| Abuelo Armando | Gorila | 150 | Manoplas | Puños de trueno: derriba a 7 m |
| Cabo Risas | Hiena | 105 | Cadena | Carcajada: paraliza 4 s a 10 m |

## Armas
Manoplas con púas, cuchillo de trinchera, machete, espada, hacha de incendios, martillo, comba, bate con clavos, látigo, cadena con garfio y molotov. Cuatro calidades: oxidada, de guerra, de carnicero y maldita. Se recogen del suelo; caben tres.

## Controles
| Tecla | Acción |
|---|---|
| W A S D / ratón | Moverse / mirar |
| Clic | Combo ligero |
| Clic derecho | Golpe pesado |
| C | Bloquear; justo a tiempo, parada |
| Shift | Esquivar |
| Q | Rematar al que tambalea |
| G | Molotov |
| F | Habilidad |
| X | Carnicería, con la furia llena |
| E | Tomar arma |
| 1 2 3 o rueda | Cambiar de arma |
| Espacio | Saltar |
| P o Esc | Pausa |

Admite mando y pantalla táctil.

## Archivos
- `index.html`: pantallas y estilos.
- `mundo.js`: ciudad, cielo, suelo, choques y partículas.
- `telas.js`: materiales y montaje de modelos con esqueleto.
- `texturas.js`, `modelos.js`: generados por `herramientas/`. No se editan a mano.
- `actores.js`: fichas, armas, poses y animación.
- `combate.js`: golpes, daño, enemigos, habilidades, remates, nidos y botín.
- `brutal.js`: sangre, trozos, fuego y molotov.
- `audio.js`: música y efectos sintetizados.
- `juego.js`: render, controles, misiones, mejoras, guardado y cámara.
- `three.lib.js`: Three.js 0.180.0 con posproceso (licencia MIT).

Rehacer modelos (todos, o solo algunos por nombre):

```bash
pip install numpy scikit-image bpy
```

```bash
python3 mala-lana/herramientas/hornea.py todos
```

Fotografías de superficies y cielo: Poly Haven y ambientCG, dominio público (CC0). Modelos, animaciones, historia y música: propios.

## Rendimiento
Arranca en calidad baja y sube si la GPU va sobrada. La fluidez en una tarjeta gráfica real no se ha medido.

Si la escena sale negra o la GPU se reinicia, el juego pasa solo a modo básico. Si no puede arrancar, explica el motivo en pantalla. La pausa muestra la GPU detectada y los avisos.
