---
title: PlayCanvas
group: Engines
description: Connect a game made with the PlayCanvas engine or editor.
keywords: playcanvas webgl 3d editor javascript engine
---

The PlayCanvas engine works on Orion without changes. This page was tested with version 2.25.0.

## Connect

```js
import * as pc from 'playcanvas';
import { createOrionSDK } from './orion-sdk.js';

const sdk = createOrionSDK();
await sdk.init();

const canvas = document.querySelector('canvas');
const app = new pc.Application(canvas);
app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
app.setCanvasResolution(pc.RESOLUTION_AUTO);
app.start();

const camera = new pc.Entity('camera');
camera.addComponent('camera', { clearColor: new pc.Color(0.1, 0.2, 0.3) });
camera.setPosition(0, 0, 4);
app.root.addChild(camera);

const light = new pc.Entity('light');
light.addComponent('light');
light.setEulerAngles(45, 30, 0);
app.root.addChild(light);

const box = new pc.Entity('box');
box.addComponent('render', { type: 'box' });
app.root.addChild(box);
app.on('update', (seconds) => box.rotate(0, 40 * seconds, 0));

await sdk.ready();

sdk.onPause((paused) => {
  app.timeScale = paused ? 0 : 1;
  app.autoRender = !paused;
  app.systems.sound.volume = paused ? 0 : 1;
});
```

## Games from the PlayCanvas Editor

We haven't tested an exported editor project yet. These steps follow from Orion's rules:

1. Download the build as a ZIP and unpack it.
2. Put `orion-sdk.js` and `services.js` next to its `index.html`.
3. Add a module script to `index.html` that connects the SDK. The running game is `pc.app`.
4. Make a new ZIP with `index.html` at its root and try it in the preview.
