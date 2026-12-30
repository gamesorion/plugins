---
name: orion-sdk
description: Add the Games Orion SDK to a web game, or fix, update and review an existing integration. Use when the user mentions Games Orion, the Orion SDK, orion-sdk.js, the SDK check, or wants to prepare, package or update a browser, Unity WebGL or Godot web game on Games Orion. Not for other game portals or for games that don't run in a browser.
---

# Games Orion SDK

Connect a browser game to Games Orion and review the build before the user uploads it.

The documentation is in this skill's `docs` folder. `docs/index.md` lists every page. Use the pages for method names, limits and error codes, and read only the ones the task needs. Don't write SDK calls from memory: names from other portals' SDKs often don't exist here.

## Workflow

### 1. Learn the game

Find these places in the code before you change anything:

- the build command and the folder it creates, with `index.html` at its root
- where the first screen has been drawn
- where a round starts, and every way it ends: win, loss, restart, back to the menu
- how the game pauses and mutes
- how it saves, if it does
- absolute paths such as `/assets/…`, and anything loaded from other sites, such as web fonts: neither works on Orion

For an engine or a framework, read `docs/engines.md` and the page of that engine too. It says what must be changed or switched off, and which engines can't run on Orion.

### 2. Add the files

This skill describes SDK version 0.9.2. The SDK files aren't part of it, and you don't download them.

Look in the project for `orion-sdk.js` and `services.js`. If they are missing, ask the user to download the SDK from the documentation at console.gamesorion.com/sdk and to say where they saved it. Go on with the other steps while you wait, but don't write a replacement for the SDK yourself.

Copy `orion-sdk.js` and `services.js` unchanged to where the build puts them next to `index.html`, or import them into the bundle. TypeScript projects also need `orion-sdk.d.ts` beside them. Godot projects also use the `godot` folder of the SDK: read `docs/godot.md`. Never load the files from another site. Never edit them.

If the game already has an older SDK, read `docs/migration.md` before you replace the files. If its version is newer than 0.9.2, keep it and tell the user.

### 3. Connect the game

Make one small module that owns the SDK, and call it from the game. This is the minimum:

```js
import { createOrionSDK } from './orion-sdk.js';

const sdk = createOrionSDK();
const context = await sdk.init();
sdk.onPause((paused) => {
  game.setPaused(paused);
  game.setMuted(paused);
});
// The first screen is drawn.
await sdk.ready();
// A round starts, and later ends.
await sdk.gameplay.start();
await sdk.gameplay.stop();
```

Rules that games get wrong most often:

- Call `ready()` once, when the first screen is drawn, and never after a tap, a sign-in or a choice. Players can't see or touch the game before it. A menu counts as the first screen once it is drawn, also when a level behind it is still loading.
- Call `gameplay.start()` when play really begins, not together with `ready()`. Call `gameplay.stop()` on every way out of a round. Not per frame.
- `onPause` must stop the simulation, timers **and** sound. Don't unpause a game that the player paused.
- The game must also start when `init()` fails, for example on the developer's own computer. Catch the error, continue without Orion, and make every later SDK call harmless.
- An SDK error must never stop the game. Catch it, and look its `code` up in `docs/errors.md`.
- Check `context.capabilities` before you show a feature. Most players are guests.

### 4. Saves

If the game saves progress, use `sdk.data`. It works like `localStorage` with text values, but wait for `sdk.data.ready()` before the first read or write. In Orion's frame, `localStorage`, cookies and IndexedDB throw, so guard every use of them. For a game that already stores progress in `localStorage`, keep the same keys and formats, and keep `localStorage` as the fallback outside Orion. The same goes for a game that uses IndexedDB. Save with `setItem()` as often as the game likes, but call `flush()` only at important moments, such as the end of a level: there is a limit on saves. Read `docs/saves.md`.

### 5. Other features

Add leaderboards, friends, rooms or anything else only when the user asks. Read that feature's page first. Boards, statistics and flags must exist in the console: list for the user exactly which names to create. Don't add ads or purchases: they aren't available to players yet, unless the user says they are an approved tester.

### 6. Check it

Build the game with the project's own build command, then read the result. Nothing is uploaded.

1. `index.html` is at the root of the build, with `orion-sdk.js` and `services.js` next to it or in the bundle.
2. No page, script or style loads scripts, styles or fonts from another site, and no path starts with `/`.
3. Every file type and size is one that `docs/publishing.md` accepts. The ZIP is at most 50 MB.
4. Follow the code from start to end: `init()`, one `ready()` when the first screen is drawn, `gameplay.start()` when a round begins, and `gameplay.stop()` on every way out of it.
5. `onPause` stops the simulation, the timers and the sound.
6. Every SDK call handles its errors, and the game starts when `init()` fails.
7. If the game saves, the first read waits for `sdk.data.ready()`, and nothing uses browser storage without a guard.

Fix the cause of every problem in the game itself, then build and check again. If the user shares an error from Orion, look its code up in `docs/errors.md` and fix the cause.

Never make a check pass by calling SDK methods where nothing happened, such as `gameplay.start()` at load or `ready()` before the first screen. A person reviews the game, and players would see a broken one.

If the build also serves the developer's own site, don't break it: make a separate build for Orion when the two need different files.

This is a review of the files. It doesn't show how the game runs on Orion, so say that to the user.

### 7. Prepare the upload, only when the user asks

1. Make a ZIP of the build, with `index.html` at its root and not inside a folder.
2. Write the listing texts from the game itself: a description and how to play. Ask the user for what you can't know, such as the age rating. Don't invent claims.
3. List the pictures and videos that are still missing, with the formats and sizes from `docs/publishing.md`.

The user uploads the ZIP and the texts in the [console](https://console.gamesorion.com/apps), plays the SDK check there and submits the game. Never do these for them, also when you can control a browser.

### 8. Hand over

Tell the user:

- what you changed, and in which files
- what you checked, and that you did not run the game on Orion
- where the ZIP is, if you made one
- what is left for them in the [console](https://console.gamesorion.com/apps): upload, play the preview, run the SDK check and submit

If the Games Orion connection is there, `list_my_games` shows the user's teams and games, and `get_game_status` shows what a game still needs before it can be submitted. Use them when the user asks about a game in the console. If the connection isn't there, go on without it, and mention once that the user can connect Games Orion on the plugin's page.

Never ask for the user's password.
