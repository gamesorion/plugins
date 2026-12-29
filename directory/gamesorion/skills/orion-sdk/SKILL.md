---
name: orion-sdk
description: Add the Games Orion SDK to a web game, or fix, update and check an existing integration. Use when the user mentions Games Orion, the Orion SDK, orion-sdk.js, the SDK check, or wants to prepare, package, upload, update or release a browser, Unity WebGL or Godot web game on Games Orion. Not for other game portals or for games that don't run in a browser.
---

# Games Orion SDK

Connect a browser game to Games Orion and prove that it works before anyone uploads it.

The documentation is the source of truth. Read https://console.gamesorion.com/sdk/llms.txt first. It names the current SDK version, its download and every page as Markdown. Fetch only the pages the task needs, and don't write SDK calls from memory: names from other portals' SDKs often don't exist here.

## Workflow

### 1. Learn the game

Find these places in the code before you change anything:

- the build command and the folder it creates, with `index.html` at its root
- where the first screen has been drawn
- where a round starts, and every way it ends: win, loss, restart, back to the menu
- how the game pauses and mutes
- how it saves, if it does
- absolute paths such as `/assets/…`, and anything loaded from other sites, such as web fonts: neither works on Orion

For an engine or a framework, read the `engines` page and the page of that engine too. It says what must be changed or switched off, and which engines can't run on Orion.

### 2. Add the files

Download the ZIP named in llms.txt. Copy `orion-sdk.js` and `services.js` unchanged to where the build puts them next to `index.html`, or import them into the bundle. TypeScript projects also need `orion-sdk.d.ts` beside them. Never load them from another site. Never edit them.

If the game already has the SDK, read the `migration` page before you replace the files.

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
- An SDK error must never stop the game. Catch it, and look its `code` up on the `errors` page.
- Check `context.capabilities` before you show a feature. Most players are guests.

### 4. Saves

If the game saves progress, use `sdk.data`. It works like `localStorage` with text values, but wait for `sdk.data.ready()` before the first read or write. In Orion's frame, `localStorage`, cookies and IndexedDB throw, so guard every use of them. For a game that already stores progress in `localStorage`, keep the same keys and formats, and keep `localStorage` as the fallback outside Orion. The same goes for a game that uses IndexedDB. Save with `setItem()` as often as the game likes, but call `flush()` only at important moments, such as the end of a level: there is a limit on saves. Read the `saves` page.

### 5. Other features

Add leaderboards, friends, rooms or anything else only when the user asks. Read that feature's page first. Boards, statistics and flags must exist in the console: list for the user exactly which names to create. Don't add ads or purchases: they aren't available to players yet, unless the user says they are an approved tester.

### 6. Check it

Build the game, then run the Orion checker. It isn't part of this plugin: if `orion-check.mjs` isn't on the computer, ask the user whether to install it as described on https://console.gamesorion.com/sdk/markdown/ai-agents.md. It needs Node.js 22 and an installed Chrome, Chromium or Edge. It opens the build as Orion does, with the same limits and as a new guest. Nothing is uploaded.

```sh
node orion-check.mjs <build folder> --screenshot check.png
```

1. Look at the screenshot, then run again with the steps that start a round, for example `--play "click 50%,60%; wait 1; key Space"`.
2. Add `--saves` if the game saves through the SDK. Play until something is saved, then add `reload; picture` to see whether progress comes back.
3. During a round, add `pause; picture; wait 2; picture; resume`. The two pictures must be the same.
4. Fix the cause of every ✗ and every error, build and run again, until it says `Result: passed.` and lists no errors.
5. Add `--zip <name>.zip` to the last run to get a ZIP that is ready to upload.

Never make the check pass by calling SDK methods where nothing happened, such as `gameplay.start()` at load or `ready()` before the first screen. A person reviews the game, and players would see a broken one.

If the build also serves the developer's own site, don't break it: make a separate build for Orion when the two need different files.

Without a browser on the computer, use `--open` and ask the user to play at the printed address.

### 7. Upload a draft, only when the user asks

The `orion` command does the console's work. It isn't part of this plugin: if it isn't installed, ask the user whether to install it as described on https://console.gamesorion.com/sdk/markdown/command-line.md. Read that page first: it has every field of `orion.json`.

```sh
orion login
```

1. `login` waits until the user allows the access in their browser. Run it in the background or with a long timeout, tell the user what will open, and never approve it for them, also when you can control a browser. Never read, print or copy the saved token.
2. Without an `orion.json`, run `init`. It lists the games of every team. Let the user choose one, then run `init <number>`. Only when they want a new game, ask for the team and run `init --new --team "<name>"`.
3. Fill in `orion.json` from the game itself. Ask the user for what you can't know, such as the age rating. Don't invent claims for the listing.
4. Run `push --dry-run`, then `push`. It lists what is still missing.
5. Commit `orion.json` with the game if the user's project does that. It holds no secrets.

A draft is private to the team. These two are not, so ask before each of them:

- `settings --apply` changes the live game for all players at once. Show the user the differences first.
- `push --replace-submission` withdraws a game that is in review.

`submit` checks the draft and opens the console. A person plays the SDK check and submits there. You can't do it with a token, so don't look for a way around it, and never click it for them.

### 8. Hand over

The checker can't judge everything. Tell the user:

- what you changed, and in which files
- the checker's last result, and what you did not test, such as sound, a phone, or signed-in features
- where the ZIP is, or that the draft is uploaded and what it still misses
- what is left for them in the [console](https://console.gamesorion.com/apps): play the preview, run the console's own SDK check and submit. The console's check decides, not this one.

Never ask for the user's password.
