---
title: Error codes
group: Reference
description: Every code a call can fail with, why, and what to do.
keywords: code exception failure catch
---

When a call fails, it rejects with an error that has a `code` and an English `message` for developers. Decide by `code`, and show players your own text.

```js
try {
  await sdk.gifts.send({ friendId, giftId: 'coin' });
} catch (error) {
  switch (error.code) {
    case 'DAILY_LIMIT':
      return game.say('That was the last gift for today.');
    case 'ALREADY_SENT':
      return game.say('Your friend has a gift waiting.');
    default:
      return game.say('That did not work. Try again later.');
  }
}
```

`sdk.room.send()`, `sdk.serverTime()` and the `sdk.data` methods that aren't promises throw instead.

## Connection

| Code | Why | What to do |
| --- | --- | --- |
| `UNAVAILABLE` | Orion can't be reached, or the feature is off. With the message "Invalid fields.", an argument has the wrong type, name or range | Check your arguments first. Otherwise go on without the feature |
| `INVALID_ORIGIN` | The game's address lost its `#orionOrigin=…` part | Don't change or remove the address's hash before `init()` |
| `NOT_CONNECTED` | A call before `init()` finished, or after `destroy()` | Wait for `init()` |
| `CLOSED` | `destroy()` was called, or the room was left while joining | Nothing |
| `TIMEOUT` | No answer within 20 seconds. The call may have arrived | Repeat with the same request or mutation ID |
| `SESSION_EXPIRED`, `INVALID_SESSION` | The game was open for more than a day, or the player changed | Ask the player to reload the page |

## Arguments and limits

| Code | Why | What to do |
| --- | --- | --- |
| `invalid_request` | Any other refusal: not signed in, an ID that isn't in the settings, or an item that doesn't exist. The message says which | Check sign-in and the [settings](settings.md) |
| `INVALID_DATA` | The data can't be turned into JSON, or an ad placement has a wrong name | Fix the data |
| `TOO_LARGE` | The call is too large | Send less. See [Limits](limits.md) |
| `RATE_LIMITED` | Too many calls | Wait, and call less often. Don't repeat in a loop |
| `BUSY` | More than 8 calls are waiting, an ad is showing, or Orion's window was just open | Wait for the earlier call |
| `UNSUPPORTED` | The method or event doesn't exist, or can't work here | Check the name and the [capabilities](capabilities.md) |
| `NOT_FOUND` | The ad is no longer known | Go on without it |

## Saves and statistics

| Code | Why | What to do |
| --- | --- | --- |
| `CONFLICT` | Another device saved something newer | Load again, then decide. See [Saves](saves.md) |
| `NOT_READY` | `sdk.data` was used before `ready()` | Wait for `sdk.data.ready()` |
| `LEGACY_SAVE` | The save wasn't made with `sdk.data` | Read it with `sdk.saves.load()`, and save its values as text |
| `DATA_LIMIT_EXCEEDED` | More than 1 MB in a save, or 16 KB of public data | Save less |
| `STATS_LIMIT_EXCEEDED` | More than 64 numbers or 10 KB | Use fewer names |
| `STREAM_CONFLICT`, `STREAM_EXPIRED` | Statistics from this device are out of step | Read them again with `stats.get()` |

## Leaderboards and time

| Code | Why | What to do |
| --- | --- | --- |
| `BOARD_CLOSED` | Outside the dates of an event board | Show when it opens or that it has ended |
| `CLOCK_STALE` | The time is older than 15 minutes | Call `syncServerTime()` |

## Friends

| Code | Why | What to do |
| --- | --- | --- |
| `NOT_FRIEND` | They aren't friends, or the friend hasn't played your game | Read `friends.list()` again |
| `ALREADY_SENT` | The last one of this kind is still waiting | Tell the player to wait |
| `DAILY_LIMIT` | The daily limit is used up | Offer it again tomorrow |
| `ALREADY_USED` | It was already claimed, answered or taken back | Read the inbox again |
| `EXPIRED` | The time is over | Read the inbox again |

## Rooms

| Code | Why | What to do |
| --- | --- | --- |
| `NOT_IN_ROOM` | `send()` outside a room | Join first, and stop on `closed` |
| `ROOM_FULL` | Every place is taken | Tell the player |
| `ROOM_CLOSED` | The invitation ran out, or the room was ended | Send a new invitation |
| `ROOM_BUSY` | Orion's rooms are used up until midnight UTC | Offer a mode without rooms |

## When to try again

- **Again with the same ID:** `TIMEOUT`.
- **Later, with a growing pause:** `UNAVAILABLE`, `RATE_LIMITED`, `ROOM_BUSY`.
- **Not at all:** everything else. The same call gives the same answer.
