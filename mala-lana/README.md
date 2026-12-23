# Mala Lana

Juego original de acción y plataformas en 3D, con humor ácido, para navegador. Abrir `index.html`; no requiere instalación ni compilación.

## Historia
El Banco Polilla embargó la lana de una isla hecha de costura. La Compañía Hilacha debe reunir tres ovillos dorados, pagar la comisión y enfrentar a la Baronesa Polilla.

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
| F / Q | Habilidad / culatazo |
| R / E | Recargar / hablar |
| P o Esc | Pausa, calidad, volumen y cambio de soldado |

Admite mando y pantalla táctil. La partida se guarda en el navegador.

## Archivos
- `index.html`: pantallas y estilos.
- `mundo.js`: isla, cielo, agua, pasto, pelaje por capas, utilería y partículas.
- `animales.js`: soldados, armas, enemigos y vecinos.
- `audio.js`: música y efectos sintetizados.
- `juego.js`: render, controles, física, misiones, jefa y cámara.
- `three.lib.js`: Three.js 0.180.0 con posproceso (licencia MIT), empaquetado con esbuild.
