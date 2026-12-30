# Rally 4x4

Juego de 4x4 y rally en 3D para el navegador (WebGL 2). Abre `index.html` con doble clic o sube la carpeta tal cual a cualquier hosting estático. No necesita compilar nada.

## Qué incluye

- **Física** a 120 Hz: cuerpo rígido, suspensión por raycast en cada rueda, fricción por superficie (grava, hierba, nieve, hielo, agua, lluvia), freno de mano, caja de 6 marchas.
- **Gráficos**: texturas y normal maps generados por ruido en la GPU, cielo HDR procedural que también ilumina la escena, sombras suaves de penumbra variable, oclusión ambiental (SSAO), reflejos planares en agua y hielo, luz volumétrica, partículas, motion blur, bloom y color grading por clima.
- **Contenido**: 29 coches (6 de serie, 22 en la tienda y 1 con código), 12 colores en dos tonos, 6 vinilos, 4 acabados, número de puerta, 16 pistas, editor de pistas y 9 climas.
- **Detalles**: barro que se acumula y se lava en los vados, copiloto con voz, fantasma de tu mejor vuelta, medallas, puntos de derrape, daño visible en la carrocería, repetición de los mejores saltos, retos diarios, modo foto y modo exhibición.
- **4x4 o rally**: con un todoterreno, seis pistas llevan topes, zanjas, camino cruzado, piedras y troncos, con récords y medallas aparte. Con coche de rally el camino queda liso.
- **Suspensión**: tres niveles en la tienda (500, 1200 y 2500 monedas). Suben el coche, agrandan las llantas y dejan trepar piedras. En el Taller se elige entre los comprados.
- **Mejoras**: motor, turbo, nitro, tanque, llantas, frenos, peso, control en el aire y blindaje, con 5 niveles por monedas (clase A). La clase B suma 3 niveles; su precio en Robux es para la versión de Roblox y aquí se prueba gratis (`js/mejoras.js`).
- **Estilo**: 12 calcomanías, 4 flamas de nitro, 6 cláxones y 5 explosiones en la tienda.

## Controles

En pantalla táctil, Sensibilidad (en Pausa y en Ajustes) cambia cuánto hay que girar el volante. WASD o flechas para conducir (en el aire, girar mueve el coche a los lados), Espacio freno de mano, Shift nitro (si se compró), C cámara, R volver al camino, F foto, Esc pausa.

**Control de Xbox** (o cualquier control estándar): stick izquierdo gira, RT acelera, LT frena, A freno de mano, B volver al camino, X habilidad, Y cámara, LB claxon o nitro si se compró (el claxon queda en la cruceta arriba), RB disparar, stick derecho mirar, Menú pausa, Vista modo foto. En los menús: cruceta para moverse, A elige, B regresa, LB y RB cambian de pestaña. Vibra si el navegador lo permite.

**Volante y pedales**: conéctalo por USB, pulsa un botón y abre Ajustes, «Configurar volante y pedales». El asistente aprende el giro, los pedales (también combinados o invertidos) y los botones, y lo recuerda por modelo. El navegador no permite fuerza en el volante (force feedback), solo vibración. Si el juego está dentro de otra página, el navegador puede bloquear los controles: ábrelo en su propia pestaña.

En pantalla táctil aparece un **volante** que se arrastra con el dedo y pedales de Gas, Freno y Mano. En Ajustes, «Cómo conducir» permite elegir volante, botones o teclado, y activar el acelerador automático.

## Archivos

