---
title: Ads
group: Platform
description: Prepare your game for ads between rounds and for a reward.
keywords: advertising interstitial rewarded monetization
---

> **Not available yet:** Orion doesn't show ads today. `capabilities.ads` is `false`, and each call resolves with the status `unavailable`. You can add the code now, and it will do nothing until ads are switched on.

## sdk.ads.showInterstitial({ placement, breakType }) {0.3.0}

An ad in a natural break, for example between two rounds.

```js
if (context.capabilities.ads) {
  await sdk.ads.showInterstitial({ placement: 'round_end', breakType: 'next' });
}
game.nextRound();
```

| Option | Meaning |
| --- | --- |
| `placement` | Your name for the place, 1 to 64 letters, digits, `_` or `-` |
| `breakType` | `start`, `pause`, `next` or `browse` |

## sdk.ads.showRewarded({ placement }) {0.3.0}

An ad that the player chooses to watch for a reward.

```js
const ad = await sdk.ads.showRewarded({ placement: 'retry' });
if (ad.rewardEarned) game.giveExtraLife();
```

> **Important:** give the reward only when `rewardEarned` is `true`. A closed or missing ad resolves too, with `false`.

## The result

| Field | Meaning |
| --- | --- |
| `shown` | An ad was visible |
| `rewardEarned` | The player watched to the end. Never `true` for interstitials |
| `status` | `completed`, `dismissed`, `no-fill`, `failed`, `timeout`, `canceled` or `unavailable` |

The game is paused during an ad through [`onPause`](lifecycle.md). A second ad at the same time fails with `BUSY`.

## The older names

`sdk.adv.showFullscreenAdv()` and `sdk.adv.showRewardedVideo()` accept `callbacks` with `onOpen`, `onRewarded`, `onClose` and `onError`. They also resolve with the result. Use the callback or the result for a reward, never both.

## Files for development

`ad-simulator.js` in the ZIP plays through each result without a real ad. Pass it as `adProvider`. It runs only on a page that reports `capabilities.ads`, so not in Orion's preview today. `google-h5.js` is an experiment for Google's test ads and doesn't work on Orion.
