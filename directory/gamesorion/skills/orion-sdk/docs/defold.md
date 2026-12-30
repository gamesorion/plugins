---
title: Defold
group: Engines
description: Export a Defold game for the web and call the SDK from Lua.
keywords: defold lua html5 bob html5.run engine export
---

A Defold web build works on Orion. Lua talks to a page through `html5.run()`, which uses `eval()` and is blocked. One small change to the exported file sends these calls to the SDK. This page was tested with Defold 1.14.2.

## 1. Add the Lua module

Save this as `main/orion.lua`:

```lua
local M = { on_event = nil }
local waiting, last = {}, 0

function M.call(method, args, callback)
	last = last + 1
	waiting[last] = callback
	html5.run(json.encode({ id = last, method = method, args = args }))
end

function M.update()
	for _, message in ipairs(json.decode(html5.run("read"))) do
		if message.event then
			if M.on_event then M.on_event(message) end
		else
			local callback = waiting[message.id]
			waiting[message.id] = nil
			if callback then callback(message) end
		end
	end
end

return M
```

## 2. Use it in your game

```lua
local orion = require "main.orion"

function init(self)
	orion.call("init", nil, function(reply)
		if not reply.ok then return end
		orion.call("ready")
		orion.call("gameplay.start")
		orion.call("saves.load", nil, function(save)
			if not save.ok then return end
			orion.call("saves.save", { { level = 2 }, save.value.revision })
		end)
	end)
end

function update(self, dt)
	orion.update()
end
```

- The method names are the SDK's, without `sdk.`. The arguments are a list.
- Every answer has `ok`, and then `value` or a [`code`](errors.md).
- Set `orion.on_event` to hear `{ event = "pause", paused = true }`. Stop your game and mute the sound there.
- `html5.run()` exists only in web builds. Check `if html5 then` before you use the module elsewhere.

## 3. Export and connect

Bundle the project for HTML5 with the `wasm-web` architecture. The build with threads doesn't work on Orion. Then change the exported folder:

1. Put `orion-sdk.js` and `services.js` next to `index.html`.
2. Add this file as `orion-bridge.js`:

```js
import { createOrionSDK } from './orion-sdk.js';

const sdk = createOrionSDK();
const messages = [];
const add = (message) => messages.push(message);

sdk.onPause((paused) => add({ event: 'pause', paused }));

// html5.run() ends here instead of in eval().
window.orun = (text) => {
  if (text === 'read') return JSON.stringify(messages.splice(0));
  const { id, method, args = [] } = JSON.parse(text);
  const path = method.split('.');
  const name = path.pop();
  const target = path.reduce((object, part) => object[part], sdk);
  Promise.resolve()
    .then(() => target[name](...args))
    .then(
      (value) => add({ id, ok: true, value }),
      (error) => add({ id, ok: false, code: error.code ?? 'UNAVAILABLE' })
    );
  return '';
};
```

3. In `index.html`, load it before the game. Keep the name of your own project:

```js
import('./orion-bridge.js').then(() => EngineLoader.load('canvas', 'MyGame'));
```

4. In the file that ends in `_wasm.js`, replace `eval(UTF8ToString($0))` with `orun(UTF8ToString($0))`. It is there once.
5. Delete `.gitattributes`. Uploads don't accept it.
6. Make a ZIP with `index.html` at its root.

> **Important:** Defold checks the exact size of this file. The new name has four letters like `eval`, so the size stays the same. Repeat steps 3 to 5 after every export.

Files that you write with `sys.save()` aren't kept on Orion. Use `saves.load` and `saves.save`.
