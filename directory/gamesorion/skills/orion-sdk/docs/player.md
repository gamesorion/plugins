---
title: Player and sign-in
group: Players and progress
description: Recognize the player and offer sign-in.
keywords: login sign in signin auth account user id identity profile getPlayer
---

## sdk.getPlayer()

Resolves with the current player. Works for guests too.

```js
const player = await sdk.getPlayer();

if (player.isAuthorized()) {
  game.setPlayerId(player.getUniqueID());
}
```

| Method | Returns |
| --- | --- |
| `getUniqueID()` | The player's ID in your game. An empty string for guests |
| `isAuthorized()` | `true` when signed in |
| `getName()` | A general word such as "Player", not a personal name |
| `getPhoto()` | Always an empty string |
| `getData(keys)`, `setData(data)` | See [Saves](saves.md) |
| `getStats(keys)`, `setStats(values)`, `incrementStats(values)` | See [Statistics](statistics.md) |

> **Note:** don't show `getName()` to players. It isn't a name, and it doesn't follow the language of the page. Use [public player data](public-players.md) for a name and an avatar.

## Player IDs

- The ID is the same on every visit and every device.
- It is the same ID as in `players`, `friends` and `leaderboards`.
- It only means something in your game. The same person has another ID in another game.
- It isn't proof of who a player is. Don't use it to sign a player in to your own server.

## sdk.player.get()

The same as plain data: `{ id, name, isAuthorized }`. `id` is `null` for guests.

## sdk.auth.openAuthDialog()

Opens Orion's sign-in page. This leaves the game and comes back to it afterwards, so your game starts again.

```js
signInButton.addEventListener('click', async () => {
  await sdk.data.flush(); // The page is about to change.
  await sdk.auth.openAuthDialog();
});
```

It resolves with `{ status: 'redirecting' }`, not with a player. Read the player again after the next `init()`. Check `capabilities.auth` before you show the button, and call it only after a click.

What a guest saved moves to the account after sign-in. If both have progress, Orion asks the player which one to keep.
