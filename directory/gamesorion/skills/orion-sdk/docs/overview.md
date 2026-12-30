---
title: Overview
group: Get started
description: What the Orion SDK does, what is available today, and where to start.
keywords: introduction getting started features
---

The Orion SDK connects a browser game to Games Orion. It is one small JavaScript module with no dependencies. It works with plain JavaScript and TypeScript, and with engines that export to the web, such as Phaser, Three.js, Unity and Godot. See [all engines](engines.md).

Your game runs in a sandboxed frame. The SDK passes messages between the game and the Orion page around it. The page talks to the servers, so your game never holds a password, a token or an API key.

## Quick start

1. Put `orion-sdk.js` and `services.js` next to your game's `index.html`.
2. Call `sdk.init()`, then `sdk.ready()` when your first screen can be shown.
3. Call `sdk.gameplay.start()` when play begins, and `sdk.gameplay.stop()` when it ends.
4. Upload your ZIP in the console and run the SDK check.

The [quick start](quick-start.md) has the code for each step.

## What you can build

| Feature | Use it to | Guests | Since |
| --- | --- | --- | --- |
| [Loading, play and pause](lifecycle.md) | Show the game at the right moment and pause it with the page | Yes | First version |
| [Player and sign-in](player.md) | Recognize a player and offer sign-in | Yes | First version |
| [Saves](saves.md) | Keep progress, also on other devices | On this device only | First version |
| [Statistics](statistics.md) | Count wins, coins and other numbers | No | First version |
| [Leaderboards](leaderboards.md) | Rank players by score or time | Read only | First version |
| [Public player data](public-players.md) | Show names, avatars, skins or replays of other players | Read only | 0.6.0 |
| [Friends](friends.md) | List friends who play your game and visit them | No | 0.7.0 |
| [Gifts and help](gifts-and-help.md) | Let friends send and ask for things | No | 0.7.0 |
| [Challenges](challenges.md) | Let friends beat each other's score later | No | 0.7.0 |
| [Battles and invitations](battles.md) | Ask a friend to play now | No | 0.7.0 |
| [Live rooms](rooms.md) | Play together in real time, 2 to 8 players | No | 0.8.0 |
| [Remote flags](flags.md) | Change settings without a new upload | Yes | First version |
| [Server time](server-time.md) | Run countdowns and daily events | Yes | First version |

## Not available yet

- **Ads.** The interface is ready, but Orion doesn't show ads yet. `capabilities.ads` is `false`. See [Ads](ads.md).
- **Purchases.** Only test payments for approved testers. `capabilities.payments` is `false` for everyone else. See [Purchases](purchases.md).
- **Reviews and shortcut prompts.** The methods exist, but always answer that they are unavailable.
- **Signed player data.** Your own server can't verify who a player is.
- **Chat.** Orion has no chat. Games that pass free text between players are not accepted.

## How features are switched on

Read `context.capabilities` after `init()` on every launch, and hide what isn't there. A feature can be off for guests, in a preview, or for everyone. See [Capabilities](capabilities.md).

## Versions and compatibility

Every version is listed in the documentation online with its changes, downloads and its own documentation. A published version never changes.

Use version 0.9, called Rigel. It is the long-term support version, so it gets fixes for the time shown on the versions page. Older versions are outdated: games that use them keep working, but get no fixes. The [migration guide](migration.md) shows how to update and lists every change that can affect your code.
