# Rompiente

Juego de surf 3D para navegador. Abrir `index.html`; no requiere instalación ni compilación.

- `index.html`: pantallas y estilos.
- `game.js`: física, trucos, cámara, sonido, taller y controles.
- `mar.js`: cielo HDR, agua, espuma, partículas y estela.
- `surfista.js`: cuerpo con esqueleto, ropa, peinados, tablas y poses.
- `gente.js`: mallas, texturas y esqueleto en base64. Lo genera `herramientas/conv.py` (Python con numpy y Pillow) a partir de los datos de `ara3d-data` 1.4.0.
- `three.min.js`: Three.js r128 (licencia MIT).

## Personalización
Cuerpo, postura, 6 tonos de piel, 10 peinados, 5 tipos de ropa, 4 cortes, 4 estampados, 4 formas de tabla con manejo distinto, 8 diseños y colores libres. Ola libre con tamaño, velocidad, viento y clima. Ajustes de cámara, calidad, volumen y teclas.

## Controles
| Tecla | Acción |
|---|---|
| ← → (A D) | Subir y bajar la pared; girar en el aire |
| ↑ ↓ (W S) | Acelerar y frenar; ↓ + ←, corte de regreso |
| Espacio | Cargar salto; agarre en el aire (con ↑, ↓ o Q cambia el agarre) |
| Q | Flotar en la cresta |
| F | Derrape al girar |
| T | Estilo |
| E | Mortal en el aire con la barra llena; con ↓, tornillo |
| C, P, M, R | Cámara, pausa, sonido, reiniciar |

Admite mando y pantalla táctil.

## Licencias
Cuerpos, pieles y peinados derivados de MakeHuman, CC0 1.0.

## Otros juegos
- [`mala-lana/`](mala-lana/README.md): pelea cuerpo a cuerpo en 3D entre dos colonias, con seis luchadores animales y sin armas de fuego.
