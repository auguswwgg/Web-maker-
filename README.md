# Web-maker-
Páginas web para negocios locales, hechas por webmaker.com

## Gorila Lab (`gorila-vr/`)

Juego de prueba en VR para celular: te mueves con las manos (cámara + detección de manos), con portales, armas, bombas y monos NPC. No necesita compilación; sírvelo por HTTPS (la cámara lo exige) y abre `gorila-vr/`.

Modos de juego (`js/modos.js`): Gorilla (infección por rondas) y Box (ring con rival, guardia y nocaut).

Dentro de claude.ai, y sólo si la persona lo deja marcado, manda hasta 24 cuadros de la parte elegida a Claude (`js/director.js`), que describe lo que pasa y diseña un juego a la medida: lugar, objetos, personajes y misiones (`js/medida.js`). Se le puede corregir con texto. Sin Claude usa la IA del teléfono. Convierte la parte que elijas de un video en una experiencia según lo que se hace en él (pelea, baile, cocina, banda, tiro, bateo, portero, escalada, cancha, mascota, viaje, comida, paseo o "haz lo mismo") y eliges qué persona ser. Usa MediaPipe Pose, EfficientDet-Lite2 y TinyCLIP ViT-40M/32 (MIT), todo en el dispositivo. Los NPC tienen carácter. Modo táctil con joystick, avance por braceo o pasos reales, y NPC creados a partir de fotos o videos (recorte con MediaPipe Magic Touch). Reconoce señas (pistola, señalar, puño, pellizco…) y convierte videos o fotos a relieve 3D en el propio teléfono.

Incluye en `gorila-vr/lib/`: three.js (MIT), MediaPipe Tasks Vision (Apache-2.0), ONNX Runtime Web (MIT) y Depth Anything V2 Small (Apache-2.0).
