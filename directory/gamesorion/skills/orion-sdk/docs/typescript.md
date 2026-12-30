---
title: TypeScript
group: Reference
description: Types for every method, and how to set them up.
keywords: types typings d.ts
---

Keep `orion-sdk.d.ts` next to `orion-sdk.js`. TypeScript finds it by its name, without any settings.

```ts
import { createOrionSDK, OrionError } from './orion-sdk.js';
import type { OrionFriend, OrionRoom, SocialItem } from './orion-sdk.js';

const sdk = createOrionSDK();

async function loadFriends(): Promise<OrionFriend[]> {
  const { capabilities } = await sdk.init();
  return capabilities.social ? sdk.friends.list() : [];
}
```

If your bundler copies the SDK into your own file, that is fine. Include `services.js` too, because the SDK imports it.

## The most used types

| Type | What it is |
| --- | --- |
| `OrionSDK` | The object from `createOrionSDK()` |
| `OrionContext` | The answer of `init()`, with `capabilities` |
| `OrionPlayerAPI` | The answer of `getPlayer()` |
| `OrionSave` | `{ revision, data }` |
| `PublicPlayer` | A player's public part |
| `BoardEntries`, `BoardEntry` | A leaderboard and one line of it |
| `OrionFriend` | One friend |
| `SocialItem` | A gift, help request, challenge, battle or invitation |
| `OrionRoom`, `RoomPlayer` | A room and one player in it |
| `OrionError` | An error with a `code` |

## Errors

A caught error is `unknown` in TypeScript. Check for the code itself, because some errors are plain `Error` objects with a `code`:

```ts
const codeOf = (error: unknown) =>
  (error as { code?: string } | null)?.code ?? 'UNAVAILABLE';
```

## Data from other players

The type `Record<string, unknown>` on `PublicPlayer.data`, and `unknown` on room messages, are there on purpose. Check the content before you use it as one of your own types.
