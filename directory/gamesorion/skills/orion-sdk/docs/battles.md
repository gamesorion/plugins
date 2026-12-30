---
title: Battles and invitations
group: Playing together
description: Ask a friend to play right now.
keywords: duel invite invitation versus pvp match accept decline cancel
---

There are two ways to ask a friend to play together:

| | `battles.invite()` | `friends.openInvite()` |
| --- | --- | --- |
| Who picks the friend | Your game | The player, in Orion's window |
| Reaches | Friends who have played your game | All friends |
| How many | One friend | Up to 10 |
| Time to answer | 10 seconds to 10 minutes | 10 minutes |
| Item kind | `battle` | `invite` |

Both lead to a [live room](rooms.md) with the item's ID.

## How it works

1. The player sends a battle and sees a countdown.
2. The friend is asked. In your game, your game shows the question. Anywhere else on Orion, Orion shows it.
3. The friend accepts or declines. Both games get an `inbox` event.
4. Both join the room.

```js
// The player who invites
const battle = await sdk.battles.invite({ friendId: friend.id, seconds: 30 });

const remove = sdk.social.on('inbox', async () => {
  const items = await sdk.social.inbox();
  const now = items.find((item) => item.id === battle.id);
  if (now?.status === 'answered') {
    remove();
    game.startMatch(await sdk.room.join(battle.id));
  } else if (now?.status === 'canceled') {
    remove();
    game.showDeclined(battle.friend.name);
  }
});
```

```js
// The friend, already in your game
sdk.social.on('inbox', async () => {
  const items = await sdk.social.inbox();
  const invitation = items.find(
    (item) =>
      item.kind === 'battle' &&
      item.direction === 'received' &&
      item.status === 'open'
  );
  if (!invitation) return;
  if (await game.askToPlay(invitation.friend.name)) {
    await sdk.battles.accept(invitation.id);
    game.startMatch(await sdk.room.join(invitation.id));
  } else {
    await sdk.battles.decline(invitation.id);
  }
});
```

```js
// The friend, whose game was opened by the invitation
const launch = await sdk.social.getLaunch();
if (launch) game.startMatch(await sdk.room.join(launch.id));
```

## sdk.battles.invite({ friendId, seconds, requestId }) {0.7.0}

Sends an invitation and resolves with the item. `seconds` is a whole number from 10 to 600, and 600 when left out. It was added in 0.9.0.

A new invitation to the same friend replaces the earlier one.

## sdk.battles.accept(itemId) {0.9.0}

Accepts an invitation. The friend then has 10 more minutes to open the game and join, because a large game needs time to load.

Opening an invitation, or joining its room, accepts it too.

## sdk.battles.decline(itemId) {0.9.0}

Declines an invitation. The sender finds it as `canceled`.

## sdk.battles.cancel(itemId) {0.9.0}

Takes back your own invitation while it is unanswered.

If both players act at the same moment, one of them wins. The other gets `ALREADY_USED`.

## Show the countdown

Use Orion's clock. The clock on a device can be wrong by minutes.

```js
const left = Date.parse(battle.expiresAt) - sdk.serverTime();
```

When it reaches zero, read the inbox once more. `canceled` means the friend declined, and a missing item means they didn't answer.

## Errors

| Code | Why |
| --- | --- |
| `EXPIRED` | The time to answer is over |
| `ALREADY_USED` | It was already accepted, declined or taken back |
| `NOT_FRIEND` | They are not friends, or the friend has never played your game |
| `RATE_LIMITED` | More than 60 sent in an hour |

## Always offer another way

A friend may not answer. Offer another friend, an opponent from [public player data](public-players.md), or a [challenge](challenges.md) for later.