| Archivo | Contenido |
|---|---|
| `js/core.js` | Ruido, niebla, sombras suaves y parches de shaders |
| `js/textures.js` | Texturas PBR procedurales |
| `js/sky.js` | Cielo HDR y climas (`MOODS`) |
| `js/clima.js` | Nevada, niebla, ventarrón y física de cada clima |
| `js/cerros.js` | Mapas de subida y bajada |
| `js/world.js` | Etapas (`STAGES`), relieve, agua, vegetación, público |
| `js/cars.js` | Coches (`CARS`), pinturas (`PAINTS`), vinilos |
| `js/physics.js` | Física y piloto automático |
| `js/fx.js` | Post-procesado, reflejos, partículas, clima |
| `js/audio.js` | Motor, efectos y música sintetizados, voz |
| `js/shop.js` | Tienda y monedas |
| `js/llave.js` | Imagen y sonido de la skin Llave parlante |
| `js/jupiter.js` | Decoración de Júpiter: chorros de gas, cristales y medusas |
| `js/arena.js` | Arenas (`ARENAS`): suelo, gradas, obstáculos y trampas |
| `js/combat.js` | Armas (`GUNS`), habilidades, enemigos y reglas de Destrucción y Power ups |
| `js/bomb.js` | Reglas y rivales de Pasar la bomba |
| `js/gear.js` | Modelos 3D: volantes, pedales, objetos de la tienda y público |
| `js/futbol.js` | Fútbol: cancha, balón, porterías y rivales |
| `js/ligas.js` | Ligas (`LIGAS`), copas (`COPAS`) y retos diarios (`RETOS`) |
| `js/recorte.js`, `recorte/` | Quitar el fondo con un modelo que corre en el aparato |
| `js/musica.js` | Audio propio como música o claxon |
| `js/tumba.js` | Árboles, señales, pacas, postes y farolas que se tumban con el coche; se levantan en la siguiente carrera. La ayuda para volver al camino es `regreso` en `physics.js` |
| `js/susp.js` | Suspensiones (`SUSP`): altura, recorrido y llantas |
| `js/todo.js` | Versión 4x4 de las pistas (`T4`) y sus tramos rotos |
| `js/fotos.js` | Mis fotos: respaldo de fotos y videos (hasta 32 MB) en la cuenta, escondidas en Ajustes: cinco toques seguidos en "Cómo conducir" y una clave de 4 números. Oculta, no cifra |
| `js/mp4.js` | Pasa los MOV del iPhone a MP4 sin perder calidad y comprime videos de más de 32 MB para la cuenta |
| `js/voz.js`, `ia/` | Quita la voz, o frases sueltas, del sonido de los videos con una IA que corre en el aparato (Spleeter; licencias en `ia/LICENCIAS.md`) |
| `js/pista.js` | Saca la pista AAC de un MP4 o MOV para el sonido de los videos |
| `js/panel.js` | Figura 3D inflada, placa trasera, bandera, pantalla y videos |
| `js/disenos.js` | Mis diseños: guardar, poner y borrar, en el navegador y en la cuenta |
| `js/estampas.js` | Estampas con imágenes, atlas de la pintura y diseños con IA |
| `js/quebrada.js` | Vía Quebrada: cruces de tren y puentes que se caen (`world.qb`) |
| `js/caza.js` | Persecución del monstruo y espejo retrovisor |
| `js/remoto.js` | Modo tele, acomodar controles y celular como control |
| `js/modos.js` | Avalancha, Carga y Policía y ladrón |
| `js/extras.js` | Repetición de saltos y editor de pistas |
| `js/menu.js` | Grupos de modos, iconos y dibujo de cada pista |
| `js/flota.js` | Coches grandes: monster truck, baja, taquero, tráiler y tanque |
| `js/mapas.js` | Luna, volcán, ciudad neón y sala gigante |
| `js/noche.js` | Hospital, túnel sin fin, pasajero de atrás y terror en equipo |
| `js/noches.js` | Noches del terror con reglas distintas, encuentros donde se decide y director que evita repetir |
| `js/ciudades.js` | Cinco ciudades de terror (`URBES`): edificios, letreros, farolas y un lugar distinto en cada una |
| `js/historia.js` | Historia del terror: capítulos (`CAPS`), sucesos propios, diario y cuatro finales |
| `js/duo.js` | Dos jugadores: segunda cámara, controles de cada quien, marcadores y motor del Jugador 2 |
| `js/flota2.js` | Segunda tanda de coches de la tienda |
| `js/mejoras.js` | Mejoras clase A y B, nitro, calcomanías, cláxones, flamas y explosiones |
| `js/expo.js` | Vitrina de la tienda y miniaturas renderizadas |
| `js/pad.js` | Control de Xbox, volantes, menús con control y vibración |
| `js/creature.js` | Criatura: malla, huesos, piel y poses |
| `js/monsters.js` | Los otros cuatro monstruos y su conducta (`KINDS`) |
| `js/afoot.js` | Caminar, averías (`JOBS`), objetos y acecho |
| `js/maze.js` | Laberintos (`LUGARES`) |
| `js/houses.js` | Mapas de manejar del terror (`TERRORES`) y casas con interior |
| `js/road.js` | Encuentros al manejar, escopeta y coche fantasma |
| `js/terror.js` | Guion, averías y sustos del modo de terror |
| `js/main.js` | Menús, cámaras, HUD, reglas |

