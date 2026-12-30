---
title: Babylon.js
group: Engines
description: Connect a Babylon.js game.
keywords: babylon babylonjs webgl 3d glb gltf javascript engine
---

Babylon.js works on Orion without changes. This page was tested with version 9.40.0, including a GLB model with its texture inside.

## Connect

```js
import {
  AppendSceneAsync,
  ArcRotateCamera,
  Engine,
  HemisphericLight,
  Scene,
  Vector3,
} from '@babylonjs/core';
import '@babylonjs/loaders/glTF';
import { createOrionSDK } from './orion-sdk.js';

const sdk = createOrionSDK();
await sdk.init();

const canvas = document.querySelector('canvas');
const engine = new Engine(canvas, true);
const scene = new Scene(engine);
new ArcRotateCamera('camera', 1, 1, 5, Vector3.Zero(), scene);
new HemisphericLight('light', Vector3.Up(), scene);
await AppendSceneAsync('hero.glb', scene);

addEventListener('resize', () => engine.resize());
const frame = () => scene.render();
engine.runRenderLoop(frame);

await scene.whenReadyAsync();
await sdk.ready();

sdk.onPause((paused) => {
  if (paused) engine.stopRenderLoop(frame);
  else engine.runRenderLoop(frame);
});
```

For sound, keep the audio engine from `CreateAudioEngineAsync()` and call its `pauseAsync()` and `resumeAsync()` in `onPause()` too.

## Good to know

- Import from `@babylonjs/core` and bundle it, or copy `babylon.js` into your ZIP. Don't load it from Babylon's CDN.
- Some features load extra files from that CDN when they start: Havok physics, and the Draco, Meshopt and KTX2 decoders. Put these files in your ZIP and set their addresses. We haven't tested them on Orion yet.
- The Inspector and the VR features don't work in the sandbox.
