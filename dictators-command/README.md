# Dictator's Command: The World Is Yours

Juego 3D de mundo abierto y sátira política para navegador (PC y móvil). El jugador es comandante supremo de Varkovia, un país inventado: camina, conduce, vuela, habla con la gente, gobierna y carga con las consecuencias.

Hecho con Three.js, sin paso de compilación y sin recursos externos: modelos, texturas, animaciones y sonido se generan por código.

## Jugar

Necesita un servidor web (abrir `index.html` con doble clic no funciona, por los módulos de JavaScript):

```
python3 dictators-command/tests/srv.py
```

y abrir <http://127.0.0.1:8123>. También sirve cualquier alojamiento estático.

| PC | |
|---|---|
| W A S D, ratón | Moverse, mirar |
| Mayús / Espacio / C | Correr o nitro / saltar / agacharse |
| E / F | Hablar y usar / subir o bajar de vehículo |
| 1 2 3 4, clic | Manos, pistola, fusil, lanzador; disparar |
| V / M / J / Esc | Cámara / mapa / diario / pausa |

En móvil: joystick abajo a la izquierda, botón contextual abajo a la derecha y arrastrar para mirar. Los menús empiezan cerrados.

## Contenido

- **Mundo** de 3,2 × 3,2 km: base con interiores, capital, Puerto Oro, zona industrial, aeropuerto, puerto militar, desierto, sierra, Sitio 13 y frontera. Día, noche y clima.
- **Campaña** de 12 misiones con diálogos, decisiones y varios finales; 6 encargos, 10 sucesos y 3 operaciones militares.
- **345 personajes** adultos con aspecto, rutina, carácter y memoria. Conversación, dinero, trabajo, autoridad, citas y pareja.
- **20 vehículos** de tierra, mar y aire, con daños, reparación y color.
- **Gobierno**: presupuesto, ejército, contratos, decretos, diplomacia, guerras y autorización nuclear ficticia con efectos permanentes.
- **Guardado** automático y manual en el navegador (`localStorage`).

El armamento es abstracto y ficticio. La crítica al clasismo sale de la historia; ninguna mecánica usa la identidad racial.

## Límites

- No es Unreal Engine ni tiene gráficos fotorrealistas: es 3D estilizado y procedural.
- Las voces dependen de la síntesis de voz del dispositivo.
- La ropa y el pelo no usan simulación de tela, y los edificios no se destruyen; los vehículos sí.
- El rendimiento no se ha medido en teléfonos ni tarjetas gráficas reales. Si va lento: Pausa, Ajustes, calidad baja.

## Código

`js/main.js` arranca y une todo. `world`, `places`, `geo` y `textures` crean el mundo; `human`, `looks`, `people` y `npc`, los personajes; `player`, `vehicles` y `combat`, la acción; `cine`, `missions` y `sides`, las historias; `state`, `strategy` y `dialogue`, el gobierno, el guardado y las conversaciones; `ui` y `audio`, el resto.

## Pruebas

Con el servidor en marcha y Playwright con Chromium instalado, desde `tests/`:

```
node auto.js 0 m1 m2 s1 e1     # guion de cada misión; el primer número elige las respuestas
node bot.js 0 m4 40            # un bot juega la misión con los controles reales
node sistemas.js save          # save, dlg, pan o veh: guardado, diálogos, paneles, vehículos
```

## Licencias

Three.js (MIT, `lib/LICENSE`) y la tipografía Barlow Condensed (OFL, `css/fonts/OFL.txt`).
