---
title: Gifts and help
group: Playing together
description: Let friends give each other things, or ask for them.
keywords: send gift ask help claim collect reward
---

First define your gifts and kinds of help in the [console settings](settings.md#friends). Each has an ID, a title and a daily limit. Orion makes sure that each one counts only once. What it is worth is up to your game.

## Gifts

1. A player sends a gift.
2. The friend finds it in the [inbox](inbox.md) and claims it.
3. Your game gives it to the friend.

```js
await sdk.gifts.send({ friendId: friend.id, giftId: 'coin' });

// On the friend's device
for (const item of await sdk.social.inbox()) {
  if (item.kind === 'gift' && item.direction === 'received') {
    await sdk.gifts.claim(item.id);
    game.grant(item.name);
  }
}
```

### sdk.gifts.send({ friendId, giftId, requestId }) {0.7.0}

Sends a gift and resolves with the item. It costs the sender nothing. If it should, take it from the sender in your game.

### sdk.gifts.claim(itemId, requestId) {0.7.0}

Takes a gift, once. Give it to the player only after this resolves. An unclaimed gift expires after 30 days.

## Help

1. A player asks a friend for something.
2. The friend answers with one tap.
3. The player who asked collects it.

```js
await sdk.help.request({ friendId: friend.id, helpId: 'wood' });

// On the friend's device
await sdk.help.answer(item.id);

// Back on the first device
if (item.kind === 'help' && item.direction === 'sent' && item.status === 'answered') {
  await sdk.help.collect(item.id);
  game.grant(item.name);
}
```

### sdk.help.request({ friendId, helpId, requestId }) {0.7.0}

Asks a friend, and resolves with the item. A request that nobody answers expires after 3 days.

### sdk.help.answer(itemId) {0.7.0}

Called by the friend. Afterwards the item is gone from the friend's inbox.

### sdk.help.collect(itemId, requestId) {0.7.0}

Called by the player who asked, once. The answer can be collected for 7 days.

## Rules and errors

| Code | Why | What to tell the player |
| --- | --- | --- |
| `ALREADY_SENT` | The friend hasn't used the last one of this kind | "Waiting for your friend" |
| `DAILY_LIMIT` | The daily limit of this kind is used up, counted over the last 24 hours | "Come back tomorrow" |
| `ALREADY_USED` | Claimed or collected before, perhaps on another device | Read the inbox again |
| `EXPIRED` | Too old | Read the inbox again |
| `NOT_FRIEND` | They are no longer friends | Read the friends list again |

If your game closes between the claim and the save, the gift would be lost. To prevent that, save the `requestId` first. After a restart, claim again with the same ID: Orion gives the same answer as the first time.
