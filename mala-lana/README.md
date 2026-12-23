# Mala Lana

Juego original de tiros en tercera persona, en 3D y con humor negro y violencia de caricatura (relleno, hilo y tinta roja), para navegador. Abrir `index.html`; no requiere instalación ni compilación.

## Historia
La Colonia Lana y la Colonia Polilla llevan 112 años en guerra por la Gran Frazada. La isla quedó en ruinas: cráteres, incendios, cruces y cabezas en picas.

## Partida
1. Salto en paracaídas con el escuadrón.
2. Captura de tres banderas: El Cruce, Muelle Rojo y Torre Carrete.
3. Asalto al cuartel y combate contra la Baronesa Polilla. Una lámpara encendida la aturde.

- Escudo y vida. La vida se recupera sola tras unos segundos sin recibir daño.
- 13 cofres con armas, escudo y tela. Cuatro calidades: algodón, lino, seda e hilo de oro.
- Tres ranuras de arma y muros de retazos que solo frenan los disparos enemigos.
- Los enemigos se parten por los huesos del modelo: cabeza, alas, patas y torso. Los trozos y las manchas quedan en el suelo.
- Descosedora: motosierra con Q. Junto a un enemigo malherido, Q lo remata y devuelve toda la vida.
- Furia: se llena con cada baja. Con X, 9 segundos de carnicería: más daño, doble cadencia y sin gastar munición.
- Polillas bomba que persiguen y explotan. Si se les dispara a tiempo, arrasan a las suyas.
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
| F | Habilidad |
| Q | Mantener: Descosedora. Junto a un enemigo malherido: rematar |
| X | Carnicería, con la furia llena |
| R / E | Recargar / hablar o cambiar arma del suelo |
| P o Esc | Pausa, calidad, volumen y cambio de soldado |

Admite mando y pantalla táctil. La partida se guarda en el navegador.

## Archivos
- `index.html`: pantallas y estilos.
- `mundo.js`: isla, cielo, agua, pasto, pelaje por capas, utilería y partículas.
- `telas.js`: materiales (tela, punto, fieltro, cuero, madera, piel, pelaje, ojos) y montaje de modelos con esqueleto.
- `modelos.js`: modelos esculpidos, generado por `herramientas/hornea.py`. No se edita a mano.
- `animales.js`: fichas, armas, enemigos y vecinos.
- `soldados.js`: animación de los soldados (manos sobre el arma, pasos, orejas, cola y mirada).
- `audio.js`: música y efectos sintetizados.
- `brutal.js`: tinta, trozos, muertes, Descosedora, remates, furia, cámara lenta, fuego y ruinas.
- `juego.js`: render, controles, física, misiones, jefa y cámara.
- `guerra.js`: banderas, oleadas, escuadrón, botín, muros, radio y arranque.
- `three.lib.js`: Three.js 0.180.0 con posproceso (licencia MIT), empaquetado con esbuild.
- `herramientas/`: escultor en Python. Para rehacer los modelos (o solo algunos, por nombre):

```bash
pip install numpy scikit-image bpy
```

```bash
python3 mala-lana/herramientas/hornea.py
```

## Rendimiento
Arranca en calidad baja y sube a media si la GPU va sobrada. En partida se midieron 3 631 217 triángulos por cuadro en media, 3 003 383 en baja (1 996 914 en los cuadros sin sombra nueva) y 1 901 182 en modo básico. La fluidez en una tarjeta gráfica real no se ha medido.

Si la escena sale negra o la GPU se reinicia, el juego pasa solo a modo básico (sin posproceso ni sombras). Si no puede arrancar, explica el motivo en pantalla. La pausa muestra la GPU detectada y los avisos.
