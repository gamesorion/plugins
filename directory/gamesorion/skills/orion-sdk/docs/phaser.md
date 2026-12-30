---
title: Phaser
group: Engines
description: Connect a Phaser 3 or 4 game.
keywords: phaser 3 phaser 4 html5 javascript 2d arcade scene engine
---

Phaser works on Orion without changes. This page was tested with Phaser 4.3.0 and 3.90.0.

## Connect

Call `sdk.ready()` in the first scene that the player can see, after its images are loaded.

```js
import * as Phaser from 'phaser';
import { createOrionSDK } from './orion-sdk.js';

const sdk = createOrionSDK();
await sdk.init();
await sdk.data.ready();

class Menu extends Phaser.Scene {
  constructor() {
    super('menu');
  }

  preload() {
    this.load.image('hero', heroImageUrl);
    this.load.audio('jump', 'jump.mp3');
  }

  create() {
    this.add.image(400, 200, 'hero');
    this.add.text(340, 330, 'Tap to play');
    this.input.once('pointerdown', () => this.scene.start('play'));
    sdk.ready();
  }
}

class Play extends Phaser.Scene {
  constructor() {
    super('play');
  }

  create() {
    sdk.gameplay.start();
    const best = Number(sdk.data.getItem('best') ?? 0);
    this.add.text(20, 20, 'Best: ' + best);
    this.time.delayedCall(3000, () => this.finish(best + 1));
  }

  async finish(score) {
    this.scene.start('menu');
    sdk.data.setItem('best', String(score));
    await sdk.gameplay.stop();
    await sdk.data.flush();
  }
}

const game = new Phaser.Game({
  width: 800,
  height: 450,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Menu, Play],
});

sdk.onPause((paused) => {
  game.sound.mute = paused;
  if (paused) game.pause();
  else game.resume();
});
```

## Good to know

- Phaser's own `localStorage` examples don't work on Orion. Use `sdk.data` in their place. See [Saves](saves.md).
- If players can mute your game, keep that choice and set `game.sound.mute = paused || muted`.
- Without a bundler, copy `phaser.esm.js` from the Phaser package into your ZIP and import it as `./phaser.esm.js`. Don't load Phaser from a CDN.
