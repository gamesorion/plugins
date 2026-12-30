---
title: PixiJS
group: Engines
description: Connect a PixiJS game and make it work without eval.
keywords: pixi pixijs unsafe-eval html5 javascript 2d renderer engine
---

PixiJS writes some of its code while it runs, which Orion's sandbox blocks. The package has a version without this. Import it first, before anything else from PixiJS:

```js
import 'pixi.js/unsafe-eval';
```

Without it, the game stops with "Current environment does not allow unsafe-eval". This page was tested with PixiJS 8.24.0.

## Connect

```js
import 'pixi.js/unsafe-eval';
import { Application, Assets, Sprite } from 'pixi.js';
import { createOrionSDK } from './orion-sdk.js';

const sdk = createOrionSDK();
await sdk.init();

const app = new Application();
await app.init({ resizeTo: window, background: '#112233' });
document.body.append(app.canvas);

const hero = new Sprite(await Assets.load(heroImageUrl));
hero.anchor.set(0.5);
app.stage.addChild(hero);
app.ticker.add(({ deltaTime }) => {
  hero.position.set(app.screen.width / 2, app.screen.height / 2);
  hero.rotation += 0.01 * deltaTime;
});

await sdk.ready();

sdk.onPause((paused) => {
  if (paused) app.ticker.stop();
  else app.ticker.start();
});
```

PixiJS has no sound of its own. Pause the sound of the library you use in the same place.

## PixiJS 7

Version 7 has the same fix in a separate package, `@pixi/unsafe-eval`:

```js
import * as PIXI from 'pixi.js';
import { install } from '@pixi/unsafe-eval';

install(PIXI);
```

## Engines built on PixiJS

GDevelop and many small frameworks draw with PixiJS. If one stops with the message above, look for its setting for a "content security policy", or add the import to its build.
