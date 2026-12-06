---
name: ship
description: Publish the current game build to its claude.ai artifact (or a new one) after a passing playtest. Use when the user asks to publish, share, update the artifact or "make it live".
---
# Ship

1. Run `playtest`; stop and report if it has errors.
2. Republish `florida-metropolis/game/index.html` with the artifacts publish-from-files tool. Known artifact slug for Sunstate City: `2817dbed-35fb-4b9b-81d6-acfff759b40d` (read its live version first with get_artifact). Pass a short version label naming the feature.
3. Give the user the link and one line on what changed. Sharing is done by the owner on claude.ai.
