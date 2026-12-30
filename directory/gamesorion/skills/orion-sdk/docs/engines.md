---
title: All engines
group: Engines
description: Which engines work on Orion, what was tested and what to change.
keywords: engine framework support compatible html5 webgl export unreal phaser construct gamemaker gdevelop cocos defold love bevy rpg maker renpy twine pico-8 flutter flame haxe heaps libgdx cryengine
---

Orion runs any game that is a web page: HTML, JavaScript and WebAssembly. The SDK is plain JavaScript, so it works next to any engine that runs there.

| Status | Meaning |
| --- | --- |
| **Tested** | We ran a small game with the SDK in a copy of Orion's game page, in Chrome |
| **Tested, with a change** | It ran after the change that is described |
| **Not tested** | It exports to the web, but we haven't run it. Try it in the preview before you decide |
| **Not supported** | It can't run on Orion today |

## JavaScript engines

| Engine | Status | Tested version |
| --- | --- | --- |
| [Phaser](phaser.md) | Tested | 4.3.0 and 3.90.0 |
| PixiJS | Tested, with a change | 8.24.0 and 7.4.3 |
| [Three.js](threejs.md) | Tested | 0.188.0 |
| [React Three Fiber](threejs.md#react-three-fiber) | Tested | 9.8.2 |
| Babylon.js | Tested | 9.40.0 |
| [PlayCanvas](playcanvas.md) | Tested | 2.25.0 |
| [Excalibur](javascript-engines.md) | Tested | 1.0.1 |
| [KAPLAY](javascript-engines.md) | Tested | 3001.0.19 |
| [Kaboom](javascript-engines.md) | Tested | 3000.1.17 |
| [melonJS](javascript-engines.md) | Tested | 20.25.1 |
| [LittleJS](javascript-engines.md) | Tested | 1.31.9 |
| [Kontra](javascript-engines.md) | Tested | 10.0.2 |
| [p5.js](javascript-engines.md) | Tested | 2.4.0 |
| [A-Frame](javascript-engines.md) | Tested, without VR | 1.8.0 |
| [Galacean](javascript-engines.md) | Tested | 1.6.14 |
| [CreateJS](javascript-engines.md) | Tested | 0.8.3 |
| [Stage.js](javascript-engines.md) | Tested | 1.0.2 |
| [rot.js](javascript-engines.md) | Tested | 2.2.1 |

A game without an engine works too. Start with the [quick start](quick-start.md).

PixiJS, Babylon.js and Defold have their own pages in the documentation online. For PixiJS and Defold, ask the user to open the page and to give you its steps, because the game needs a change that is only described there.

## Engines with an editor or a compiler

| Engine | Status | What to know |
| --- | --- | --- |
| [Unity](unity.md) | Tested | 6000.7, with Decompression Fallback on and Data Caching off |
| [Godot](godot.md) | Tested | 4.8, exported without threads |
| Defold | Tested, with a change | 1.14.2. `html5.run()` needs one change after each export |
| LÖVE | Tested, with a change | 11 through love.js 11.4.1. See [below](#love) |
| Cocos Creator | Not tested | Use a web build |
| Construct 3 | Not tested | Switch **Use worker** off, so the game and the SDK share one page |
| GameMaker | Not tested | Use an HTML5 build with `index.html` at the root of the ZIP |
| GDevelop | Not tested | It draws with PixiJS, so expect the same change |
| PlayCanvas Editor | Not tested | Download the build as a ZIP. The engine itself is tested |
| Bevy | Not tested | Build for WebAssembly without threads |
| Haxe: HaxeFlixel, OpenFL, Heaps | Not tested | Use the HTML5 or JavaScript target |
| Flutter with Flame | Not tested | Include the renderer in the build. It can't load from another site |
| libGDX | Not tested | Use a web backend |
| raylib and SDL | Not tested | Build with Emscripten, without threads |
| PICO-8 | Not tested | Export to HTML and name the page `index.html` |

## Not supported

This list follows from how these engines work. We didn't run them.

| Engine | Why |
| --- | --- |
| Unreal Engine | See [below](#unreal-engine) |
| CryEngine | It has no web export |
| RPG Maker MV and MZ | Damage formulas and script commands use `eval()`, which is blocked |
| Ren'Py | Its web build contains a ZIP file and runs scripts with `eval()` |
| Twine | Its story formats run scripts with `eval()` |

### Unreal Engine

Unreal Engine 5 can't export a game for the browser. Epic took the HTML5 export out of Unreal Engine 4 with version 4.24 and left it to the community. Those community versions are for old Unreal Engine 4 releases, and we haven't tested one.

Pixel Streaming shows an Unreal game in a browser, but the game runs on a server and sends video. Orion hosts files and doesn't run game servers, so this doesn't work either.

If Unreal gets a web export again, it has to follow the rules below like every other engine.

## Rules for every engine

Orion shows games in a sandbox, so a game can't touch the player's account or other sites. These rules come from it:

| What | On Orion | What to do |
| --- | --- | --- |
| `eval()` and `new Function()` | Blocked | Choose the engine's version or setting without them |
| WebAssembly, WebGL 2 | Work | |
| Threads, `SharedArrayBuffer` | Not available | Export without threads |
| `localStorage`, IndexedDB, cookies | Blocked | Save with the SDK. See [Saves](saves.md) |
| Workers | Work from a `blob:` address, not from a file | Load the code, then start the worker from a `Blob` |
| Service workers, offline apps | Not available | Switch progressive web app options off |
| Other sites | Blocked, unless you allow them in the [settings](settings.md) | Put engine files, fonts and sounds in the ZIP |
| Addresses | The game isn't at the root of a site | Use relative paths. In Vite, set `base: './'` |
| Sound | Starts after the player's first tap | The same as on every website |

The ZIP must follow the [size limits](limits.md#settings-and-files) and can only contain [these file types](publishing.md#file-types).

## Connect an engine that isn't listed

Every engine needs the same four things. Add them where your engine lets you run JavaScript:

```js
import { createOrionSDK } from './orion-sdk.js';

const sdk = createOrionSDK();
await sdk.init();

// 1. The first screen is drawn.
await sdk.ready();

// 2. Orion pauses the game: stop the loop and the sound.
sdk.onPause((paused) => engine.setPaused(paused));

// 3. A round starts and ends.
await sdk.gameplay.start();
await sdk.gameplay.stop();

// 4. Progress is saved through Orion.
await sdk.data.ready();
sdk.data.setItem('progress', JSON.stringify({ level: 2 }));
await sdk.data.flush();
```

## LÖVE

love.js turns a LÖVE game into a web page. Use its compatibility mode, which works without threads. Two changes are needed:

1. In the exported `game.js`, replace the line that starts with `if (typeof Module === 'undefined') Module = eval(` with `if (typeof Module === 'undefined') Module = {};`.
2. love.js keeps its files in IndexedDB, which is blocked. Load a replacement that keeps them in memory before `game.js`.

The page around the game can use the SDK for loading, play and pause. Nothing connects Lua to the SDK yet, so saves and scores from Lua need your own bridge.
