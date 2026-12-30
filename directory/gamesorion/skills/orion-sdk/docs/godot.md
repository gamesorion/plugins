---
title: Godot
group: Engines
description: Use the SDK in a Godot 4 web export.
keywords: gdscript addon engine export pck threads sharedarraybuffer
---

The `sdk` folder has an addon for Godot 4. It works in web exports. In the editor and in native apps, calls answer with `UNAVAILABLE`.

## Set it up

1. Copy `godot/addons/orion_sdk` into the `addons` folder of your project.
2. In **Project Settings > Globals > Autoload**, add `orion_web.gd` with the name `Orion`.
3. Export for the web with the Compatibility renderer. Leave **Thread Support** and **Progressive Web App** off.
4. Copy `orion-sdk.js`, `services.js` and `godot/bridge.js` next to the exported HTML file, with `bridge.js` in a `godot` folder.
5. In the web export's **Head Include** setting, add:

```html
<script type="module" src="godot/bridge.js"></script>
```

This page was tested with Godot 4.8 and the example project from the ZIP.

## Good to know

- With threads, Godot stops with "Cross-Origin Isolation" and "SharedArrayBuffer" errors. Orion's sandbox has no threads.
- Files in `user://` aren't kept. Save through the SDK.
- `JavaScriptBridge.eval()` is blocked. `JavaScriptBridge.get_interface()` works.

## Start the game

```gdscript
func _ready() -> void:
	var connected = await Orion.initialize()
	if connected.get("ok"):
		await Orion.loading_ready()

func start_round() -> void:
	await Orion.gameplay_start()

func end_round() -> void:
	await Orion.gameplay_stop()
```

## Call any method

`Orion.request(method, arguments)` calls an SDK method by its name, without `sdk.`. It returns a dictionary with `ok` and `value`, or with `ok` and `error`.

```gdscript
var result = await Orion.request("leaderboards.setLeaderboardScore", ["score", 1200])
if not result.get("ok"):
	print(result.get("error", {}).get("code"))

var save = await Orion.request("saves.load")
await Orion.request("saves.save", [{"level": 2}, save.get("value", {}).get("revision", 0)])
```

- Save with `saves.load` and `saves.save`. The `data` methods are not in the addon.
- For the player's own methods, use `player.getStats`, `player.setStats` and `player.incrementStats`.
- For `serverTime` and other direct methods, pass the name alone.

## Pause

The addon pauses the scene tree and mutes the main audio bus when Orion pauses the game, and restores both. Connect to `pause_changed` if you need to know. Don't change the pause state yourself while Orion's pause is on.

## Signals

| Signal | Arguments | The same as |
| --- | --- | --- |
| `pause_changed` | `paused` | [`onPause`](lifecycle.md) |
| `social_changed` | `name`, `data` | [`social.on`](inbox.md) |
| `room_changed` | `name`, `data` | [`room.on`](rooms.md) |

```gdscript
Orion.room_changed.connect(func(name, data):
	if name == "message":
		apply_move(data["from"], data["data"])
)
```
