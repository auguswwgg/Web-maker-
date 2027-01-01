# Castaway: The Last Island

Juego de supervivencia en mundo abierto para navegador (WebGL2). Módulos ES sin compilación.

## Ejecutar

Sirve esta carpeta por HTTP y abre `index.html`, por ejemplo:

    python3 -m http.server 8000

## Controles

W A S D moverse · Ratón mirar · cada objeto muestra sus botones (E, F, Q, T, Z, Y o clic) · Clic usar herramienta · Clic derecho apuntar o acercar · Mayús correr · Espacio saltar, trepar o subir · C agacharse o bucear · G soltar · 1 a 6 herramientas · Tab mochila · K fabricar · B construir · J misiones y diario · H mostrar u ocultar instrucciones · R vínculos · M mapa · V cambiar cámara · Esc ajustes. En pantallas táctiles aparecen palanca, botones fijos (Saltar incluido) y un botón por cada acción posible.

Cada objetivo muestra qué hacer, cómo hacerlo y una marca con la distancia. El aspecto y el carácter de los tres personajes se cambian al empezar o en Vínculos y Ajustes: el cuerpo es sólo visual; el carácter sí cambia cómo se comportan.

## Código (`js/`)

| Archivo | Contenido |
| --- | --- |
| `main.js` | Arranque, bucle, entrada, clima, introducción |
| `core.js`, `save.js` | Estado del mundo y guardado local |
| `gfx.js`, `fx.js` | Render HDR, cielo, océano, sombras, reflejos, partículas |
| `world.js`, `flora.js`, `structures.js` | Terreno, vegetación, lugares |
| `human.js`, `actor.js`, `player.js` | Esqueleto, animación procedural, IK, jugador |
| `npc.js`, `interact.js` | IA, relaciones, memoria, interacciones entre personajes |
| `actions.js`, `camp.js`, `items.js`, `phys.js` | Acciones manuales, fuego, construcción, objetos, física |
| `fauna.js`, `audio.js` | Animales y sonido 3D |
| `story.js`, `data.js` | Misiones, finales y textos |

`tools/` contiene los scripts que generaron personajes, mapa y voces.

## Aventuras

`js/aventura.js`. Mientras juegas llegan sorpresas con tiempo límite: envíos en paracaídas, estrellas caídas, mapas del tesoro, carreras a pie contra Jake o Mandy, manadas de jabalíes y el Colmillo, un jabalí gigante. En la pestaña «Aventuras» (tecla U) se elige su frecuencia y hay ocho retos que empiezan desde cualquier lugar: dos carreras de coche con rival, eslalon en lancha, vuelo de aros, tiro al blanco, caza, tesoro y carrera a pie. Los cinco primeros guardan récord y medalla.

Todo da puntos, también pescar, construir, descubrir lugares y hacer saltos o derrapes con el coche. Cada nivel permite elegir una mejora permanente. En los combates, moverse y saltar esquiva; un jabalí que falla o choca queda aturdido y recibe el doble de daño.

## Modo libre y vehículos

Tecla L, o Mochila → Modo libre.

- Historia: salta a cualquier paso de los 11 capítulos, hacia delante o hacia atrás, y a los tres finales. Al retroceder se guarda y se recarga la partida.
- Relaciones: todo al máximo, controles por persona, pareja, y Jake con Mandy.
- Invocar: coche, lancha, compañeros, animales mansos, cabaña, fogata y cualquier objeto.
- Construir gratis, mundo (hora, clima, viajar a cualquier lugar), trucos (invencible, sin necesidades, correr al doble, volar) y todo el vestidor.
- El coche y la lancha también se construyen pieza a pieza en el menú Construir. Se conducen con las teclas de caminar: Mayús acelera a fondo, Espacio frena, V cambia la cámara, E baja.

Código: `js/libre.js` (panel y saltos de historia), `js/coche.js` (física, asientos, cámara), `js/modelos.js` (piezas de los vehículos).

## Licencias de terceros

- three.js: MIT (`vendor/`).
- Personajes, ropa, peinados y accesorios: datos de MakeHuman y su comunidad. Las prendas tienen licencias distintas según su autor: AGPL3 (equipo MakeHuman), CC BY 3.0 (punkduck), CC BY 4.0 (Mindfront), CC BY (DredNicolson) y CC0 (wolgade, activos base). Revísalas antes de un uso comercial.
- Materiales: Poly Haven, CC0.
- Texturas de hojas: ez-tree, MIT.
- Voces sintetizadas con Kokoro 82M, Apache 2.0.

## Ropa, aseo y atajos

- Cinco maletas (avioneta, rocas del este, campamento, estación y Meridian) guardan ropa. Lo que encuentras entra en un armario compartido y lo puede usar cualquier personaje.
- El editor (Mochila > Gente > Personalizar personajes, o «Cámbiate de aspecto» con un compañero) tiene pestañas de cara, pelo, ropa y tatuajes. Durante la partida, afeitarse o cortarse el pelo pide navaja o cuchillo, y tatuarse pide un estuche.
- «Bañarte» aparece junto al agua. A Jake y Mandy se les pide desde «Pedirle algo».
- «Ir allá» (tecla N) lleva al objetivo cuando está a más de 45 m. Pasa el tiempo y los compañeros cercanos vienen.
- Cada prenda es un archivo `assets/chars/i_*.bin` pegado a la malla base; `js/ropa.js` la ajusta a cada cuerpo. Se generan con `tools/build_chars.py`.
