# Odyssey-9: cinta 03:17

Terror analógico en primera persona (Three.js / WebGL). Abre `index.html` con doble clic o sube la carpeta a cualquier hosting: solo hacen falta `index.html`, `style.css` y `game.js`.

## Controles

| Tecla | Acción |
| --- | --- |
| WASD / ratón | Moverse / mirar |
| Shift / C | Correr (ruido) / agacharse |
| E | Usar, abrir, esconderse (mantener en algunas acciones) |
| F / R | Linterna / girar el dinamo (ruido) |
| Espacio | Contener la respiración / saltar (capítulos 2 y 3) |
| 1 / 2 + clic | Metralleta / escáner |
| Esc | Pausa |

En celular: palanca a la izquierda (estírala para correr), deslizar a la derecha para mirar y botones para usar, disparar o escanear, cambiar de arma, linterna, dinamo, correr, agacharte y repetir la última cinta; al esconderte aparece «Aguantar».

## Historia

Se juega en unos minutos, sin tiempos muertos:

1. **Todos a bordo**: foto del equipo en el puente, Joe te enseña la señal y Mateo mete la llave. Es el primero en morir.
2. **El apagón**: tomas la metralleta y llega la primera oleada.
3. **Uno por uno**: Joe, Forrest y Darren mueren en directo, en el momento clave de cada grabación original. Tras cada cinta, otra oleada.
4. **Que vengan todas**: resistes en la cápsula; con el «I GOT A GUN!» de CaseOh tu arma se vuelve minigun, acabas con la Abyssal Master Key y la nave se estrella en Júpiter.
5. **Capítulo 2, Júpiter**: Mateo sobrevivió. Todo en blanco y negro. Mateo maneja un rover y tú disparas desde atrás mientras el Caminante los persigue por un cañón con grietas; hay que saltar un acantilado y Mateo se queda a detener a la horda. Escapas en la cápsula. En 2167, Joe sale de los restos.
6. **Capítulo 3, la Tierra, 2167**: Houston está destruido y Joe controla con hilos rojos a las llaves y a la tripulación. CaseOh derriba dos antenas, libera a Darren, a Forrest y a Mateo, y se enfrenta a Joe.

Entre combates, un director de sustos (`src/story.js`) elige apagones, pasos y figuras. «Reducir destellos» en Ajustes quita el parpadeo. Desde el inicio o la pausa, «Capítulos» permite empezar en cualquiera de las 26 partes, incluidos los finales.

## Cómo sobrevivir

- **Metralleta**: mantén el disparo; recarga sola cada 40 balas y la puntería ayuda un poco.
- **Vida**: el traje se repara solo si pasas unos segundos sin recibir golpes.
- **Golden Key**: sostenle la mirada con la luz encendida, o dispárale.
- **Clones**: escanéalos antes de acercarte.
- **Final secreto**: revisa el traje vacío del puente con el escáner, lee el expediente #04, escanéate apuntando a tus pies y suelta los anclajes en la cápsula con las 4 cintas.

## Desarrollo

`npm install && npm run build` empaqueta `src/` en `game.js`.

| Archivo | Contenido |
| --- | --- |
| `src/main.js` | Jugador, historia, interfaz y bucle |
| `src/ai.js` | Comportamiento de los enemigos |
| `src/entities.js` | Modelos de llaves, clones y tripulación |
| `src/world.js`, `src/map.js` | Nave, luces, colisiones y rutas |
| `src/combat.js` | Metralleta, chispas y oleadas |
| `src/jupiter.js` | Capítulo 2: cañón, persecución, saltos, sacrificio y despegue |
| `src/tierra.js` | Capítulo 3: Houston en ruinas, antenas, tripulación controlada, Joe y amanecer |
| `src/crash.js` | Cinemática: caída en Júpiter y Joe en 2167 |
| `src/post.js` | VHS, SSAO, volumétricos, desenfoque y reflejo planar |
| `src/story.js` | Capítulos, diálogos, muertes y sustos |
| `src/audio.js`, `src/voices.js` | Audio procedural y voces |
| `tools/voces.py` | Regenera las voces con Piper TTS |

## Créditos

Three.js (MIT). Voces sintéticas de Piper (`rhasspy/piper-voices`), no imitan a personas reales. La melodía de la caja de música es original. Ficción y parodia de fans, sin aval de los creadores mencionados.

## Grabaciones y fotos

Las cintas usan el audio y los subtítulos originales en inglés de los videos «Jupiter 2011 Incident (Recovered Audio)» y «Joseph Bartolozzi (2167)», y los retratos y la foto grupal que aportó el dueño del proyecto (`src/media.js`; tiempos y subtítulos en `src/tapes.js`). Se escuchan al recoger cada grabadora y completas en el menú «Grabaciones y fotos». Las voces de la nave son sintéticas (`tools/voces.py`). Es ficción y parodia de fans; ese material pertenece a sus autores, así que pide permiso antes de publicar el juego.
