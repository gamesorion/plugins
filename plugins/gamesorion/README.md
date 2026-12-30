# Games Orion

Publish your browser game on [Games Orion](https://www.gamesorion.com) with the help of your coding agent. The plugin teaches the agent the rules of the Orion SDK, and gives it a local checker and a command line for drafts. Games Orion is a product of [Xazri Studio](https://www.xazristudio.com).

## Install

In Claude Code:

```text
/plugin install gamesorion --marketplace gamesorion/plugins
```

In a terminal, for Codex:

```sh
codex plugin marketplace add gamesorion/plugins
codex plugin add gamesorion@gamesorion
```

## What you can ask

- "Add the Games Orion SDK to this game, with saves, and check it."
- "Check my game's build for Games Orion and fix what fails."
- "Upload this game to Games Orion as a draft and tell me what is missing."

It works for games that run in a browser: plain JavaScript, common web engines, Unity WebGL and Godot web builds.

## Commands

In Claude Code. In Codex, ask in your own words.

| Command | What it does |
| --- | --- |
| `/gamesorion:add-sdk` | Adds the SDK to your game, or updates it |
| `/gamesorion:check` | Checks a build the way Orion runs it, and fixes what fails |
| `/gamesorion:upload` | Uploads the game as a private draft |
| `/gamesorion:status` | Shows the draft, what is missing and the review |
| `/gamesorion:submit` | Checks that everything is ready and opens the console, where you submit |

## What you need

- [Node.js](https://nodejs.org) 22 or newer
- Chrome, Chromium or Edge, for the checker
- A free [developer account](https://console.gamesorion.com), to see your games and to upload a draft

## What is inside

| Part | What it does |
| --- | --- |
| `commands/` | The commands above, as written instructions |
| `skills/orion-sdk/SKILL.md` | Instructions for the agent: how to add the SDK, and what it must leave to you |
| `skills/orion-sdk/scripts/orion-check.mjs` | Runs a game build in your own browser, on your computer, and lists problems |
| `skills/orion-sdk/scripts/orion.mjs` | Signs in, uploads a draft and prepares its settings |
| `mcp.json` | The address of our MCP server, `console.gamesorion.com/mcp`: your teams and games, and the documentation |

The plugin has no hooks and no background process. It installs no packages.

## What it reads, sends and stores

- **Documentation:** the agent reads the public SDK pages at `console.gamesorion.com`, and downloads the SDK files from there into your game.
- **MCP server:** you sign in with Games Orion and allow the access in the console. The agent can then see your username, teams and games, and what a draft still misses, and search the documentation. It can't change anything. It sends only the search words, or the name of a page or number of a game. The access lasts 30 days, and you can end it in the console under Access tokens.
- **Checker:** it serves your build on `127.0.0.1` and opens it in a new temporary browser profile, which it deletes afterwards. It doesn't upload anything. Your game can still load the external addresses that you allow with `--host`.
- **Command line:** it sends data only to `console.gamesorion.com` and the storage address that the console gives it for uploads, and only when you ask to sign in or upload. It sends the game build, its pictures and videos, and the contents of `orion.json`.
- **Sign-in:** you allow the access yourself in your browser. The access token lasts 30 days and is stored on your computer in `~/.config/orion/credentials.json` (in `%APPDATA%\orion` on Windows), readable only by you. `orion.mjs logout` removes it. The plugin never asks for your password.

The programs collect no usage data. See the [privacy policy](https://www.gamesorion.com/privacy).

## What it can't do

A draft is private to your team. The plugin can't run the final SDK check, submit a game for review or publish it. You do that yourself in the [console](https://console.gamesorion.com). It asks you before it changes the settings of a live game or withdraws a game from review.

## Help

- [Documentation](https://console.gamesorion.com/sdk/ai-agents)
- [Support](https://www.gamesorion.com/help)
