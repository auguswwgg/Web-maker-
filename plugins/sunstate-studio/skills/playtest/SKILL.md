---
name: playtest
description: Play a browser game headless (walk, sprint, swap character, enter car, drive), collect JS errors and screenshots, and report what works and what is broken. Use after any change to a game, or when the user asks to test or check the game.
argument-hint: "[path to game html, default florida-metropolis/game/index.html]"
---
# Playtest

1. Game file: `$ARGUMENTS`, else `florida-metropolis/game/index.html`.
2. If cdnjs is unreachable (common in cloud sessions), install `three@0.128.0` in the scratchpad and set `THREE_LOCAL` to its `build/three.min.js`.
3. Run `node ${CLAUDE_PLUGIN_ROOT}/scripts/playtest.js <file> <scratchpad>/playtest [seconds]` (run it from a directory where `require('playwright')` resolves).
4. Look at every screenshot. Fix any error in one round, then run again.
5. Report as a short card: errors (none / list), each step seen working or not, anything that looks wrong on screen, and end with "Not yet played by a person".
Never claim something works that the screenshots do not show.
