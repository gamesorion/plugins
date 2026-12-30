---
title: Statistics
group: Players and progress
description: Count numbers such as wins, coins and best times.
keywords: stats counter wins coins increment
---

Statistics are named numbers for each signed-in player. Use them for things that several devices add to, because increments from two devices both count. Check `capabilities.stats` first.

```js
if (context.capabilities.stats) {
  const { wins } = await sdk.stats.increment({ wins: 1 });
  game.showWins(wins);
}
```

The same three methods are on the player as `getStats()`, `setStats()` and `incrementStats()`.

## sdk.stats.get(keys) {0.4.0}

Resolves with an object of numbers. Without `keys` you get all of them. A name that was never set is missing.

## sdk.stats.set(values, mutationId) {0.4.0}

Sets the given numbers and keeps the others. Resolves with all numbers.

If another device has changed the numbers, setting fails with `CONFLICT`. Prefer `increment()` for counters.

## sdk.stats.increment(values, mutationId) {0.4.0}

Adds to the given numbers. A negative number subtracts. Resolves with all numbers. Numbers that were never set start at 0.

## Repeating a call safely

`mutationId` is an optional UUID. When you don't know whether a call arrived, repeat it with the same ID, and it counts only once:

```js
const id = crypto.randomUUID();
await sdk.stats.increment({ coins: 50 }, id);
```

## Limits

- 64 names. A name has 1 to 64 letters, digits, `_` or `-`.
- Numbers from -1,000,000,000,000 to 1,000,000,000,000.
- 10 KB in total. More fails with `STATS_LIMIT_EXCEEDED`.
- 60 calls per minute for each of the three methods.

Statistics come from the player's device, so a player can change them. Don't use them for anything of real value.
