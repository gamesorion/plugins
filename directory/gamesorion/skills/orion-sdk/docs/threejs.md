---
title: Three.js
group: Engines
description: Connect a Three.js or React Three Fiber game.
keywords: three threejs webgl 3d glb gltf react three fiber r3f javascript engine
---

Three.js works on Orion without changes. This page was tested with version 0.188.0, including a GLB model with its texture inside.

## Connect

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createOrionSDK } from './orion-sdk.js';

const sdk = createOrionSDK();
await sdk.init();

const renderer = new THREE.WebGLRenderer({ antialias: true });
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
camera.position.z = 4;
document.body.append(renderer.domElement);

const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight(0xffffff, 0x888888, 3));
const { scene: hero } = await new GLTFLoader().loadAsync('hero.glb');
scene.add(hero);

const listener = new THREE.AudioListener();
camera.add(listener);

const resize = () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
};
addEventListener('resize', resize);
resize();

const frame = () => {
  hero.rotation.y += 0.01;
  renderer.render(scene, camera);
};
renderer.setAnimationLoop(frame);

await sdk.ready();

sdk.onPause((paused) => {
  renderer.setAnimationLoop(paused ? null : frame);
  if (paused) listener.context.suspend();
  else listener.context.resume();
});
```

If you measure time with a clock, the first frame after a pause sees one long step. Limit the step, for example to 0.1 seconds.

## Compressed models

- Models as `.glb` and `.gltf` and textures as `.ktx2` can be in your ZIP.
- The Draco and KTX2 loaders need extra files. Put them in your ZIP and give the loader a relative path. The addresses in many examples point to another site and are blocked.
- We haven't tested Draco and KTX2 on Orion yet.

## React Three Fiber

React Three Fiber was tested with version 9.8.2. Report ready from inside the scene, after its textures are loaded, and keep `paused` as a React state that you set in `sdk.onPause()`. Give the canvas `frameloop="never"` while it is true and `frameloop="always"` otherwise.
