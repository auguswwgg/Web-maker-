# Odyssey-9: cinta 03:17

Terror analógico en primera persona (Three.js / WebGL). Abre `index.html` con doble clic o sube la carpeta a cualquier hosting: solo hacen falta `index.html`, `style.css` y `game.js`.

## Controles

| Tecla | Acción |
| --- | --- |
| WASD / ratón | Moverse / mirar |
| Shift / C | Correr (ruido) / agacharse |
| E | Usar, abrir, esconderse (mantener en algunas acciones) |
| F / R | Linterna / girar el dinamo (ruido) |
| Espacio | Contener la respiración / saltar (capítulo 2) |
| 1 / 2 + clic | Metralleta / escáner |
| Esc | Pausa |

En celular: palanca a la izquierda (estírala para correr), deslizar a la derecha para mirar y botones para usar, disparar o escanear, cambiar de arma, linterna, dinamo, correr, agacharte y repetir la última cinta; al esconderte aparece «Aguantar».

## Historia

Se juega en unos minutos, sin tiempos muertos:

1. **Todos a bordo**: foto del equipo en el puente, Joe te enseña la señal y Mateo mete la llave. Es el primero en morir.
2. **El apagón**: tomas la metralleta, se va la luz y se oyen patas en el pasillo.
3. **Uno por uno**: Joe, Forrest y Darren mueren en directo, en el momento clave de cada grabación original. Para avanzar hay que explorar la nave: la tarjeta médica está en los dormitorios, el fusible en la bodega y la antena en el observatorio. Hidroponía y criogenia son opcionales (mira el tubo 01).
4. **Que vengan todas**: resistes en la cápsula; con el «I GOT A GUN!» de CaseOh tu arma se vuelve minigun, acabas con la Abyssal Master Key y la nave se estrella en Júpiter.
5. **Capítulo 2, Júpiter: ¿quién maneja?**: todo en blanco y negro. Mateo te despierta y te deja en la estación Odyssey-5. Enciendes el generador, pides ayuda a Houston y vigilas a las llaves por seis cámaras mientras se envía el mensaje: solo se mueven cuando no las ves. Ese mensaje les da la dirección de la Tierra y se van en el Transporte 1. Después viene el carrito, pero por la radio habla otro Mateo, solo en la cápsula de escape. Cuando descubres al impostor, el Caminante te persigue hasta el acantilado. Del otro lado hay dos Mateos idénticos y solo el verdadero dice su nombre completo: «O algo». En la cápsula solo cabe uno. Solo sobrevive Case; de Joe no se vuelve a saber.
6. **Capítulo 3, la Tierra, 2167: no eran ellos**: el Transporte 1 llegó en 2011 y las antenas todavía repiten tu mensaje. Llegas a Houston de noche, sin arma. Tu tripulación te espera, pero al liberarlos descubres que eran llaves con sus trajes y sus voces. Rompes cuatro llaves clavadas mientras Joe te busca a oscuras, y al amanecer solo hay una señal de vida humana.

El grito cambia cada vez (`TURNO` en `src/susto.js`): cara, lento, manos, cinta trabada, falsa calma y ojo. Los sustos son pocos y van en orden (`PLAN` en `src/story.js`): uno a la vez, con medio minuto o más de calma entre ellos. «Reducir destellos» en Ajustes quita el parpadeo. Desde el inicio o la pausa, «Capítulos» permite empezar en cualquiera de las 31 partes, incluidos los finales.

## El Oyente, el ruido y la nave que falla

Desde la muerte de Joe aparece el medidor **RUIDO**: correr, disparar, el dinamo, las puertas y el vidrio roto lo llenan. Al tope viene el Oyente, que es ciego. Si te escondes a tiempo y aguantas la respiración, se va; si llegas tarde o haces ruido, arranca el escondite (queda destruido), te habla a la cara y te suelta una sola vez.

Aparatos en las paredes: pilas, tableros para los apagones, reservas de oxígeno para las fugas, calmantes contra las alucinaciones y altavoces para mandar al monstruo a otro lado. Con poco aire o cordura la nave miente: figuras, monstruos que no están y medidores falsos. En Ajustes se puede activar el micrófono para que te oiga de verdad; solo mide el volumen y no graba.

## El niño y la cinta

