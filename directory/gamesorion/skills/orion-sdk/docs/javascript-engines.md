---
title: More JavaScript engines
group: Engines
description: "Excalibur, KAPLAY, melonJS, LittleJS, p5.js and others: what to call and how to pause."
keywords: excalibur kaplay kaboom melonjs littlejs kontra p5 processing a-frame aframe galacean createjs easeljs stage.js rot.js roguelike html5
---

All these engines ran on Orion with the SDK. They connect in the same way, and only the call that pauses the game is different.

## Connect

Here is a complete game with Excalibur:

```js
import { Actor, Color, Engine, ImageSource, Loader, vec } from 'excalibur';
import { createOrionSDK } from './orion-sdk.js';

const sdk = createOrionSDK();
await sdk.init();

const hero = new ImageSource(heroImageUrl);
const loader = new Loader([hero]);
loader.suppressPlayButton = true;

const game = new Engine({
  width: 800,
  height: 450,
  backgroundColor: Color.fromHex('#112233'),
});
await game.start(loader);

const player = new Actor({ pos: vec(100, 200), vel: vec(20, 0) });
player.graphics.use(hero.toSprite());
game.add(player);

await sdk.ready();

sdk.onPause((paused) => {
  if (paused) game.stop();
  else game.start();
});
```

Excalibur normally waits for a tap on its own play button. `suppressPlayButton` skips it, so that `ready()` can be called before the player does anything.

## Pause and continue

Call these in `sdk.onPause()`:

| Engine | Pause | Continue |
| --- | --- | --- |
| Excalibur | `game.stop()` | `game.start()` |
| KAPLAY, Kaboom | `k.debug.paused = true` | `k.debug.paused = false` |
| melonJS | `state.pause(true)` | `state.resume(true)` |
| LittleJS | `setPaused(true)` | `setPaused(false)` |
| Kontra | `loop.stop()` | `loop.start()` |
| p5.js | `noLoop()` | `loop()` |
| A-Frame | `scene.pause()` | `scene.play()` |
| Galacean | `engine.pause()` | `engine.resume()` |
| CreateJS | `Ticker.paused = true`, and skip your update when `event.paused` | `Ticker.paused = false` |
| Stage.js | `stage.pause()` | `stage.resume()` |
| rot.js | `engine.lock()` | `engine.unlock()` |

Also stop music and sounds that you play yourself.

## Good to know

- **p5.js** looks for its translations on another site and writes an error to the console. The game isn't affected.
- **A-Frame** draws normally, but VR and AR aren't available. Hide the button with `vr-mode-ui="enabled: false"`.
- **CreateJS** is a classic script, not a module. Load it with its own `<script>` tag before your game.
- **Physics libraries** in plain JavaScript don't need anything special.
