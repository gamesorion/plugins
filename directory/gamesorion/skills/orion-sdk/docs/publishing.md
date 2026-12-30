---
title: Test and publish
group: Get started
description: The SDK check, a test checklist and the rules for your ZIP.
keywords: file types extension format upload submit review checklist sdk check zip testing qa
---

## Your ZIP

- `index.html` is at the root of the ZIP, not inside a folder.
- `orion-sdk.js` and `services.js` are included. Don't load them from another site.
- The ZIP is at most 50 MB. Unpacked it is at most 250 MB, with up to 1,000 files of at most 100 MB each.

## What your game can load

Your game runs in a closed frame, so some things that work on your own site don't work on Orion:

- **Use relative paths.** Your game isn't at the root of its address. `assets/level.json` works, `/assets/level.json` doesn't. In Vite, set `base: './'`.
- **Put scripts and styles in the ZIP.** They can't come from another site. This includes Google Fonts: add the font files to your build.
- **Other addresses need permission.** Images, sound, fonts and network requests to your own server work after you add its address to **Hosts** in the console's settings.
- **There is no browser storage.** `localStorage`, cookies and IndexedDB throw an error. Use [Saves](saves.md).

[All engines](engines.md#rules-for-every-engine) has the complete list.

## File types

| Kind | Accepted |
| --- | --- |
| Pages and code | html, css, js, mjs, wasm, json, map, webmanifest |
| Images | png, jpg, jpeg, webp, avif, gif, svg, ico |
| Sound and video | mp3, ogg, oga, opus, wav, m4a, aac, flac, mp4, webm |
| Fonts | woff, woff2, ttf, otf, fnt |
| 3D models and textures | glb, gltf, obj, mtl, fbx, skel, hdr, env, ktx, ktx2, basis, dds, astc, pvr, pkm |
| Engine files | data, bin, bundle, hash, unityweb, pck, pak, arcd, arci, dmanifest, projectc, cconb, unx |
| Levels, text and shaders | atlas, xml, tmx, tsx, ldtk, plist, csv, txt, toml, yaml, yml, ron, lua, glsl, vert, frag, wgsl |

A ZIP with any other file is refused, also when the file is hidden. Compressed `.gz` and `.br` files and ZIP files inside the ZIP aren't accepted.

## Images and videos

| What | Format | Size |
| --- | --- | --- |
| Game icon | WebP or AVIF, 512 × 512 | 1.5 MB |
| Cover | WebP or AVIF, 800 × 470 | 1.5 MB |
| Screenshots | WebP or AVIF, up to 10 per platform | 1.5 MB each |
| Gameplay videos | MP4 or WebM, up to 10 seconds and 1080p | 10 MB each |
| Advertising videos | The same as gameplay videos, up to 2 per language | 10 MB each |

Images can't be animated. Vertical videos are at most 1080 × 1920. Files you uploaded before these limits stay in your listing until you replace them.

## The SDK check

The check opens your saved draft and watches what your game reports. You run it when you submit.

| Step | Turns green when |
| --- | --- |
| SDK connected | `sdk.init()` has connected |
| Game reported ready without any input | `sdk.ready()` was called before you touched the game |
| Saved progress requested | Progress was loaded, for example with `sdk.data.ready()`. Only for games that say they save through the SDK |
| Gameplay start reported | `sdk.gameplay.start()` was called after you started a round |

Your game has 60 seconds to connect and report ready. After that, play until the last step is green. A new upload needs a new check.

| Result | What to do |
| --- | --- |
| The game never called `sdk.init()` | Check that both SDK files are in the ZIP and that the module is loaded |
| `ready()` was never called | Call it when the first screen is drawn, before any choice or tap |

## Test checklist

Use the preview, first as a guest and then signed in.

**Basics**

1. The game appears without errors in the browser's console.
2. Start a round, switch to another tab and come back. Game and sound pause and continue.
3. Open it on a phone, in both directions if you support them.

**Progress**

1. Save, reload the page, and check that the progress is back.
2. Sign in as a guest with progress. It moves to the account.
3. Open the game in a second browser with the same account. The progress is there after the upload.
4. In the preview, open "Preview save diagnostics" to see the last operation, its size and its error code.

**Scores**

1. Submit a better and a worse score. Only the better one counts.
2. Open the leaderboard as a guest. Reading works, and no submit button is shown.

**Friends**

You need two accounts that are friends on Orion. For a preview, both must be in your team.

1. Each player sees the other in `friends.list()`.
2. Start and stop a round. The status changes between playing and online.
3. Send, accept, decline and cancel an invitation, and let one run out.
4. Join a room with both, close one tab in the middle of a game, and open it again.
5. Use every gift, help and challenge once, and again after the daily limit.

## Before you submit

- Every call that can fail has an answer for the player. See [Error codes](errors.md).
- Nothing you show depends on a missing capability.
- Data from other players is checked before you use it.
- No free text passes between players.
