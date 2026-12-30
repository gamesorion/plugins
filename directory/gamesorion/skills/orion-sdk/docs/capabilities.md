---
title: Capabilities
group: Get started
description: Find out what this player can use before you show it.
keywords: isAvailableMethod guest preview feature detection
---

`context.capabilities` says what works for this player, in this launch. Check it every time, because it differs between guests and signed-in players, and between a preview and the published game.

```js
const { capabilities } = await sdk.init();

leaderboardButton.hidden = !capabilities.leaderboards;
friendsButton.hidden = !capabilities.social;
```

## All capabilities

| Name | When it is true | Covers |
| --- | --- | --- |
| `cloudSaves` | Signed in | [Saves](saves.md) on all devices |
| `localSaves` | Guest | [Saves](saves.md) in this browser |
| `deviceRecovery` | Saves are available | Keeps one copy on this device when a save is too large |
| `stats` | Signed in | [Statistics](statistics.md) |
| `leaderboards` | Always | [Leaderboards](leaderboards.md). Guests can read, not submit |
| `players` | Always | [Public player data](public-players.md). Guests can read, not write |
| `remoteConfig` | Always | [Remote flags](flags.md) |
| `serverTime` | Always | [Server time](server-time.md) |
| `auth` | On Orion's game page | [Sign-in](player.md) |
| `social` | Signed in | [Friends](friends.md), gifts, help, challenges and battles |
| `rooms` | Signed in | [Live rooms](rooms.md) |
| `ads` | Not yet | [Ads](ads.md) |
| `payments` | Approved testers | [Purchases](purchases.md) |

"Always" describes Orion today. Orion can switch off a feature for a while, so check these too.

Newer capabilities are missing on an older Orion page. Treat a missing one as `false`.

## sdk.isAvailableMethod(name)

Resolves with `true` when a method can be used now. It connects first if needed.

```js
if (await sdk.isAvailableMethod('leaderboards.setLeaderboardScore')) {
  await sdk.leaderboards.setLeaderboardScore('score', 1200);
}
```

It answers by feature, not by player rights: `leaderboards.setLeaderboardScore` is `true` for guests too, although only signed-in players can submit. Combine it with `player.isAuthorized()`.

It knows the names of the methods on this site's pages, such as `friends.list`, `room.join`, `player.setData` and `getFlags`. `data` and `saves` are not included. Check `localSaves` and `cloudSaves` for those.

## Guests

Guests can play, save on this device, and read leaderboards. For everything else, offer sign-in at a good moment, for example after a new best score. Don't block the game behind it.

```js
if (!player.isAuthorized() && context.capabilities.auth) {
  signInButton.onclick = () => sdk.auth.openAuthDialog();
}
```

## Previews

A preview uses its own saves, statistics, scores and friends' items. They never mix with the published game. Two things differ:

- [Friends](friends.md) lists only friends who are in your team.
- Orion's invitation window needs a published game, so `friends.openInvite()` fails with `UNAVAILABLE`.
