# Mala Lana

Juego original de tiros en tercera persona, en 3D y con humor ácido, para navegador. Abrir `index.html`; no requiere instalación ni compilación.

## Historia
La Colonia Lana y la Colonia Polilla llevan 112 años en guerra por la Gran Frazada. Nadie recuerda quién empezó.

## Partida
1. Salto en paracaídas con el escuadrón.
2. Captura de tres banderas: El Cruce, Muelle Fucsia y Torre Carrete.
3. Asalto al cuartel y combate contra la Baronesa Polilla. Una lámpara encendida la aturde.

- Escudo y vida. La vida se recupera sola tras unos segundos sin recibir daño.
- 13 cofres con armas, escudo y tela. Cuatro calidades: algodón, lino, seda e hilo de oro.
- Tres ranuras de arma y muros de retazos que solo frenan los disparos enemigos.
- Puntería asistida y tres dificultades. La inicial es Fácil.

## Soldados
| Soldado | Animal | Arma | Habilidad |
|---|---|---|---|
| Sargento Facundo | Llama | Fusil de alfileres | Globo de lana |
| Cabo Brígida | Jabalí | Escopeta de botones | Embestida |
| Soldado Renata | Rana | Bazuca de pompones | Salto bomba y doble salto |
| Teniente Zarza | Zorra | Aguja de precisión con mira | Camuflaje y doble daño |
| Capitán Armando | Armadillo | Lanzaovillos | Modo bola blindado |

## Controles
| Tecla | Acción |
|---|---|
| W A S D | Moverse |
| Ratón | Mirar y disparar; clic derecho, apuntar |
| Espacio | Saltar; mantener en el aire, paracaídas |
| 1 2 3 o rueda | Cambiar de arma |
| C | Levantar un muro |
| F / Q | Habilidad / culatazo |
| R / E | Recargar / hablar o cambiar arma del suelo |
| P o Esc | Pausa, calidad, volumen y cambio de soldado |

Admite mando y pantalla táctil. La partida se guarda en el navegador.

## Archivos
- `index.html`: pantallas y estilos.
- `mundo.js`: isla, cielo, agua, pasto, pelaje por capas, utilería y partículas.
- `animales.js`: soldados, armas, enemigos y vecinos.
- `audio.js`: música y efectos sintetizados.
- `juego.js`: render, controles, física, misiones, jefa y cámara.
- `guerra.js`: banderas, oleadas, escuadrón, botín, muros, radio y arranque.
- `three.lib.js`: Three.js 0.180.0 con posproceso (licencia MIT), empaquetado con esbuild.