Para añadir un color, agrega una línea a `PAINTS`. Para un coche, copia una entrada de `CARS` y cambia sus secciones.

Los tiempos de medalla (`GOLD` en `main.js`) salen del piloto automático: el oro queda unos segundos por encima de su mejor vuelta. Si cambias la física o un trazado, recalcúlalos con `grava.sim(coche, 0.9)` en la consola.

`vendor/three.js` es Three.js r180 (licencia MIT) empaquetado como script clásico.

## Modos

- **Rally original**: solo contra el reloj en los tres tramos clásicos, con un único camino, lomas, vados y copiloto.
- **Terror**: nueve lugares. Cinco son para manejar (Bosque del Susurro, Pueblo Silencio, Carretera Perdida, Pantano de los Lamentos y Túnel sin fin): cada noche sortea encuentros (coche fantasma, maniquíes en el camino, persecuciones) y averías distintas entre sí: una, dos o tres por noche según *Averías por noche* (Pista). Se puede frenar, bajarse y entrar a las casas por escopeta, cartuchos y otros objetos; al coche fantasma se le dispara hasta volcarlo. A veces alguien aparece en el asiento de atrás: se ve en el espejo, se va acercando y se le saca con tres frenazos fuertes. En Pasillos amarillos, Estacionamiento 9, Las albercas y Hospital Olvidado (laberintos distintos cada vez) se buscan piezas para el coche. Cinco monstruos con conducta propia; se les ahuyenta con la linterna, la pistola de bengalas o el hacha.
- **Carrera**: contra 5 rivales (3 en calidad baja) con tres dificultades y choques entre coches.
- **Liga**: temporadas de cinco carreras contra nueve pilotos. Los tres primeros suben y los tres últimos bajan.
- **Copas**: campeonatos de varias carreras con puntos y trofeo; la última se abre con tres trofeos.
- **Fútbol**: azul contra naranja, tres minutos o cinco goles, con gol de oro.
- **El monstruo**: corre detrás de ti y se ve en el retrovisor; las bengalas lo ciegan y sus piedras caen donde está la marca roja.
- **Avalancha**: llega a la meta antes de que te alcance.
- **Carga**: entrega seis bultos sueltos en una charola; se caen con frenazos, volantazos y malas caídas.
- **Power ups**: carrera contra rivales con cajas sorpresa. Turbo, escudo, misil, minas, aceite, rayo, onda de choque, súper salto y modo bestia. Los rivales también los usan; quien va atrás recibe mejores objetos.
- **Destrucción**: combate en cinco arenas (gran coliseo, ring, cráter, deshuesadero y domo), cada una con su trampa. Seis armas, dos defensas y siete habilidades que se recogen; las armas y defensas quedan montadas en el coche. Tres variantes: Oleadas con jefe, Todos contra todos y Supervivencia. E dispara y Q usa la habilidad; en pantalla táctil hay botones y disparo automático.
- **Pasar la bomba**: en cualquiera de las cinco arenas. Un coche trae una bomba con mecha; se pasa chocando a otro. A quien le explota queda fuera y gana el último en pie. Quien la trae corre un poco más, y cada ronda la mecha es más corta. Las cajas dan turbo, escudo (rechaza la bomba), salto, aceite, onda y pulso.
- **Historia de terror**: seis capítulos en cinco ciudades y un hospital. Cada uno trae sucesos distintos (rejas sin luz, sirena, puertas con reglas, casetes, dos voces, antenas) y lo que aprendes decide uno de cuatro finales. `Noche libre` conserva las noches al azar, ahora también en las ciudades.
- **Noches del terror**: cada partida toca una noche con su propia regla. En carretera: rescate, ciega, caza, sin armas, inquieta y de voces; a pie: coche desarmado, sin corriente (cuatro palancas), sin luz y tiene hambre. La primera vez que superas cada una hay 200 monedas extra. Encuentros nuevos: semáforo (en rojo no te muevas), algo que sigue tu luz (apaga los faros), cuerpos dormidos en el camino, gente que pide ayuda (la radio dice en qué fijarse), órdenes falsas por radio (la clave de la noche se dice al empezar) y un coche sin conductor de frente. El juego recuerda lo que ya te tocó y pone primero lo que llevas más tiempo sin ver.
- **Dos jugadores**: pantalla dividida (arriba y abajo o lado a lado) en cualquier pista de carrera. Jugador 1: W A S D, Espacio (freno de mano), R (volver), C (cámara). Jugador 2: flechas, Enter (freno de mano), punto (volver), coma (cámara). Un control conectado es del Jugador 2; con dos, uno para cada quien. En pantalla táctil cada mitad tiene giro y freno, y el gas es automático. Tras llegar el primero, el otro tiene 25 s. Seis juegos: Carrera, Combate, Pasar la bomba, Fútbol, Policía y ladrón y Terror en equipo (una sola pantalla: el 1 maneja y el 2 apunta con flechas y dispara con Enter, stick y RB, o el dedo). En combate, el Jugador 1 dispara con E y usa la habilidad con Q; el Jugador 2, con Shift y Ctrl derechos. Cada cuadro se dibuja dos veces (`view` en `js/main.js`).
- **Contrarreloj**: contra la mejor marca y su fantasma.
- **Saltos 4x4**: dos minutos y medio para sumar puntos con rampas, aros y piruetas. En el aire, freno de mano más gas, freno o giro hace mortales y toneles.

