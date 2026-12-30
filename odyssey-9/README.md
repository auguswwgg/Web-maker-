# Odyssey-9: cinta 03:17

Terror analógico en primera persona (Three.js / WebGL). Abre `index.html` con doble clic o sube la carpeta a cualquier hosting: solo hacen falta `index.html`, `style.css` y `game.js`.

## Controles

| Tecla | Acción |
| --- | --- |
| WASD / ratón | Moverse / mirar |
| Shift / C | Correr (ruido) / agacharse |
| E | Usar, abrir, esconderse (mantener en algunas acciones) |
| F / R | Linterna / girar el dinamo (ruido) |
| Espacio | Contener la respiración |
| 1 / 2 + clic | Revólver .38 / escáner |
| Esc | Pausa |

En celular: palanca a la izquierda (estírala para correr), deslizar a la derecha para mirar y botones para usar, disparar o escanear, cambiar de arma, linterna, dinamo, correr, agacharte y repetir la última cinta; al esconderte aparece «Aguantar».

## Historia

1. **Todos a bordo**: los cinco están vivos. Hablas con Forrest, Darren, Mateo y Joe, se toman la foto y Joe te enseña la señal.
2. **El apagón**: Mateo mete la llave a la nave y muere el primero. Darren queda atrapado en el reactor.
3. **Uno por uno**: Joe, Forrest y Darren mueren en directo, sincronizados con las grabaciones originales.
4. **Encubrimiento federal**: llevas las cuatro cintas a la cápsula.

Entre escena y escena, un director de sustos (`src/story.js`) elige apagones, pasos, golpes y figuras cuando nada te persigue. «Reducir destellos» en Ajustes quita el parpadeo de las escenas. En la pausa, «Saltar al apagón» aparece si ya viste el primer acto.

## Cómo sobrevivir

- **Golden Key**: sostenle la mirada con la luz encendida unos 6 segundos. Si apartas la vista, aparece en tu cara.
- **Centipede Key**: ilumínala de frente. La oscuridad y el ruido la atraen.
- **Abyssal Master Key**: taquilla o mesa, linterna apagada y Espacio.
- **Clones**: escanéalos antes de acercarte.
- **Final secreto**: escanea el traje vacío de la esclusa, lee el expediente #04 en el puente, escanéate apuntando a tus pies y ve a la cápsula con las 4 cintas.

## Desarrollo

`npm install && npm run build` empaqueta `src/` en `game.js`.

| Archivo | Contenido |
| --- | --- |
| `src/main.js` | Jugador, historia, interfaz y bucle |
| `src/ai.js` | Comportamiento de los enemigos |
| `src/entities.js` | Modelos de llaves, clones y tripulación |
| `src/world.js`, `src/map.js` | Nave, luces, colisiones y rutas |
| `src/post.js` | VHS, SSAO, volumétricos, desenfoque y reflejo planar |
| `src/story.js` | Capítulos, diálogos, muertes y sustos |
| `src/audio.js`, `src/voices.js` | Audio procedural y voces |
| `tools/voces.py` | Regenera las voces con Piper TTS |

## Créditos

Three.js (MIT). Voces sintéticas de Piper (`rhasspy/piper-voices`), no imitan a personas reales. La melodía de la caja de música es original. Ficción y parodia de fans, sin aval de los creadores mencionados.

## Grabaciones y fotos

Las cintas usan el audio y los subtítulos originales en inglés de los videos «Jupiter 2011 Incident (Recovered Audio)» y «Joseph Bartolozzi (2167)», y los retratos y la foto grupal que aportó el dueño del proyecto (`src/media.js`; tiempos y subtítulos en `src/tapes.js`). Se escuchan al recoger cada grabadora y completas en el menú «Grabaciones y fotos». Las voces de la nave son sintéticas (`tools/voces.py`). Es ficción y parodia de fans; ese material pertenece a sus autores, así que pide permiso antes de publicar el juego.
