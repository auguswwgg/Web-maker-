# Castaway: The Last Island

Juego de supervivencia en mundo abierto para navegador (WebGL2). Módulos ES sin compilación.

## Ejecutar

Sirve esta carpeta por HTTP y abre `index.html`, por ejemplo:

    python3 -m http.server 8000

## Controles

W A S D moverse · Ratón mirar · E acción · F más opciones · Clic usar herramienta · Clic derecho apuntar o acercar · Mayús correr · Espacio saltar, trepar o subir · C agacharse o bucear · G soltar · 1 a 6 herramientas · Tab mochila · K fabricar · B construir · J diario · R vínculos · M mapa · V cambiar cámara · Esc ajustes. En pantallas táctiles aparecen palanca y botones.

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

## Licencias de terceros

- three.js: MIT (`vendor/`).
- Personajes: MakeHuman, activos base publicados por el proyecto como CC0. El paquete de donde se extrajeron aún declara AGPL3 para el programa; revísalo antes de un uso comercial.
- Materiales: Poly Haven, CC0.
- Texturas de hojas: ez-tree, MIT.
- Voces sintetizadas con Kokoro 82M, Apache 2.0.