Hay dieciséis pistas y hasta tres propias, hechas con **Crear mi pista** (puntos, terreno, saltos y vueltas; se guardan en el navegador y sus medallas se miden solas). En **La Luna** se pesa menos de la mitad y unos propulsores pegan el coche al suelo. **Júpiter** está en todos los modos de pista: ahí se pesa 1.6 veces más (`g` en `STAGES`), salvo en el aire sobre los saltos, donde los chorros de gas sostienen al coche (`gAt` en `js/world.js`). Mega Rampas es solo de saltos, y varias tienen rutas alternas (en amarillo en el mapa). Las camionetas Nager Velocirráptor, Yip Rangler y Tumba Digger son diseños propios; los nombres de los coches son parodias.

## Tele y celulares

- **Dos aparatos**: en Ajustes, uno toca "Esta es la pantalla" y uno o dos celulares tocan "Este es el control". Usa la capacidad `room` del artefacto (`capabilities: {room: {}}`): cada celular manda su estado completo por `presence`, la pantalla valida cada número y, si pasan 2.2 s sin señal, el coche frena. Fuera del artefacto no hay sala y el juego lo avisa.
- **Modo tele**: para AirPlay. Sin botones; pulgar izquierdo gira, derecho acelera, abajo frena, arriba dispara.
- **Acomodar controles**: desde Pausa o Ajustes; se guarda aparte para vertical y horizontal.

