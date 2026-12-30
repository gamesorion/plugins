# Games Orion

Publish your browser game on [Games Orion](https://www.gamesorion.com) with the help of Claude. The plugin teaches Claude the rules of the Orion SDK: how to add it to a game, how to review the build and what to leave to you. Games Orion is a product of [Xazri Studio](https://www.xazristudio.com).

## What you can ask

- "Add the Games Orion SDK to this game, with saves."
- "Review my game's build for Games Orion and fix what is wrong."
- "Prepare the ZIP and the listing texts for Games Orion."

It works for games that run in a browser: plain JavaScript, common web engines, Unity WebGL and Godot web builds.

## Commands

| Command | What it does |
| --- | --- |
| `/gamesorion:add-sdk` | Adds the SDK to your game, or updates it |
| `/gamesorion:check` | Reviews a build against Orion's rules, and fixes what is wrong |
| `/gamesorion:prepare` | Makes the ZIP and writes the listing texts, ready for the console |

## What is inside

One skill and three commands, all written instructions. The plugin contains no programs, hooks or MCP servers, and installs no tools.

## What it downloads

When you ask Claude to add the SDK, it downloads one file: the Orion SDK, version 0.9.2, from `console.gamesorion.com`. The version and its SHA-256 checksum are fixed in the skill, and Claude compares them before it unpacks the file. The SDK is plain JavaScript that becomes part of your game.

```text
https://console.gamesorion.com/sdk/releases/0.9.2/orion-sdk-0.9.2.zip
SHA-256 811629ee0eb51b896048c7ac4fa011c5ac0660345b6c76f9d91a51e55b74ad97
```

## What it reads and sends

Claude reads the public SDK documentation at `console.gamesorion.com`. The plugin sends and stores nothing, and needs no account. See the [privacy policy](https://www.gamesorion.com/privacy).

## What it can't do

It can't run your game on Orion, upload it, submit it for review or publish it. You do that yourself in the [console](https://console.gamesorion.com).

## If something doesn't work

- The checksum differs: don't use the file. Download the SDK from the [documentation](https://console.gamesorion.com/sdk) yourself, and tell us.
- The game shows an SDK error: give Claude its code, for example `RATE_LIMITED`.
- Anything else: [support](https://www.gamesorion.com/help) and [documentation](https://console.gamesorion.com/sdk).
