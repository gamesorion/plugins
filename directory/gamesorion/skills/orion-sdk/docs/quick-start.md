---
title: Quick start
group: Get started
description: From download to a game that passes the SDK check.
keywords: install setup hello world tutorial import begin
---

## Before you start

You need a game that runs in a browser and an application in the [developer console](https://console.gamesorion.com/apps). You don't need npm, an API key or a server.

## 1. Add the files

Copy these two files next to your `index.html`:

```text
your-game/
├── index.html
├── orion-sdk.js
├── services.js
└── game.js
```

`orion-sdk.js` imports `services.js`, so keep both in the same folder. TypeScript projects can also use `orion-sdk.d.ts`. See [TypeScript](typescript.md).

## 2. Connect

```js
import { createOrionSDK } from './orion-sdk.js';

const sdk = createOrionSDK();
const context = await sdk.init();

// Pause the game and its sound together with the page.
sdk.onPause((paused) => game.setPaused(paused));

// Your first screen can be shown now, so Orion hides its loading screen.
await game.load();
await sdk.ready();
```

`game` stands for your own code. The SDK has no opinion about your engine.

> **Important:** call `ready()` before the player has to choose or tap anything. Players see Orion's loading screen until then.

## 3. Report when play starts and stops

```js
startButton.addEventListener('click', async () => {
  game.startRound();
  await sdk.gameplay.start();
});

game.onRoundEnd(async () => {
  await sdk.gameplay.stop();
});
```

Friends see a player as "Playing" only between these two calls. Call them when play begins and ends, not on every frame. See [Loading, play and pause](lifecycle.md).

## 4. Save progress

```js
if (context.capabilities.localSaves || context.capabilities.cloudSaves) {
  await sdk.data.ready();
  const saved = sdk.data.getItem('progress');
  if (saved !== null) game.restore(JSON.parse(saved));

  game.onLevelDone(async (progress) => {
    sdk.data.setItem('progress', JSON.stringify(progress));
    await sdk.data.flush();
  });
}
```

Guests keep their progress in this browser. Signed-in players also get it on their other devices. See [Saves](saves.md).

## 5. Test it on Orion

1. Make a ZIP with `index.html` at its root.
2. Upload it in the console and save the draft.
3. Open the preview and play a round.
4. Run the SDK check when you submit. It turns green when your game has connected, called `ready()` and started a round.

A game can't be submitted until this check passes. [Test and publish](publishing.md) explains each step.

> **Note:** the SDK can't connect when you open `index.html` on its own. There is no Orion page around it, so `init()` fails with `UNAVAILABLE`.



## Next steps

- [Capabilities](capabilities.md): know what is available to this player.
- [Leaderboards](leaderboards.md) and [friends](friends.md): the most used features.
- [Error codes](errors.md): what can go wrong and how to answer.