El 12 de mayo de 2012, un niño que graba con la videocámara de su papá entra a una venta de garaje en una casa abandonada y se lleva una cinta: ODYSSEY-9. Lo que se juega es esa cinta, vista en la tele de su sala. Entre capítulos la cinta se detiene y la sala va cambiando; después del final, la cinta muestra la sala. Todo se puede saltar.

## Terror analógico

La imagen es la de una videocámara a pantalla completa: color corrido, grano y fecha (el cuadro 4:3 se puede encender en Ajustes). En los momentos de calma la señal se corta y entran transmisiones ajenas: avisos, conteos y cámaras. Se saltan con USAR.

## Supervivencia: la colina

Desde el menú: un cerro en Júpiter, a todo color, y oleadas sin fin. Hay Zancudas, Quietas desde la oleada 3, enjambres, apagones y el Caminante cada cinco oleadas. La minigun se calienta y se atasca: dispara en ráfagas. Entre oleadas te curas y puedes tocar «Que vengan». El récord se guarda en el aparato.

## Tus voces y llaves

En el menú o la pausa puedes cambiar cualquier diálogo y los sonidos de las llaves por tu voz o tu video: grabado ahí mismo o desde un archivo. Un video en «Grito del susto» sale a pantalla completa en el susto. Todo queda en IndexedDB de ese navegador; no se envía a ningún lado. Si el navegador no permite grabar, se abre la grabadora o la cámara del teléfono.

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
| `src/llaves.js` | Llaves nuevas: Zancuda (seis patas), Quieta, Colgada, Enjambre y la gigante |
| `src/combat.js` | Metralleta, chispas y las llaves que rondan la nave |
| `src/salas.js` | Dormitorios, bodega, criogenia, hidroponía y observatorio |
| `src/jupiter.js` | Capítulo 2: carrito, radio, persecución, acantilado, los dos Mateos y despegue |
| `src/estacion.js` | Capítulo 2: la estación, las cámaras, el mensaje y la salida |
| `src/tierra.js` | Capítulo 3: Houston en ruinas, antenas, tripulación controlada, Joe y amanecer |
| `src/colina.js` | Supervivencia por oleadas en la colina |
| `src/susto.js` | Susto de la cara y llaves que se asoman y desaparecen |
| `src/oyente.js` | El Oyente: modelo, oído, caza y destrucción de escondites |
| `src/soporte.js` | Aparatos de las paredes, apagones, oxígeno y alucinaciones |
| `src/garaje.js` | La venta de garaje, la sala y lo que pasa entre capítulos |
| `src/analogo.js` | Transmisiones intrusas |
| `src/estudio.js` | Grabar o elegir voces y videos propios |
| `src/crash.js` | Cinemática: caída en Júpiter y Joe en 2167 |
| `src/grafica.js` | Superficies subdivididas, barniz, sombras en cascada, partículas suaves, charcos y resortes |
| `src/post.js` | VHS, SSAO, faros y luz volumétrica, desenfoque de movimiento, reflejos en espacio de pantalla y reflejo planar |
| `src/story.js` | Capítulos, diálogos, muertes y sustos |
| `src/audio.js`, `src/voices.js` | Mezcla, espacio, miedo y voces |
| `src/sonidos.js` | Banco de 74 sonidos (generado) |
| `src/paranoia.js` | Susurros, cuadros subliminales y pantalla que miente |
| `tools/voces.py` | Regenera las voces con Piper TTS |
| `tools/sonidos.py` | Regenera el banco de sonidos (numpy, ffmpeg y las voces de Piper) |

## Créditos

Three.js (MIT). Voces sintéticas de Piper (`rhasspy/piper-voices`), no imitan a personas reales. La melodía de la caja de música es original. Ficción y parodia de fans, sin aval de los creadores mencionados.

## Grabaciones y fotos

Las cintas usan el audio y los subtítulos originales en inglés de los videos «Jupiter 2011 Incident (Recovered Audio)» y «Joseph Bartolozzi (2167)», y los retratos y la foto grupal que aportó el dueño del proyecto (`src/media.js`; tiempos y subtítulos en `src/tapes.js`). Se escuchan al recoger cada grabadora y completas en el menú «Grabaciones y fotos». Las voces de la nave son sintéticas (`tools/voces.py`). Es ficción y parodia de fans; ese material pertenece a sus autores, así que pide permiso antes de publicar el juego.
