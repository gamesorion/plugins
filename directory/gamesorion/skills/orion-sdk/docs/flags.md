---
title: Remote flags
group: Platform
description: Change settings of your game without a new upload.
keywords: remote config ab test configuration
---

Flags are texts that you set in the [console](settings.md) and read in your game. Use them for difficulty, an event, or to switch off a feature that has a problem.

## sdk.getFlags({ defaultFlags })

Resolves with your default flags, replaced by the ones from the console.

```js
const flags = await sdk.getFlags({
  defaultFlags: { difficulty: 'normal', winterEvent: 'off' },
});

const winter = flags.winterEvent === 'on';
```

- Every value is text. Turn numbers into numbers yourself: `Number(flags.speed)`.
- With defaults, the call never fails. When Orion can't be reached, you get the defaults.
- Without defaults, it fails like any other call.
- Everyone gets the same flags. There are no groups of players yet.
- Players can see all flags. Never put a secret in one.

A game reads a change the next time it calls `getFlags()`, so usually on the next launch.

Limits: 64 flags, up to 1,024 characters each, and 24 KB in total.
