---
title: Saves
group: Players and progress
description: Keep a player's progress on this device and in the cloud.
keywords: cloud save storage progress localStorage persist getItem setItem sync data checkpoint
---

There are two ways to save. Use one of them, not both, because they share the same storage.

| | `sdk.data` | `sdk.saves` |
| --- | --- | --- |
| Works like | `localStorage`: text by key | One JSON object with a revision number |
| Saves | By itself, shortly after a change | When you call it |
| Conflicts | Loads the newer save | You decide |
| Best for | Most games | Games that merge progress themselves |

Check `capabilities.localSaves` or `capabilities.cloudSaves` first.

## Where progress is stored

| Player | Stored | Notes |
| --- | --- | --- |
| Guest | In this browser | Lost when the player clears browser data |
| Signed in | On this device first, then in the cloud | Works offline and uploads later |

A finished save means that it is safe on this device. Another device sees it after the upload.

When a guest signs in, an empty account takes over the guest's progress. If both have progress, the player chooses.

## sdk.data.ready() {0.4.0}

Loads the saved data. Wait for it before you read or write anything, also before you start a new game. Otherwise you could overwrite old progress.

```js
await sdk.data.ready();
const saved = sdk.data.getItem('progress');
const progress = saved === null ? newGame() : JSON.parse(saved);
```

Before it resolves, the methods below throw `NOT_READY`. It rejects with `LEGACY_SAVE` if your game has saved with `sdk.saves` or `setData()` and the data contains something other than text.

## sdk.data.getItem(key) {0.4.0}

Returns the text, or `null`.

## sdk.data.setItem(key, value) {0.4.0}

Stores text. Both arguments must be strings, so use `JSON.stringify()` for objects. The upload starts one second after the last change, or after 30 seconds of constant changes.

## sdk.data.removeItem(key) {0.4.0}

Removes one key.

## sdk.data.clear() {0.4.0}

Removes everything your game has saved for this player.

## sdk.data.flush() {0.4.0}

Saves now and resolves when it is done. Use it at important moments, such as the end of a level, not after every move: changes are saved without it, and there is a [limit](limits.md).

```js
sdk.data.setItem('progress', JSON.stringify(progress));
try {
  await sdk.data.flush();
} catch (error) {
  if (error.code === 'CONFLICT') {
    // Another device saved something newer. It has been loaded.
    game.restore(JSON.parse(sdk.data.getItem('progress')));
  }
}
```

After `CONFLICT`, `sdk.data` already holds the newer save, and your last changes are gone. Restore your game from it.

The same can happen when the SDK saves by itself. Your game gets no error then, only a warning in the browser's console, and `getItem()` returns the newer data. Call `flush()` at important moments to notice it.

## sdk.saves.load()

Resolves with `{ revision, data }`. Without a save it is `{ revision: 0, data: null }`.

## sdk.saves.save(data, revision, mutationId)

Saves an object if nobody has saved since you loaded. Pass the revision that you read last, and keep the one that comes back.

```js
let { revision, data } = await sdk.saves.load();

async function save(next) {
  try {
    ({ revision } = await sdk.saves.save(next, revision));
  } catch (error) {
    if (error.code !== 'CONFLICT') throw error;
    const newer = await sdk.saves.load();
    revision = newer.revision;
    game.merge(newer.data);
  }
}
```

`mutationId` is a UUID and optional. Pass the same one when you repeat a save after `TIMEOUT`, and it counts only once. Using it again with other data fails.

## player.getData(keys)

Reads from the same object as `sdk.saves`. Without `keys` you get everything.

## player.setData(data)

Loads the current save, replaces the keys you pass, and saves. Other keys stay. If another device saves at the same moment, it fails with `CONFLICT`.

```js
const player = await sdk.getPlayer();
await player.setData({ level: 2 });
const { level } = await player.getData(['level']);
```

## Limits

- 1 MB (1,048,576 bytes) of JSON per player and game, with keys and punctuation included.
- 100 loads and 100 saves in five minutes. The SDK joins fast changes to `sdk.data`, so games rarely reach this.

The console shows a warning at 80 % and at 95 %. Over the limit, `flush()` fails with `DATA_LIMIT_EXCEEDED`. The error has `usedBytes` and `allowedBytes`, and the last good save stays in the cloud. When `capabilities.deviceRecovery` is `true`, one copy of up to 2 MB is kept on this device until you save less.

## Good to know

- Save choices and progress, not things you can calculate again.
- Put a version number in your data, so that a later version of your game can read it.
- Never save anything secret, and don't use a save as proof of a purchase.
