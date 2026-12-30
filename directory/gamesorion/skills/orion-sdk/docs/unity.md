---
title: Unity
group: Engines
description: Connect a Unity WebGL build with a small bridge.
keywords: webgl web build jslib csharp engine unityweb brotli gzip compression addressables
---

There is no Unity package yet. A Web build uses the SDK through a page template, a small plugin and one script. The code on this page was built with Unity 6 and tested in Orion's sandbox.

## Build settings

In **Project Settings > Player > Web > Publishing Settings**:

- Set the compression to **Gzip** or **Brotli** and switch **Decompression Fallback** on. The files then end in `.unityweb`. Without the fallback Unity makes `.gz` or `.br` files, which can't be uploaded.
- Or set the compression to **Disabled**. Both work.
- Switch **Data Caching** off. It uses browser storage, which Orion's sandbox blocks, and the game stops with a message about `caches`.
- Leave **native multithreading** off. Orion's sandbox has no threads.
- Keep the ZIP below 50 MB. See [Test and publish](publishing.md).

## 1. Make a page template

Create `Assets/WebGLTemplates/Orion/index.html`, put `orion-sdk.js` and `services.js` next to it, and choose **Orion** under **Resolution and Presentation**.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{{{ PRODUCT_NAME }}}</title>
    <style>
      html, body { height: 100%; margin: 0; background: #000; }
      canvas { display: block; width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <canvas id="unity-canvas" tabindex="-1"></canvas>
    <script src="Build/{{{ LOADER_FILENAME }}}"></script>
    <script type="module">
      import { createOrionSDK } from './orion-sdk.js';

      const sdk = createOrionSDK();
      const tell = async (method, value) =>
        (await unity).SendMessage('Orion', method, value);
      const reply = (id, answer) =>
        tell('OnReply', JSON.stringify({ id, ...answer }));

      window.orionCall = async (id, method, json) => {
        try {
          let target = sdk;
          const path = method.split('.');
          const name = path.pop();
          for (const part of path) target = target[part];
          const value = await target[name](...JSON.parse(json));
          reply(id, { ok: true, value: JSON.stringify(value ?? null) });
        } catch (error) {
          reply(id, { ok: false, code: error.code ?? 'UNAVAILABLE' });
        }
      };

      const unity = createUnityInstance(
        document.querySelector('#unity-canvas'),
        {
          dataUrl: 'Build/{{{ DATA_FILENAME }}}',
          frameworkUrl: 'Build/{{{ FRAMEWORK_FILENAME }}}',
          codeUrl: 'Build/{{{ CODE_FILENAME }}}',
          streamingAssetsUrl: 'StreamingAssets',
          companyName: {{{ JSON.stringify(COMPANY_NAME) }}},
          productName: {{{ JSON.stringify(PRODUCT_NAME) }}},
          productVersion: {{{ JSON.stringify(PRODUCT_VERSION) }}},
        }
      );
      sdk.onPause((paused) => tell('OnPause', paused ? '1' : '0'));
    </script>
  </body>
</html>
```

## 2. Add a plugin

`Assets/Plugins/WebGL/Orion.jslib`:

```js
mergeInto(LibraryManager.library, {
  OrionCall: function (id, method, json) {
    window.orionCall(id, UTF8ToString(method), UTF8ToString(json));
  },
});
```

## 3. Call it from C#

Add this script to an object named `Orion` in your first scene:

```csharp
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using UnityEngine;

public class Orion : MonoBehaviour {
  [System.Serializable]
  class Reply { public int id; public bool ok; public string value; public string code; }

  [DllImport("__Internal")]
  static extern void OrionCall(int id, string method, string json);

  static readonly Dictionary<int, TaskCompletionSource<string>> waiting = new();
  static int last;

  public static Task<string> Call(string method, string json = "[]") {
    var task = new TaskCompletionSource<string>();
    waiting[++last] = task;
    OrionCall(last, method, json);
    return task.Task;
  }

  public void OnReply(string json) {
    var reply = JsonUtility.FromJson<Reply>(json);
    if (!waiting.Remove(reply.id, out var task)) return;
    if (reply.ok) task.SetResult(reply.value);
    else task.SetException(new System.Exception(reply.code));
  }

  public void OnPause(string paused) {
    Time.timeScale = paused == "1" ? 0 : 1;
    AudioListener.pause = paused == "1";
  }

  async void Start() {
    DontDestroyOnLoad(gameObject);
    await Call("init");
    await Call("ready");
  }
}
```

`Call("leaderboards.setLeaderboardScore", "[\"score\",1200]")` then submits a score. The answer is JSON text.

> **Note:** `DllImport("__Internal")` works only in the WebGL player. Put it behind `#if UNITY_WEBGL && !UNITY_EDITOR` and return test data in the editor.

## Good to know

- `PlayerPrefs` and files in `Application.persistentDataPath` aren't kept on Orion. Use `Call("saves.load")` and `Call("saves.save", …)`.
- `Application.ExternalEval()` is blocked. Use a `.jslib` plugin like the one above.
- Addressables can be in your ZIP. The `.bundle`, `.bin`, `.json` and `.hash` files are accepted.

## Events

For [friends](friends.md) and [rooms](rooms.md), forward their events in the same way as the pause. If many messages arrive, collect them in JavaScript and let Unity read them once per frame, because each `SendMessage` costs time.
