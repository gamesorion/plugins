---
title: Leaderboards
group: Players and progress
description: Submit scores and show rankings.
keywords: score ranking highscore scoreboard top rank tournament event
---

A game can have up to 20 leaderboards. Create them in the [console settings](settings.md) before you use them. Everyone can read a board. Only signed-in players can submit.

```js
if (context.capabilities.leaderboards) {
  const player = await sdk.getPlayer();
  if (player.isAuthorized()) {
    await sdk.leaderboards.setLeaderboardScore('score', 1200);
  }
  const board = await sdk.leaderboards.getLeaderboardEntries('score', {
    quantityTop: 10,
    includeUser: true,
  });
  game.showBoard(board.entries, board.userRank);
}
```

## sdk.leaderboards.setLeaderboardScore(name, score, extraData)

Submits a score. Orion keeps only the best one, so you can submit after every round. Resolves with `{ updated }`, which is `false` when an earlier score was as good or better.

| Argument | Type | Rules |
| --- | --- | --- |
| `name` | string | The board's name from the settings |
| `score` | number | A whole number, 0 or more. Use milliseconds for times |
| `extraData` | string | Optional, up to 256 bytes. Saved with the score, for example the level |

Errors: `BOARD_CLOSED` outside the dates of an event board, `RATE_LIMITED` when a player submits again too soon.

## sdk.leaderboards.getLeaderboardEntries(name, options)

Resolves with the ranking.

| Option | Default | Meaning |
| --- | --- | --- |
| `quantityTop` | `10` | How many of the best to load, 0 to 100 |
| `includeUser` | `true` | Also load the player's own place |
| `quantityAround` | `3` | How many places above and below the player, 0 to 10 |

| Field | Meaning |
| --- | --- |
| `entries` | List of `{ score, rank, extraData, player }`. `player` has `uniqueID`, `publicName` and `avatar` |
| `userRank` | The player's rank, or `null` |
| `total` | How many players are on the board, also those not in `entries` |
| `description` | The same as `getLeaderboardDescription()` |

`entries` can have a gap between the best players and the player's own place. Always show `rank`, not the position in the list.

Equal scores are ranked by who reached them first.

## sdk.leaderboards.getLeaderboardPlayerEntry(name)

Resolves with the player's own entry, or `null` when there is no score yet. Only for signed-in players.

## sdk.leaderboards.getLeaderboardDescription(name)

Resolves with `{ name, title, sortOrder, scoreFormat, startsAt, endsAt }`. The dates are there only for event boards.

## Names and avatars

Every player on a board has a public name made by Orion. The avatar is the key that your game saved for the player. See [Public player data](public-players.md).

## Event boards {0.6.0}

Give a board `startsAt` and `endsAt` in the settings. Outside these times, submitting fails with `BOARD_CLOSED`, and the ranking can still be read. Use [server time](server-time.md) for the countdown.

## Is a score real?

Scores come from the player's device, so a player can fake one. Don't give prizes or anything of value for a rank. You can make cheating harder: save the moves in `players.saveMine()`, replay them on other devices, and hide scores that don't fit.
