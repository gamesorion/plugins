---
title: Loading, play and pause
group: Get started
description: Connect, show the game, report play, and pause with the page.
keywords: init ready gameplay start stop pause mute audio loading screen createOrionSDK destroy events
---

## The order of calls

| When | Call | What happens |
| --- | --- | --- |
| The page opens | `sdk.init()` | The game connects to Orion |
| The first screen can be shown | `sdk.ready()` | Orion hides its loading screen |
| A round begins | `sdk.gameplay.start()` | Friends see "Playing" |
| A round ends, or a menu opens | `sdk.gameplay.stop()` | Friends see "Online" |
| The game is removed | `sdk.destroy()` | Timers and listeners are cleaned up |

## createOrionSDK(options)

Creates the SDK. Call it once per page.

| Option | Type | Default | Meaning |
| --- | --- | --- | --- |
| `timeout` | number | `8000` | How long `init()` waits for Orion, in milliseconds |
| `parentOrigin` | string | from the address | Origin of the Orion page. Orion adds it to the address, so leave it out |
| `adProvider` | AdProvider | none | A local ad provider for development. See [Ads](ads.md) |

Without modules, the file also sets `window.OrionSDK.create()`, which does the same.

## sdk.init()

Connects and resolves with the context. Calling it again returns the same promise. After a failure you can call it again.

```js
const context = await sdk.init();
```

| Field | Type | Meaning |
| --- | --- | --- |
| `appId` | number | Your seven-digit application ID |
| `locale` | string | Language of the Orion page, for example `en` |
| `mode` | `'public'` or `'preview'` | Whether this is the published game or a draft |
| `paused` | boolean | Whether the game should start paused |
| `deviceType` | string | `desktop`, `mobile`, `tablet` or `tv`. A hint, see [Environment](environment.md) |
| `payload` | string | Text passed in the game's address. Treat it as untrusted |
| `capabilities` | object | What is available now. See [Capabilities](capabilities.md) |

Errors: `UNAVAILABLE` when the game isn't open on Orion or the page doesn't answer in time, `INVALID_ORIGIN` when the address lost its `#orionOrigin=…` part, `CLOSED` after `destroy()`.

## sdk.ready()

Tells Orion that the game can be shown. Call it once, when the first screen is drawn. A menu counts, also when a level behind it is still loading.

Alias: `sdk.features.LoadingAPI.ready()`.

> **Important:** never wait for a tap, a sign-in or a choice before you call `ready()`. The player can't see your game until then, and the SDK check fails.

## sdk.gameplay.start()

Tells Orion that the player is playing now. Alias: `sdk.features.GameplayAPI.start()`.

## sdk.gameplay.stop()

Tells Orion that play has ended or is on hold, for example in a menu or a result screen. Alias: `sdk.features.GameplayAPI.stop()`.

These two calls decide what friends see:

- Between `start()` and `stop()`, friends see the player as playing your game, and `playingThisGame` is `true` in their [friends list](friends.md).
- After `stop()`, the status changes to online within about 5 seconds. A short visit to a menu doesn't show.
- A game that never calls `stop()` shows its players as playing until they close it.

`stop()` doesn't pause your game, and a pause by Orion doesn't call `stop()`.

## sdk.onPause(listener)

Calls `listener(paused)` when the game must pause or may continue, and once right away when the SDK is connected. Returns a function that removes the listener.

```js
const remove = sdk.onPause((paused) => {
  game.setPaused(paused);
  game.setMuted(paused);
});
```

Orion pauses a game when its tab is hidden, when one of Orion's own windows is open, and during an ad or a payment. Always stop the sound too.

## sdk.on(name, listener) and sdk.off(name, listener)

The same signal as two events, `game_api_pause` and `game_api_resume`. Other names throw `UNSUPPORTED`. [Friends](friends.md) and [rooms](rooms.md) have their own events.

## sdk.destroy()

Closes the connection, stops timers, and rejects what is still waiting with `CLOSED`. Call it when your game is removed from the page. It doesn't save first, so call `sdk.data.flush()` before it.
