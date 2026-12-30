# Games Orion

Publish your browser game on [Games Orion](https://www.gamesorion.com) with the help of Claude. The plugin teaches Claude the rules of the Orion SDK: how to add it to a game, how to review the build and what to leave to you. Games Orion is a product of [Xazri Studio](https://www.xazristudio.com).

## What you can ask

- "Add the Games Orion SDK to this game, with saves."
- "Review my game's build for Games Orion and fix what is wrong."
- "Prepare the ZIP and the listing texts for Games Orion."
- "Show my teams and games on Games Orion."
- "What is still missing before I can submit my game?"

It works for games that run in a browser: plain JavaScript, common web engines, Unity WebGL and Godot web builds.

## Commands

| Command | What it does |
| --- | --- |
| `/gamesorion:add-sdk` | Adds the SDK to your game, or updates it |
| `/gamesorion:check` | Reviews a build against Orion's rules, and fixes what is wrong |
| `/gamesorion:prepare` | Makes the ZIP and writes the listing texts, ready for the console |

## Before you start

Download the Orion SDK, version 0.9.2, from the [documentation](https://console.gamesorion.com/sdk) and save it with your game. Claude connects it to the game. If you haven't done this yet, Claude tells you when it is needed.

## Connect your account

Choose **Connect** on the plugin's page and sign in to Games Orion. Claude can then show your teams, your games and what a game still needs before you submit it. The connection can only read. You can use the rest of the plugin without it.

## What is inside

- one skill and three commands, all written instructions
- the SDK documentation for version 0.9.2, in `skills/orion-sdk/docs`
- the address of the Games Orion server, for the connection

The plugin runs no programs on your computer. When a new SDK version is out, its documentation comes with an update of this plugin.

## What it reads and sends

Claude reads your game's code and the files in this plugin. When you connect your account, Claude sends the number of a game or the words of a documentation search to Games Orion, and gets back your username, teams, games and their status, or documentation pages. It doesn't send your game's files. A game that uses the SDK talks to Games Orion only while someone plays it there. See the [privacy policy](https://www.gamesorion.com/privacy).

## What it can't do

It can't run your game on Orion, upload it, submit it for review or publish it. You do that yourself in the [console](https://console.gamesorion.com).

## If something doesn't work

- The game shows an SDK error: give Claude its code, for example `RATE_LIMITED`.
- Anything else: [support](https://www.gamesorion.com/help) and [documentation](https://console.gamesorion.com/sdk).
