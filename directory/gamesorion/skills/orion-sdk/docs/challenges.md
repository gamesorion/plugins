---
title: Challenges
group: Playing together
description: One player sets a score, and a friend tries to beat it later.
keywords: asynchronous beat score
---

A challenge works without both players being online. Define it in the [console settings](settings.md#friends) with an ID, a title, a daily limit and how many hours the friend has.

```js
// After a good round
await sdk.challenges.create({
  friendId: friend.id,
  challengeId: 'run',
  score: 1200,
});

// On the friend's device, after playing
const result = await sdk.challenges.submit(item.id, 1350);
game.showResult(result.score, result.friendScore); // 1350, 1200
```

## sdk.challenges.create({ friendId, challengeId, score, requestId }) {0.7.0}

Sends a challenge with the player's own score. `score` is a whole number, 0 or more. Resolves with the item.

Errors: `ALREADY_SENT` while the friend hasn't played the last one, `DAILY_LIMIT`, and `NOT_FRIEND`.

## sdk.challenges.submit(itemId, score) {0.7.0}

Called once by the friend. The first score counts, and another one is refused with `ALREADY_USED`. After the time is up, it fails with `EXPIRED`.

The sender gets an `inbox` event, and finds the result in the [inbox](inbox.md) for 7 days.

## Whose score is whose

Every item shows the scores from the reader's side: `score` is the player's own, and `friendScore` is the other one. The missing one is `null`.

## Same level for both

A challenge carries only its ID and the scores. To give both players the same level, derive it from something both can read. For example, save a seed in the sender's [public data](public-players.md) and load it with `friends.getState()`.

Scores come from the players' devices. Never give anything of value for them.
