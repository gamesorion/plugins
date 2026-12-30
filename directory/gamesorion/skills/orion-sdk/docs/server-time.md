---
title: Server time
group: Platform
description: A clock that is the same for all players.
keywords: clock date countdown daily timer
---

The clock on a device can be wrong, and a player can change it. Use server time for daily rewards, events and countdowns.

## sdk.serverTime()

Returns the time now in milliseconds, like `Date.now()`. It doesn't ask the server, so you can call it on every frame.

```js
const day = new Date(sdk.serverTime()).toISOString().slice(0, 10); // UTC day
```

The SDK reads the time during `init()` and counts on from there. After 15 minutes it is too old, and `serverTime()` throws `CLOCK_STALE`.

## sdk.syncServerTime()

Asks the server again, and resolves with the time. Call it every few minutes, and when the game continues after a pause:

```js
setInterval(() => sdk.syncServerTime().catch(() => {}), 10 * 60 * 1000);

sdk.onPause((paused) => {
  if (!paused) sdk.syncServerTime().catch(() => {});
});
```

The time is good enough to show, not to protect something valuable. A player can still change your game on their own device.
