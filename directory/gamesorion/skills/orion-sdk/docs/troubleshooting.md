---
title: Troubleshooting
group: Reference
description: Common problems and how to solve them.
keywords: problem help debug faq not working
---

## init() fails with UNAVAILABLE

The game isn't inside an Orion page. Open it in the console's preview or on its game page, not as a file or on your own server. If it is on Orion, look in the browser's console for an error that stopped your script.

## init() fails with INVALID_ORIGIN

Something changed the part of the address after `#` before the SDK read it. Routers that use the hash do this. Call `init()` first, or keep the hash.

## The upload says "unsupported file type"

The ZIP contains a file that isn't in the [list of file types](publishing.md#file-types). Often it is a hidden file, a `.gz` or `.br` file, or a source file that the game doesn't need.

## "unsafe-eval" or "EvalError"

The engine creates code while it runs, which is blocked. [PixiJS](pixijs.md) has a version without this. For others, see [All engines](engines.md).

## "SharedArrayBuffer" or "Cross-Origin Isolation"

The game was exported with threads. Switch them off in the engine and export again.

## "SecurityError" with localStorage or IndexedDB

Browser storage is blocked in Orion's sandbox. Use [`sdk.data`](saves.md), and catch the error in libraries that only try to use storage.

## "Cache storage is disabled" in a Unity game

Switch **Data Caching** off in Unity's publishing settings and build again. See [Unity](unity.md).

## The loading screen never goes away

`sdk.ready()` was not called, or an error happened before it. Call it when the first screen is drawn, and don't wait for a tap.

## Friends see "Playing" after the round

`sdk.gameplay.stop()` is missing. Call it at the end of every round, also when the player leaves in the middle. See [Loading, play and pause](lifecycle.md).

## The friends list is empty

- The player is a guest, or has no friends on Orion yet.
- The friends have never played your game. Offer `friends.openInvite()`.
- The friends hide their games.
- In a preview, only friends in your team are listed.

## "Invalid fields."

An argument has the wrong type, name or range. Common causes are a score with decimals, `seconds` below 10, an ID with a space, or a field that doesn't exist.

## A leaderboard isn't found

Create it in the [console settings](settings.md) first. Names are case-sensitive, so `Score` and `score` are different.

## A score doesn't appear

Only signed-in players can submit, and only a better score replaces the old one. The preview and the published game have separate boards.

## Progress is gone

- The player was a guest and cleared the browser's data, or uses another browser.
- Your game wrote before `sdk.data.ready()` had finished.
- You are looking at the preview. It has its own saves.

## CONFLICT when saving

The player has your game open twice, or on two devices. Load again and merge. See [Saves](saves.md).

## Sound continues in another tab

Mute your sound in `sdk.onPause()`, not only the game's loop.

## A room closes with "replaced"

The same player opened the game in a second tab. The newer tab keeps the place.

## Still stuck?

Open the preview, choose "Preview save diagnostics", and note the operation, the error code and the SDK version. The version is in the documentation online, next to the file you downloaded.
