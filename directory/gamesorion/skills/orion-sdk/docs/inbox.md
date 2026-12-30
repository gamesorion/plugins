---
title: Inbox and events
group: Playing together
description: Find out what friends have sent, and react when something changes.
keywords: notifications events getLaunch requestId idempotent retry
---

Gifts, help requests, challenges and battles are all items in one inbox. This page covers what they share. The next pages cover each kind.

## sdk.social.inbox() {0.7.0}

Resolves with up to 100 items in your game that are open or were answered recently, the newest first.

```js
for (const item of await sdk.social.inbox()) {
  if (item.direction === 'received' && item.status === 'open') {
    game.showWaiting(item.kind, item.friend.name);
  }
}
```

| Field | Meaning |
| --- | --- |
| `id` | Use it to answer the item |
| `kind` | `gift`, `help`, `challenge`, `battle` or `invite` |
| `name` | The gift, help or challenge ID from your settings. Empty for battles and invitations |
| `direction` | `sent` or `received` |
| `status` | See below |
| `friend` | `{ id, name, photo }` of the other player |
| `score`, `friendScore` | Challenges only. The player's own score and the friend's |
| `createdAt`, `expiresAt` | ISO times |

| Status | Meaning |
| --- | --- |
| `open` | Waits for the friend who received it |
| `answered` | The friend has answered. Now it waits for the sender |
| `canceled` | A battle that was declined, taken back or replaced. Only its sender sees it, until it would have expired |
| `done` | Finished. You get it as an answer to `claim()` and `collect()`, not in the inbox |

Friends whom the player chose in Orion's invitation window appear only after they accept.

## sdk.social.on(name, listener) {0.7.0}

| Event | Data | What to do |
| --- | --- | --- |
| `friends` | None | Read `friends.list()` again |
| `inbox` | None | Read `social.inbox()` again |
| `invited` | `{ count, itemId }` | The invitation window was closed. `itemId` is `null` when nobody was invited |

Returns a function that removes the listener. Other names throw `UNSUPPORTED`.

```js
const remove = sdk.social.on('inbox', refreshInbox);
```

Don't ask again and again on a timer. The events tell you when something changed, and reading is [limited](limits.md) to 60 times a minute. In a preview no `inbox` events arrive, so add a refresh button while you test.

## sdk.social.getLaunch() {0.7.0}

Resolves with the battle or invitation that opened the game, or `null`. Call it after every `init()`.

```js
const launch = await sdk.social.getLaunch();
if (launch) game.showLobby(launch.friend, launch.id);
```

A player who is already in your game can also open an invitation. Call `getLaunch()` again after an `inbox` event to notice it.

## Repeat a call safely

Every method that sends or claims takes a `requestId`, a UUID. The SDK makes one if you leave it out. After `TIMEOUT` you can't know whether the call arrived. Repeat it with the same ID, and it counts only once.

```js
const requestId = crypto.randomUUID();
const claim = () => sdk.gifts.claim(item.id, requestId);

const gift = await claim().catch((error) => {
  if (error.code === 'TIMEOUT') return claim();
  throw error;
});
```

> **Important:** use a random ID, never one made from the item's ID. Two devices could otherwise both receive the same gift.
