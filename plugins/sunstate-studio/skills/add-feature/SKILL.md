---
name: add-feature
description: Grow the game by exactly one feature per request (a mission, a vehicle, a district, a glitch, a weapon-free mechanic, a UI element), checked against the game's design brief, then playtested and committed. Use when the user asks to add, change or improve something in the game.
argument-hint: "<the feature in plain words>"
---
# Add one feature

1. Read `florida-metropolis/BRIEF.md` (the game's keep/avoid list). If missing, write it from the current game first: setting, cast (Jordan, Lucy, Macy), landmarks, controls, tone, and what to avoid.
2. Restate the feature in one line and how the player will notice it within 30 seconds of play. If it conflicts with the brief, say so and ask.
3. Put new tuning numbers in the `CFG` object at the top of the script (create it if absent) rather than inline.
4. Build it in `florida-metropolis/game/index.html`. Keep it one file, three.js r128 from cdnjs only.
5. Run the `playtest` skill. Fix what it finds.
6. Add a line to the brief's changelog, commit with a message naming the feature.
7. Offer to `ship` it. One feature per run: list further ideas, do not build them.
