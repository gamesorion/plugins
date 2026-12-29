---
description: Upload this game to Games Orion as a private draft
argument-hint: "[version]"
disable-model-invocation: true
---

Upload this game to Games Orion as a private draft. The version is: $ARGUMENTS

If no version is named, use the one in `orion.json`.

Follow step 7 of the `orion-sdk` skill of this plugin. Check the build first, as in step 6, and stop if it does not pass. Show the user what `push --dry-run` reports before you run `push`. If the game is in review, ask before you replace that submission. Finish with what the draft still misses.
