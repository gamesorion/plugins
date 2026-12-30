---
title: Friends
group: Playing together
description: List friends who play your game, visit them and invite new ones.
keywords: social invite visit online presence status
---

Players become friends on Orion, not in your game. Your game sees only friends who have also played it. Check `capabilities.social` first. It is `false` for guests.

```js
if (context.capabilities.social) {
  const friends = await sdk.friends.list();
  game.showFriends(friends);
  sdk.social.on('friends', async () => {
    game.showFriends(await sdk.friends.list());
  });
}
```

## sdk.friends.list() {0.7.0}

Resolves with friends who have ever played your game, the most recent player first.

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | string | The friend's ID in your game, the same as in `players` and on leaderboards |
| `name` | string | The friend's Orion name |
| `photo` | string or `null` | Address of the friend's picture |
| `online` | boolean or `null` | On Orion now. `null` when hidden or unknown |
| `playingThisGame` | boolean or `null` | In a round of your game now. `null` when hidden or unknown |
| `lastPlayedAt` | string or `null` | When they last played your game, as an ISO time. `null` in previews |

- `playingThisGame` follows the friend's [`gameplay.start()` and `gameplay.stop()`](lifecycle.md). A friend in your menu is only `online`.
- `null` isn't the same as `false`. Show nothing, or "status hidden", instead of "offline".
- Friends who hide their games from everyone are not in the list.
- In a preview you see friends from your own team.

A good order for a list: playing your game, then online, then everyone else.

## sdk.friends.publishState(data) {0.7.0}

Saves what others see when they visit the player, such as a house or a garden. It replaces the earlier data, and it is the same `data` as in [`players.saveMine()`](public-players.md). Use only one of the two.

```js
await sdk.friends.publishState({ house: 3, garden: ['oak', 'rose'] });
```

> **Important:** everyone in your game can read this data, not only friends.

## sdk.friends.getState(friendId) {0.7.0}

Resolves with a friend's public part, `{ id, name, avatar, data }`, or `null` when there is none yet. Rejects with `NOT_FRIEND` when they are no longer friends.

```js
const visit = await sdk.friends.getState(friend.id);
if (visit?.data) game.openHouse(visit.data);
```

Check the data before you use it. It comes from another player's device.

## sdk.friends.openInvite() {0.7.0}

Opens Orion's own window, where the player picks friends to invite. This also reaches friends who have never played your game. Your game is paused while it is open.

The call resolves at once with `{ opened: true }`. The `invited` event tells you the result:

```js
sdk.social.on('invited', async ({ count, itemId }) => {
  if (itemId) await sdk.room.join(itemId);
});
await sdk.friends.openInvite();
```

It needs a published game, and fails with `BUSY` when it was open a moment ago. See [Battles and invitations](battles.md) for what happens next.

## Friends' privacy

Each player decides on Orion who can see their games and online status. Your game gets only what the friend allows. A friendship can end at any time, so be ready for `NOT_FRIEND` on every call.

Friend IDs work only in your game. Don't try to match them with IDs from other games.
