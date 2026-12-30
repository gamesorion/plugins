---
title: Console settings
group: Platform
description: Set up leaderboards, flags, gifts, challenges and room size.
keywords: configuration console json setup
---

Open your application in the [console](https://console.gamesorion.com/apps), then **Settings**, then **SDK configuration**. Choose **Load settings**, edit the JSON and save. Changes apply at once, without a new upload or review.

## Remote flags

Names with text values. See [Remote flags](flags.md).

```json
{ "difficulty": "normal", "winterEvent": "on" }
```

## Leaderboards

Each name is the board's ID in your game. See [Leaderboards](leaderboards.md).

```json
{
  "score": {
    "title": "Best score",
    "sortOrder": "desc",
    "scoreFormat": "number"
  },
  "lap": {
    "title": "Fastest lap",
    "sortOrder": "asc",
    "scoreFormat": "time",
    "startsAt": "2027-01-01T00:00:00Z",
    "endsAt": "2027-02-01T00:00:00Z"
  }
}
```

| Field | Values |
| --- | --- |
| `title` | 1 to 128 characters |
| `sortOrder` | `desc` when more is better, `asc` when less is better, such as a time |
| `scoreFormat` | `number` or `time` |
| `startsAt`, `endsAt` | Optional UTC times for an event |

> **Note:** `sortOrder` and `scoreFormat` can't change once a board exists. Use a new name instead. A board that you leave out is kept, so a name can never be used again for something else.

You may also see `backend`. Orion sets it for new boards. Changing it on an old board starts a new, empty ranking.

## Friends

Gifts, help, challenges and the size of a room. All parts are optional.

```json
{
  "gifts": { "coin": { "title": "Coin", "daily": 5 } },
  "help": { "wood": { "title": "Wood", "daily": 3 } },
  "challenges": { "run": { "title": "Best run", "daily": 3, "hours": 24 } },
  "rooms": { "players": 4 }
}
```

| Field | Values |
| --- | --- |
| `title` | 1 to 64 characters |
| `daily` | How many of this kind a player can send in 24 hours, 1 to 20 |
| `hours` | How long a friend can answer a challenge, 1 to 168 |
| `players` | Players in a room, 2 to 8. Without it, 2 |

Each of the first three can have up to 20 entries. Battles, invitations and the friends list work without any settings.

## Names

An ID has 1 to 64 letters, digits, `_` or `-`. The same ID is what your game passes to the SDK, for example `sdk.gifts.send({ friendId, giftId: 'coin' })`. An ID that isn't in the settings fails with `invalid_request`.

## "Settings changed"

Someone else saved while you were editing. Load the settings again, and repeat your change.
