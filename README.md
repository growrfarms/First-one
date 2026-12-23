# Rompiente

Juego de surf 3D para navegador. Abrir `index.html`; no requiere instalación ni compilación.

- `index.html`: pantallas y estilos.
- `game.js`: física, trucos, cámara, sonido, taller y controles.
- `mar.js`: cielo HDR, agua, espuma, partículas y estela.
- `surfista.js`: cuerpo con esqueleto, ropa, peinados, tablas y poses.
- `tex/`: pieles, ojos, cabello y ropa; cada archivo se carga solo cuando se usa.
- `gente.js`: mallas, esqueleto y formas de rostro y cuerpo en base64. Lo genera `herramientas/conv.py` (Python con numpy y Pillow) a partir de los datos de `ara3d-data` 1.4.0.
- `three.min.js`: Three.js r128 (licencia MIT).

## Personajes
23 personajes originales, definidos en `ELENCO` (`surfista.js`). No representan a personas reales ni a personajes de otras obras.

## Personalización
Cuerpo, edad, físico, 40 ajustes de rostro y cuerpo más estatura, 6 pieles, 4 colores de ojos, 13 peinados, 5 barbas, sombrero, 13 vestuarios, 4 tablas y 8 diseños. Ola libre con tamaño, velocidad, viento y clima.

## Calidad
Rápida, Alta, Máxima y 4K (3840 × 2160 en pantalla 16:9). Desde Alta: escena HDR, suavizado de bordes 4x y resplandor.

## Trucos
37, listados con sus teclas en Taller > Trucos (`TRU` en `game.js`).

## Controles
| Tecla | Acción |
|---|---|
| ← → (A D) | Subir y bajar la pared; girar en el aire |
| ↑ ↓ (W S) | Acelerar y frenar; ↓ + ←, corte de regreso |
| Espacio | Cargar salto; agarre en el aire (cambia con ↑, ↓, Q, F, T) |
| Q | Flotar en la cresta |
| F | Derrape al girar; en el aire, gira la tabla |
| T | Estilo |
| E | Trompo en la pared; en el aire, especial con la barra llena (combina con ↑, ↓, Q, F, T) |
| C, P, M, R | Cámara, pausa, sonido, reiniciar |

Admite mando y pantalla táctil.

## Licencias
Cuerpos, pieles, peinados y ropa derivados de MakeHuman, CC0 1.0.
