# Games Orion plugins

The official [Games Orion](https://www.gamesorion.com) plugin for Claude Code and Codex. It lets your coding agent add the Orion SDK to a browser game, check the build on your computer and upload it as a draft.

## Claude Code

```text
/plugin marketplace add gamesorion/plugins
/plugin install gamesorion@gamesorion
```

## Codex

```sh
codex plugin marketplace add gamesorion/plugins
codex plugin add gamesorion@gamesorion
```

## Then ask

Open your game's folder in a new session:

```text
Add the Games Orion SDK to this game, with saves, and check it.
```

See [what the plugin does, sends and stores](plugins/gamesorion/README.md) and the [documentation](https://console.gamesorion.com/sdk/ai-agents).

The `directory` folder has the edition for Anthropic's plugin directory: the same skill without the programs.

This repository holds only the finished plugin. Its files are written by our build, so changes made here are replaced by the next version.