## Clima que cambia

"Cambia a tormenta" mezcla mediodía y tormenta según el avance. Lo barato (sol, niebla, color) se mueve seguido y el cielo se vuelve a hornear cada 7 %. El agarre baja poco a poco hasta el de la tormenta. Tiene récord aparte.

## Física de cada clima

`CLIMAS` en `js/clima.js` define, por suelo (tierra, arena, nieve, asfalto) y clima, el agarre (`mu`), los charcos (`aqua`), el viento (`v`) y el freno del suelo blando (`arr`). `CarPhysics` los lee de `env.cl`. Lluvia: 0.64 de agarre y llantas que flotan en charcos arriba de unos 70 km/h. Nevada: 0.5, y pinta de blanco cualquier pista (`uSnow`). Ventarrón y tormenta de arena: ráfagas de lado. La Luna, la Sala Gigante y el volcán no cambian. En arenas solo cuenta la mitad del agarre perdido y no hay viento. El menú muestra el efecto debajo de *Hora y clima*.

## Subidas y bajadas

`js/cerros.js`: Cumbre Brava y Cuesta Mojada suben; Caída Libre y Descenso Blanco bajan. `perfil` da la altura del camino, `meta` la parte de la vuelta donde termina la carrera (el resto es camino de regreso) y `nev` la franja de altura donde empieza la nieve, que también resbala.

## Vía Quebrada

El cruce y los puentes se eligen solos en las rectas con espacio. El tren sale según tu velocidad para llegar casi al mismo tiempo que tú. El puente empieza a caerse cuando ya entraron todos los jugadores; quien se cae sigue del otro lado.

## Tienda

**Coches**: Nizán Tsurito, Bolsvagen Vocho, Susuki Jimmy, Toyoya 4Ronner, Fort Mustango, Mercebes Model G, Nizán Escailain, Porchi Novecientos, Tezla Cyberchoco, Lamborgocho Toraco, Bolsvagen Vocho Duna, Fort Taconeta, Big Fut Toro, Kenguor T-Mil y Panzón Tigre (400 a 5200 monedas). El tanque trae cañón sin límite en Destrucción. Al tocar uno se ve en la vitrina con tus colores; comprado, aparece también en la pestaña Coche. Los rivales pueden traerlos aunque no los tengas.

**Nager Velocirráptor**: el mejor coche; no se vende, se abre con un código. En `js/shop.js` solo está su huella (`CODE_H`), nunca el código. Al ser un juego sin servidor, es un candado de juego, no seguridad real. Con ella viene la skin **Llave parlante** (`faces()` en `js/cars.js`, imagen y audio en `js/llave.js`): suena al arrancar, al caer de saltos y con el claxon (H, botón o cruceta arriba), y la llave salta con el volumen.

Monedas del juego, sin dinero real (`SHOP` y `wallet` en `js/shop.js`): mejoras, calcomanías exclusivas, equipo para el terror y armería (blindaje, munición, segunda vida, explosiones y armas para empezar equipado). Se guardan en el navegador; lo permanente (coches, mejoras, calcomanías) también en la cuenta del jugador (`js/nube.js`, capacidades `db` y `user`), donde siempre gana el nivel más alto. Cada artículo tiene miniatura y modelo 3D: los objetos giran en un pedestal y las armas, calcomanías y explosiones se prueban sobre tu coche antes de comprar (`js/expo.js`).

## Taller

Calcomanías animadas, hasta ocho estampas con imágenes propias (se guardan en el navegador), color de luces, accesorios, motores, rines, volantes y pedales. El motor cambia potencia, peso y sonido. La cámara Cabina muestra el volante y los pedales.

### Estampas

Lugares: los dos lados (juntos o cada uno con sus propios ajustes), izquierdo, derecho, cofre, techo, todo el coche, figura 3D arriba, atrás, bandera y pantalla.

