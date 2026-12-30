---
title: Public player data
group: Players and progress
description: Names, avatars, skins and replays that other players can see.
keywords: nickname avatar name skin replay ghost profile
---

Every signed-in player can have a public part in your game: a name, an avatar and up to 16 KB of your own data. Other players of the same game can load it by ID. It is separate from [saves](saves.md), which stay private.

Typical uses are names on a leaderboard, a chosen skin, a decorated house to visit, or a recorded match to play against.

> **Important:** everyone can read this data, not only friends. Never put anything private in it.

## sdk.players.getMine() {0.6.0}

Resolves with the player's own public part. The first call creates it, with a new name.

```js
const me = await sdk.players.getMine();
// { id, name: 'BraveFox 4821', avatar: '', data: null }
```

Names are made by Orion and are unique in your game, so nobody can choose an offensive one. Guests can't use this method.

## sdk.players.saveMine(changes) {0.6.0}

Changes only the fields you pass, and resolves with the result.

```js
await sdk.players.saveMine({
  avatar: 'fox',
  data: { skin: 'winter', lastMatch: moves },
});
```

| Field | Type | Meaning |
| --- | --- | --- |
| `avatar` | string | A short key that your game turns into its own picture. Up to 64 letters, digits, `_` or `-` |
| `data` | object or `null` | Your own data, up to 16 KB of JSON. Replaces the earlier data completely |
| `newName` | `true` | Gives the player another name. Scores stay, because they belong to the ID |

You can save once per second. Faster calls fail with `RATE_LIMITED`, and more than 16 KB fails with `DATA_LIMIT_EXCEEDED`.

## sdk.players.get(ids) {0.6.0}

Loads up to 10 players by ID, for example from a leaderboard. Works for guests. Unknown IDs are left out, so compare by `id` and not by position.

```js
const { entries } = await sdk.leaderboards.getLeaderboardEntries('score');
const ids = entries.slice(0, 10).map((entry) => entry.player.uniqueID);
const players = await sdk.players.get(ids);
```

## Check what you load

This data comes from another player's device. Someone can change it by hand, so treat it like any input from the internet:

- Check that every field exists and has the type and range you expect.
- Show text as text. Never put it into HTML, and never run it.
- Ignore a replay that breaks your game's rules.
