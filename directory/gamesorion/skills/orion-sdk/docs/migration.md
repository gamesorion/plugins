---
title: Migration guide
group: Releases
description: Move a game from an older version to 0.9, with every change that can affect your code.
keywords: migrate upgrade update breaking changes deprecated LTS support outdated
---

Version 0.9 is the long-term support version. The documentation online shows how long it is supported and which versions are outdated.

## Breaking changes

**No version since 0.3.0 has removed or renamed a method.** Code that worked with an older version also works with 0.9. These changes can still need your attention:

| From | Change | Who is affected | What to do |
| --- | --- | --- | --- |
| 0.9.0 | The inbox also returns battles with the status `canceled` | Games that show the inbox | [Handle the new status](#from-0-8-0-or-0-7-0) |
| 0.8.0 | The `invited` event also carries `itemId` | Nobody has to act | Use it to [open a room](rooms.md) |
| 0.6.0 | Leaderboard entries show a public name and an avatar, not "Player" | Games with a narrow ranking | [Make room for names](#from-0-4-0) |
| 0.4.0 | `sdk.data` keeps text only | Games that move from `sdk.saves` or `setData()` | [Convert old saves](#move-old-saves-to-sdk-data) |
| 0.3.0 | `orion-sdk.js` needs `services.js` next to it | Games from before 0.3.0 | [Copy both files](#update-in-five-steps) |

The first three come from Orion itself, so players can see them in a game that still uses an older version.

## Update in five steps

1. Take the new SDK files.
2. Replace `orion-sdk.js` and `services.js` together. They belong to the same version. TypeScript projects also replace `orion-sdk.d.ts`.
3. Read the section for your version below.
4. Upload the game, open the preview, and test loading, saving and one full round. Use an account that already has progress.
5. Run the SDK check and submit. Until the new version is published, players keep the one they have.

Players keep their saves, statistics and scores. They belong to the game, not to the SDK version.

> **Godot:** also replace `godot/bridge.js` and the `addons/orion_sdk` folder.

## From 0.9.0 or 0.9.1

The code is the same as in 0.9.2. You don't need to do anything.

## From 0.8.0 or 0.7.0

A battle that was declined, taken back or replaced stays in its sender's inbox as `canceled` until it would have expired. Don't show it as waiting:

```js
const items = await sdk.social.inbox();
const waiting = items.filter((item) => item.status === 'open');
const refused = items.filter((item) => item.status === 'canceled');
```

New in 0.9: [`battles.accept()`, `decline()` and `cancel()`](battles.md), and `seconds` for the time a friend has to answer. Without `seconds` it stays 10 minutes. From 0.7.0 you also get [live rooms](rooms.md).

## From 0.6.0

Nothing to change. New since then: [friends](friends.md), [gifts and help](gifts-and-help.md), [challenges](challenges.md), [battles](battles.md) and [live rooms](rooms.md). Check `capabilities.social` and `capabilities.rooms` before you show them.

## From 0.4.0

Every player on a leaderboard has a public name. Check that longer names fit your ranking. New since then: [public player data](public-players.md) and [event boards](leaderboards.md), and everything in the sections above.

## From 0.3.0

Your saving code keeps working. `sdk.data` is the simpler way since 0.4.0. If you want to use it, convert the old saves as shown below. Never use both ways in one game.

`sdk.stats` is a shorter way to the [statistics](statistics.md) methods of the player, which still work.

## Move old saves to sdk.data

`sdk.data.ready()` rejects with `LEGACY_SAVE` when the old save holds anything other than text. Convert it once:

```js
async function openSave() {
  try {
    await sdk.data.ready();
  } catch (error) {
    if (error.code !== 'LEGACY_SAVE') throw error;
    const { revision, data } = await sdk.saves.load();
    const asText = Object.fromEntries(
      Object.entries(data).map(([key, value]) => [key, JSON.stringify(value)])
    );
    await sdk.saves.save(asText, revision);
    await sdk.data.ready();
  }
}

await openSave();
const level = JSON.parse(sdk.data.getItem('level') ?? '1');
```

After this, read every value with `JSON.parse()` and store it with `JSON.stringify()`. An older version of your game can't read the converted save, so test with a separate account first.

## Older names that still work

| Older name | Use in new code |
| --- | --- |
| `sdk.adv.showFullscreenAdv()` | [`sdk.ads.showInterstitial()`](ads.md) |
| `sdk.adv.showRewardedVideo()` | [`sdk.ads.showRewarded()`](ads.md) |
| `sdk.getPayments()` | [`sdk.purchases`](purchases.md) |
| `getStats()`, `setStats()`, `incrementStats()` on the player | [`sdk.stats`](statistics.md) |

They stay in every 0.9 version.