En el Taller, una estampa o un video se arrastra tocándolo en el coche (`toma`/`arrastra` en `js/estampas.js`): sobre la carrocería se dobla en las orillas, los vidrios, el frente y la cola sin cortarse, y cambia de lugar cuando ya está bien metida en otra cara; las figuras, banderas y pantallas se mueven a lo largo o a lo ancho y en altura, sostenidas por un brazo si salen del coche. Los videos también pueden ir sobre los vidrios. Un video nuevo busca un hueco libre (`hueco`) y "Separar" pone en fila los que comparten lugar.

Zoom en el Taller: dos dedos, rueda o los botones + y −; de cerca la vista se centra en la estampa elegida (`Estampas.punto`). Mientras cada video corre su primera vuelta se graban sus cuadros (hasta 60 s, de 10 a 24 por segundo, 560 px) y `js/panel.js` los pasa con su propio reloj, para que el navegador no pueda pausarlos; si el video se detiene en esa vuelta, los que falten se buscan uno por uno; se guardan en IndexedDB como `<id>#c`. El `<video>` solo queda de respaldo si eso falla. "Brillo" oscurece por debajo de 1 y suma luz propia por encima; Cada estampa es una malla con solo los triángulos que toca, sobre la carrocería desdoblada en tres hojas (`hojas` y `pinta` en `js/panel.js`); el atlas de `js/estampas.js` queda para "Todo el coche".

"Quitar fondo" no manda la imagen a ningún lado. Si las orillas son de un solo color recorta por color; si no, usa U²-Netp (Apache-2.0, `recorte/u2netp.onnx`) con ONNX Runtime Web 1.20.1 (MIT) en un hilo aparte, y un filtro guiado pega la máscara a la orilla real. Son unos 16 MB que solo se cargan al usarlo. Necesita servirse por http, no con `file://`.

La figura 3D sale de la silueta: contorno por cuadros marchantes, volumen con la ecuación de Poisson y relieve según la luz de la imagen. Va en un resorte que se mece con arranques, curvas y saltos (`Panel.mueve`).

Los videos (hasta dos, de 80 MB) se guardan en IndexedDB; sobre la pintura usan una malla aparte pegada a la carrocería. El audio propio (`js/musica.js`) también vive en IndexedDB y no se copia a la cuenta.

"Carrocería lisa" quita líneas, manijas, tomas de aire, faros del techo y antena para que las imágenes queden limpias.

"Mis diseños" guarda hasta doce: estampas, colores y carrocería. Con sesión de Claude se copian a `data/users/<id>/estampas/…` (un documento por diseño y uno por imagen). Los videos se suben con la capacidad `assets` (MP4 o WebM de menos de 31 MB; los demás se graban de nuevo a 640 px y hasta 90 s) y su id queda en `…/videos/<video>`.

Cada estampa tiene lugar, tamaño, giro y posición. "Todo el coche" se pinta en un atlas de 2048 px por coche (dos costados y vista de arriba) que lee la pintura en `js/cars.js`.

"Que la IA haga la mejor estampa" usa la capacidad `sample` del artefacto (`{sample: {images: true}}`). Solo al tocar el botón se manda la foto, con una copia cuadriculada para medir. Claude responde tres diseños en JSON (recorte, estilo, formas, texto y contornos); `arma()` revisa cada valor y los dibuja en un canvas. No genera fotos nuevas. Cada diseño se dibuja en cuanto llega completo, aunque la respuesta se corte. La orilla del recorte se afina por color (`afina()`).

## Cabina

La pestaña Cabina muestra el interior mientras lo cambias: tres distancias de vista, color del interior, volante, pedales y nueve objetos para agregar (perro cabezón, dados, pino, guantes, relojes, jaula, luz ambiental, extintor y una foto propia). Los colgantes y el perro se mueven con la física del coche. La pantalla del tablero muestra mapa, velocidad y posición. Arrastra la vista para mirar alrededor, también en carrera.
