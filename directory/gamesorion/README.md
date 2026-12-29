# Games Orion

Publish your browser game on [Games Orion](https://www.gamesorion.com) with the help of Claude. The plugin teaches Claude the rules of the Orion SDK: how to add it to a game, how to check the result and what to leave to you. Games Orion is a product of [Xazri Studio](https://www.xazristudio.com).

## What you can ask

- "Add the Games Orion SDK to this game, with saves."
- "Check my game's build for Games Orion and fix what fails."
- "Upload this game to Games Orion as a draft and tell me what is missing."

It works for games that run in a browser: plain JavaScript, common web engines, Unity WebGL and Godot web builds.

## Commands

| Command | What it does |
| --- | --- |
| `/gamesorion:add-sdk` | Adds the SDK to your game, or updates it |
| `/gamesorion:check` | Checks a build the way Orion runs it, and fixes what fails |
| `/gamesorion:upload` | Uploads the game as a private draft |
| `/gamesorion:status` | Shows the draft, what is missing and the review |
| `/gamesorion:submit` | Checks that everything is ready and opens the console, where you submit |

## What is inside

One skill and five commands, all written instructions. The plugin contains no programs, hooks or MCP servers, and installs nothing.

Two optional tools from Games Orion are separate, and you decide whether to install them:

- the [build checker](https://console.gamesorion.com/sdk/ai-agents), which runs a game build in your own browser, on your computer, and uploads nothing
- the [orion command](https://console.gamesorion.com/sdk/command-line), which uploads a private draft after you sign in with your browser

Claude asks you before it installs or uses them for the first time.

## What it reads and sends

Claude reads the public SDK pages at `console.gamesorion.com`, and downloads the SDK files from there into your game. The plugin itself sends and stores nothing. If you choose to upload with the orion command, your game build, its pictures and videos, and its listing go to Games Orion. See the [privacy policy](https://www.gamesorion.com/privacy).

## What it can't do

It can't run the final SDK check, submit a game for review or publish it. You do that yourself in the [console](https://console.gamesorion.com).

## Help

- [Documentation](https://console.gamesorion.com/sdk/ai-agents)
- [Support](https://www.gamesorion.com/help)
