#!/usr/bin/env node
// Made by packages/orion-sdk/agent/build.mjs. https://console.gamesorion.com/sdk/ai-agents

// packages/orion-sdk/agent/src/check.js
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile as readFile2, writeFile as writeFile2 } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir as tmpdir2 } from "node:os";
import { join as join3, parse, resolve } from "node:path";
import { parseArgs } from "node:util";
import { inflateRawSync } from "node:zlib";

// orion:releases
var releases_default = { latest: "0.9.2", sdk: { c2fed72aacaa0f6f9fc0d132f8a814bf92a9c0d29761e06104ba7338f8233f94: "0.2.0", "16a4c66ceffa83f4b1f39472f1418705c913a5d14b8090683f6b1348979b5986": "0.3.0", "2fa4a3441fc8cfd392bbd6ba57731d553ae73383f75e976b4d5e93ea349c8bdc": "0.9.2", "5740e0be927514f1c1a5338d43459457084df55840724df3b023cd812794ff4e": "0.4.0", "849dde5a01f703cb999a0fe5213c0f644f398859516f98d639d5d5f52df1c1f3": "0.6.0", "7d500c73e41329aa28c78aedc83930b759d56e1640e6616d6c670e687f3c0218": "0.7.0", b470a8bc48c60ff8a80756e4e9b2415c3767e2663bd112fcd469b68013bffc05: "0.8.0", a3e5a64a4600b0252e1fb826261e7d9545b5a467f4c7b9d58428b623e565b3ca: "0.9.2" } };

// packages/orion-data/src/host-origins.ts
var unsafeHost = /[\s*\\\u0000-\u001f\u007f]/;
var DNS_HOST = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i;
var HTTPS_ORIGIN = /^https:\/\/[^/?#]+\/?$/i;
function normalizeHosts(value) {
  return [
    ...new Set(
      value.map((host) => {
        if (unsafeHost.test(host) || !HTTPS_ORIGIN.test(host)) {
          throw new Error(
            "Use exact HTTPS origins without wildcards or whitespace."
          );
        }
        const url = new URL(host);
        if (url.protocol !== "https:" || !DNS_HOST.test(url.hostname) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
          throw new Error(
            "Hosts must be exact HTTPS origins without credentials, paths, queries, or fragments."
          );
        }
        return url.origin;
      })
    )
  ].sort();
}

// packages/orion-data/src/delivery.ts
var INPUT_PATTERN_3 = /[%\\\u0000-\u001f\u007f?#:]/;
var encoder = new TextEncoder();
function gameContentPolicy(origin, hosts, hostOrigins) {
  const external = hosts.length ? ` ${hosts.join(" ")}` : "";
  return `default-src 'none'; script-src ${origin} blob: 'unsafe-inline' 'wasm-unsafe-eval'; worker-src blob:; style-src ${origin} 'unsafe-inline'; img-src ${origin} data: blob:${external}; media-src ${origin} blob:${external}; font-src ${origin} data:${external}; connect-src ${origin} blob: data:${external}; base-uri 'none'; form-action 'none'; frame-ancestors ${hostOrigins.join(" ")}; sandbox allow-scripts`;
}
function safeAssetPath(raw) {
  if (!raw || raw.length > 512 || INPUT_PATTERN_3.test(raw)) {
    throw new Error("Invalid asset path.");
  }
  if (raw.startsWith("/") || raw.split("/").some((part) => !part || part === "." || part === "..")) {
    throw new Error("Invalid asset path.");
  }
  return raw;
}

// packages/orion-data/src/errors.ts
var OrionError = class extends Error {
  constructor(status, message, code = "invalid_request", retryAfter) {
    super(message);
    this.retryAfter = retryAfter;
    this.status = status;
    this.code = code;
  }
  status;
  code;
};
function requireValue(condition, message, status = 400) {
  if (!condition) {
    throw new OrionError(status, message);
  }
}

// packages/orion-data/src/zip-limits.ts
var MAX_ZIP_BYTES = 5e7;
var MAX_EXTRACTED_BYTES = 250 * 1024 * 1024;
var MAX_FILE_BYTES = 100 * 1024 * 1024;
var MAX_BUILD_FILES = 1e3;

// packages/orion-data/src/zip.ts
var BINARY = "application/octet-stream";
var TEXT = "text/plain; charset=utf-8";
var types = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  mjs: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  json: "application/json",
  wasm: "application/wasm",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
  avif: "image/avif",
  ico: "image/x-icon",
  mp3: "audio/mpeg",
  ogg: "audio/ogg",
  wav: "audio/wav",
  m4a: "audio/mp4",
  mp4: "video/mp4",
  webm: "video/webm",
  woff: "font/woff",
  woff2: "font/woff2",
  ttf: "font/ttf",
  txt: "text/plain; charset=utf-8",
  data: "application/octet-stream",
  bin: "application/octet-stream",
  atlas: "text/plain",
  hash: TEXT,
  // Engine packages: Godot, Unity, Defold, Cocos Creator, Heaps and GameMaker.
  pck: BINARY,
  unityweb: BINARY,
  bundle: BINARY,
  arcd: BINARY,
  arci: BINARY,
  dmanifest: BINARY,
  projectc: BINARY,
  cconb: BINARY,
  pak: BINARY,
  unx: BINARY,
  // 3D models and textures.
  glb: "model/gltf-binary",
  gltf: "model/gltf+json",
  obj: TEXT,
  mtl: TEXT,
  fbx: BINARY,
  hdr: BINARY,
  env: BINARY,
  ktx: BINARY,
  ktx2: "image/ktx2",
  basis: BINARY,
  dds: BINARY,
  astc: BINARY,
  pvr: BINARY,
  pkm: BINARY,
  skel: BINARY,
  // Sound and fonts.
  opus: "audio/ogg",
  oga: "audio/ogg",
  aac: "audio/aac",
  flac: "audio/flac",
  otf: "font/otf",
  fnt: TEXT,
  // Levels, tables and shaders.
  xml: "application/xml",
  tmx: "application/xml",
  tsx: "application/xml",
  plist: "application/xml",
  ldtk: "application/json",
  webmanifest: "application/manifest+json",
  map: "application/json",
  csv: "text/csv; charset=utf-8",
  toml: TEXT,
  yaml: TEXT,
  yml: TEXT,
  ron: TEXT,
  lua: TEXT,
  glsl: TEXT,
  vert: TEXT,
  frag: TEXT,
  wgsl: TEXT
};
function contentType(path) {
  const type = types[(path.split(".").pop() ?? "").toLowerCase()];
  requireValue(type, "Archive contains an unsupported file type.");
  return type;
}
async function inspectZip(size, read) {
  requireValue(
    size >= 22 && size <= MAX_ZIP_BYTES,
    "ZIP must be at most 50 MB (50,000,000 bytes)."
  );
  const tailStart = Math.max(0, size - 65557);
  const tail = await read(tailStart, size - 1);
  let eocd = -1;
  for (let i = tail.length - 22; i >= 0; i--) {
    if (tail.readUInt32LE(i) === 101010256 && i + 22 + tail.readUInt16LE(i + 20) === tail.length) {
      eocd = i;
      break;
    }
  }
  requireValue(eocd >= 0, "ZIP directory is missing.");
  const count = tail.readUInt16LE(eocd + 10), directorySize = tail.readUInt32LE(eocd + 12), offset = tail.readUInt32LE(eocd + 16);
  requireValue(
    tail.readUInt16LE(eocd + 4) === 0 && tail.readUInt16LE(eocd + 6) === 0 && tail.readUInt16LE(eocd + 8) === count,
    "Split ZIPs are not supported."
  );
  requireValue(
    count > 0 && count <= MAX_BUILD_FILES * 2 && offset + directorySize === tailStart + eocd && directorySize <= 2e6,
    "ZIP directory exceeds supported limits."
  );
  const directory = await read(offset, offset + directorySize - 1);
  const entries = [];
  const paths = /* @__PURE__ */ new Set();
  let at = 0, total = 0;
  for (let index = 0; index < count; index++) {
    requireValue(
      at + 46 <= directory.length && directory.readUInt32LE(at) === 33639248,
      "Invalid ZIP directory."
    );
    const flags = directory.readUInt16LE(at + 8), method = directory.readUInt16LE(at + 10);
    const compressed = directory.readUInt32LE(at + 20), expanded = directory.readUInt32LE(at + 24);
    const nameSize = directory.readUInt16LE(at + 28), extraSize = directory.readUInt16LE(at + 30), commentSize = directory.readUInt16LE(at + 32);
    const end = at + 46 + nameSize + extraSize + commentSize;
    requireValue(end <= directory.length, "Truncated ZIP directory.");
    const nameBytes = directory.subarray(at + 46, at + 46 + nameSize);
    const name = new TextDecoder("utf-8", { fatal: true }).decode(nameBytes);
    const unixType = directory.readUInt32LE(at + 38) >>> 16 & 61440;
    requireValue(
      (flags & ~2062) === 0 && (flags & 1) === 0 && [0, 8].includes(method),
      "Encrypted or unsupported ZIP entry."
    );
    requireValue(
      directory.readUInt16LE(at + 34) === 0 && [0, 32768, 16384].includes(unixType),
      "Links and special files are not supported."
    );
    const path = safeAssetPath(name.endsWith("/") ? name.slice(0, -1) : name);
    const normalized = path.normalize("NFC").toLowerCase();
    requireValue(!paths.has(normalized), "Duplicate ZIP path.");
    paths.add(normalized);
    const localOffset = directory.readUInt32LE(at + 42);
    requireValue(
      localOffset + 30 + compressed <= offset && expanded <= MAX_FILE_BYTES && compressed <= MAX_ZIP_BYTES,
      "ZIP entry exceeds supported limits."
    );
    total += expanded;
    requireValue(
      total <= MAX_EXTRACTED_BYTES,
      "Extracted game exceeds 250 MiB."
    );
    if (!name.endsWith("/")) {
      requireValue(entries.length < MAX_BUILD_FILES, "ZIP has too many files.");
      contentType(path);
      requireValue(compressed > 0 || expanded === 0, "Invalid ZIP entry size.");
      entries.push({
        path,
        offset: localOffset,
        compressed,
        size: expanded,
        crc: directory.readUInt32LE(at + 16),
        method,
        flags
      });
    }
    at = end;
  }
  requireValue(at === directory.length, "Invalid ZIP directory size.");
  const ordered = [...entries].sort((a, b) => a.offset - b.offset);
  for (let i = 1; i < ordered.length; i++) {
    requireValue(
      ordered[i - 1].offset + 30 + ordered[i - 1].compressed <= ordered[i].offset,
      "Overlapping ZIP entries."
    );
  }
  let root = "";
  if (!entries.some((entry) => entry.path === "index.html")) {
    const first = entries[0]?.path.split("/")[0];
    requireValue(
      first && entries.every((entry) => entry.path.startsWith(`${first}/`)) && entries.some((entry) => entry.path === `${first}/index.html`),
      "Game must contain index.html at its root or inside one enclosing folder."
    );
    root = `${first}/`;
  }
  return entries.map((entry) => ({
    ...entry,
    path: entry.path.slice(root.length)
  }));
}
async function entryDataOffset(entry, read) {
  const header = await read(entry.offset, entry.offset + 29);
  requireValue(
    header.readUInt32LE(0) === 67324752 && header.readUInt16LE(6) === entry.flags && header.readUInt16LE(8) === entry.method,
    "ZIP local header mismatch."
  );
  return entry.offset + 30 + header.readUInt16LE(26) + header.readUInt16LE(28);
}

// packages/orion-sdk/agent/src/archive.js
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative, sep } from "node:path";
var JUNK = /^(?:\.|__MACOSX$|Thumbs\.db$|desktop\.ini$)/;
async function collect(folder) {
  const files = [];
  const skipped = [];
  const problems = [];
  async function walk(directory) {
    const items = await readdir(directory, { withFileTypes: true });
    for (const item of items.sort((a, b) => a.name < b.name ? -1 : 1)) {
      const path = join(directory, item.name);
      const name = relative(folder, path).split(sep).join("/");
      if (JUNK.test(item.name)) {
        skipped.push(name);
      } else if (item.name === "node_modules") {
        problems.push(
          `${name}: this looks like a source folder. Check the folder your build creates.`
        );
      } else if (item.isDirectory()) {
        await walk(path);
      } else if (item.isFile()) {
        try {
          contentType(name);
          files.push([name, await readFile(path)]);
        } catch {
          problems.push(`${name}: this file type is not accepted.`);
        }
      } else {
        problems.push(`${name}: links and special files are not accepted.`);
      }
    }
  }
  await walk(folder);
  return { files, skipped, problems };
}
var isFolder = async (path) => (await stat(path)).isDirectory();

// packages/orion-sdk/agent/src/browser.js
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join as join2 } from "node:path";
var places = {
  darwin: ["Google Chrome", "Chromium", "Microsoft Edge", "Brave Browser"].map(
    (name) => `/Applications/${name}.app/Contents/MacOS/${name}`
  ),
  win32: [
    process.env.PROGRAMFILES,
    process.env["PROGRAMFILES(X86)"],
    process.env.LOCALAPPDATA
  ].filter(Boolean).flatMap((root) => [
    join2(root, "Google/Chrome/Application/chrome.exe"),
    join2(root, "Microsoft/Edge/Application/msedge.exe")
  ]),
  linux: [
    "google-chrome",
    "google-chrome-stable",
    "chromium",
    "chromium-browser",
    "microsoft-edge"
  ].flatMap((name) => [
    `/usr/bin/${name}`,
    `/opt/google/chrome/${name}`,
    `/snap/bin/${name}`
  ])
};
var findBrowser = () => process.env.CHROME_PATH ?? (places[process.platform] ?? places.linux).find((path) => existsSync(path));
var KEYS = {
  Space: [" ", 32],
  Enter: ["Enter", 13],
  Escape: ["Escape", 27],
  ArrowLeft: ["ArrowLeft", 37],
  ArrowUp: ["ArrowUp", 38],
  ArrowRight: ["ArrowRight", 39],
  ArrowDown: ["ArrowDown", 40]
};
var POINT = /^(\d+(?:\.\d+)?)(%?),(\d+(?:\.\d+)?)(%?)$/;
function parseSteps(text) {
  return text.split(";").map((step) => step.trim()).filter(Boolean).map((step) => {
    const [action, value = ""] = step.split(/\s+/, 2);
    const point = POINT.exec(value);
    if (action === "click" && point) {
      return {
        action,
        x: [Number(point[1]), point[2]],
        y: [Number(point[3]), point[4]]
      };
    }
    if (action === "key" && (KEYS[value] || /^[a-z0-9]$/i.test(value))) {
      return { action, value };
    }
    if (action === "wait" && Number(value) > 0 && Number(value) <= 60) {
      return { action, seconds: Number(value) };
    }
    if (["pause", "resume", "reload", "picture"].includes(step)) {
      return { action };
    }
    throw new Error(
      `Cannot read the step "${step}". Use "click 50%,60%", "key Space" "wait 2", "pause", "resume", "reload" or "picture".`
    );
  });
}
var sleep = (seconds) => new Promise((resolve2) => {
  setTimeout(resolve2, seconds * 1e3);
});
async function openBrowser(path, { width, height, onProblem }) {
  const profile = await mkdtemp(join2(tmpdir(), "orion-check-"));
  const child = spawn(
    path,
    [
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      `--window-size=${width},${height}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--mute-audio",
      "--enable-unsafe-swiftshader",
      "about:blank"
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );
  const exited = new Promise((resolve2) => {
    child.once("exit", resolve2);
    child.once("error", resolve2);
  });
  async function close() {
    child.kill();
    await Promise.race([exited, sleep(5)]);
    await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(
      () => {
      }
    );
  }
  try {
    const address = await new Promise((resolve2, reject) => {
      let text = "";
      child.stderr.on("data", (chunk) => {
        text += chunk;
        const found = /DevTools listening on (ws:\S+)/.exec(text);
        if (found) {
          resolve2(found[1]);
        }
      });
      const fail = () => reject(new Error(`Could not start ${path}.`));
      exited.then(fail);
      setTimeout(fail, 2e4).unref();
    });
    const socket = new WebSocket(address);
    await new Promise((resolve2, reject) => {
      socket.onopen = resolve2;
      socket.onerror = () => reject(new Error("Could not talk to the browser."));
    });
    const waiting = /* @__PURE__ */ new Map();
    let last = 0;
    const send = (method, params, sessionId2) => new Promise((done, fail) => {
      const id = ++last;
      waiting.set(id, { done, fail });
      socket.send(JSON.stringify({ id, method, params, sessionId: sessionId2 }));
    });
    const attach = {
      autoAttach: true,
      waitForDebuggerOnStart: true,
      flatten: true
    };
    async function watch(sessionId2) {
      await Promise.all(
        [
          ["Runtime.enable"],
          ["Log.enable"],
          ["Target.setAutoAttach", attach],
          ["Runtime.runIfWaitingForDebugger"]
        ].map(
          ([method, params]) => send(method, params, sessionId2).catch(() => {
          })
        )
      );
    }
    socket.onmessage = ({ data }) => {
      const { id, result, error, method, params } = JSON.parse(data);
      if (id) {
        const { done, fail } = waiting.get(id);
        waiting.delete(id);
        error ? fail(new Error(error.message)) : done(result);
      } else if (method === "Target.attachedToTarget") {
        watch(params.sessionId);
      } else if (method === "Runtime.exceptionThrown") {
        const { exception, text } = params.exceptionDetails;
        onProblem(exception?.description ?? text);
      } else if (method === "Runtime.consoleAPICalled" && params.type === "error") {
        onProblem(
          params.args.map((arg) => arg.value ?? arg.description ?? "").join(" ")
        );
      } else if (method === "Log.entryAdded" && params.entry.level === "error") {
        onProblem(
          [params.entry.text, params.entry.url].filter(Boolean).join(" ")
        );
      }
    };
    const { targetId } = await send("Target.createTarget", {
      url: "about:blank"
    });
    const { sessionId } = await send("Target.attachToTarget", {
      targetId,
      flatten: true
    });
    await watch(sessionId);
    const page = (method, params) => send(method, params, sessionId);
    await page("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false
    });
    const at = ([value, unit], size) => unit ? value / 100 * size : value;
    return {
      close,
      open: (url) => page("Page.navigate", { url }),
      /** Calls the page around the game, not the game. */
      async call(name) {
        const { result } = await page("Runtime.evaluate", {
          expression: `orionCheck.${name}()`,
          awaitPromise: true,
          returnByValue: true
        });
        return result.value;
      },
      async screenshot(file) {
        const { data } = await page("Page.captureScreenshot", {
          format: "png"
        });
        await writeFile(file, Buffer.from(data, "base64"));
      },
      async play({ action, x, y, value, seconds }) {
        if (action === "wait") {
          await sleep(seconds);
        } else if (action === "click") {
          const point = { x: at(x, width), y: at(y, height) };
          await page("Input.dispatchMouseEvent", {
            type: "mouseMoved",
            ...point
          });
          for (const type of ["mousePressed", "mouseReleased"]) {
            await page("Input.dispatchMouseEvent", {
              type,
              ...point,
              button: "left",
              clickCount: 1
            });
            await sleep(0.08);
          }
        } else {
          const [key, code] = KEYS[value] ?? [
            value,
            value.toUpperCase().charCodeAt(0)
          ];
          const name = KEYS[value] ? value : `${/\d/.test(value) ? "Digit" : "Key"}${value.toUpperCase()}`;
          const event = { key, code: name, windowsVirtualKeyCode: code };
          const text = key.length === 1 ? { text: key } : {};
          await page("Input.dispatchKeyEvent", {
            type: "keyDown",
            ...event,
            ...text
          });
          await sleep(0.08);
          await page("Input.dispatchKeyEvent", { type: "keyUp", ...event });
        }
        await sleep(0.3);
      }
    };
  } catch (error) {
    await close();
    throw error;
  }
}

// page:page
var page_default = '(() => {\n  // apps/developer-console/src/lib/sdk-check.ts\n  var nothingObserved = {\n    connected: false,\n    ready: false,\n    saveLoaded: false,\n    gameplay: false\n  };\n  function requiredItems(needsSave) {\n    return needsSave ? ["connected", "ready", "saveLoaded", "gameplay"] : ["connected", "ready", "gameplay"];\n  }\n  var SILENCE_SECONDS = 60;\n  function checkOutcome(observed, silentSeconds, webgl2, needsSave) {\n    if (requiredItems(needsSave).every((item) => observed[item])) {\n      return observed.saveLoaded ? "passed" : "passed_without_saves";\n    }\n    if (observed.connected && observed.ready) {\n      return null;\n    }\n    if (silentSeconds < SILENCE_SECONDS) {\n      return null;\n    }\n    if (!webgl2) {\n      return "inconclusive";\n    }\n    return observed.connected ? "not_ready" : "not_connected";\n  }\n  function newPlayer(appId) {\n    let save = { revision: 0, data: null };\n    const context = {\n      protocol: 1,\n      platform: "orion",\n      appId,\n      locale: "en",\n      mode: "preview",\n      serverTime: Date.now(),\n      deviceType: "desktop",\n      capabilities: {\n        cloudSaves: false,\n        localSaves: true,\n        deviceRecovery: false,\n        ads: false,\n        payments: false,\n        leaderboards: false,\n        stats: false,\n        remoteConfig: true,\n        serverTime: true\n      }\n    };\n    const request = (method, params) => {\n      switch (method) {\n        case "time.get":\n          return Promise.resolve({ serverTime: Date.now() });\n        case "player.get":\n          return Promise.resolve({\n            id: null,\n            name: "Guest",\n            isAuthorized: false\n          });\n        case "flags.get":\n          return Promise.resolve({});\n        case "save.load":\n          return Promise.resolve(save);\n        case "save.write":\n          save = {\n            revision: save.revision + 1,\n            data: params?.data ?? null\n          };\n          return Promise.resolve(save);\n        default:\n          return Promise.reject(\n            Object.assign(new Error("Unavailable during the SDK check."), {\n              code: "UNAVAILABLE"\n            })\n          );\n      }\n    };\n    return { context, request };\n  }\n\n  // packages/orion-sdk/src/host.js\n  var PLACEMENT = /^[a-zA-Z0-9_-]{1,64}$/;\n  var REQUEST_ID = /^[0-9]{1,10}$/;\n  var ROOM_BYTES = 4096;\n  var ROOM_PER_SECOND = 20;\n  function protocolError(code, message) {\n    return Object.assign(new Error(message), { code });\n  }\n  function attachOrionHost({\n    frame: frame2,\n    context,\n    request,\n    onReady,\n    onAuth,\n    onGameplay = () => {\n    },\n    onInvite,\n    onRoom,\n    onConnect = () => {\n    },\n    adProvider\n  }) {\n    let port, destroyed = false, connected = false, inFlight = 0;\n    const pauseReasons = /* @__PURE__ */ new Set();\n    let windowStart = Date.now(), count = 0;\n    let roomTokens = ROOM_PER_SECOND, roomAt = Date.now();\n    const replies = /* @__PURE__ */ new Map();\n    const ads = /* @__PURE__ */ new Map();\n    let activeAd, cancelActiveAd;\n    function setPaused(value) {\n      setPauseReason("platform", value);\n    }\n    function setPauseReason(reason, value) {\n      if (value) {\n        pauseReasons.add(reason);\n      } else {\n        pauseReasons.delete(reason);\n      }\n      if (destroyed) {\n        return;\n      }\n      port?.postMessage({\n        v: 1,\n        event: "pause",\n        paused: pauseReasons.size > 0 || document.hidden\n      });\n    }\n    function relay(data) {\n      const now = Date.now();\n      roomTokens = Math.min(\n        ROOM_PER_SECOND,\n        roomTokens + (now - roomAt) / 1e3 * ROOM_PER_SECOND\n      );\n      roomAt = now;\n      if (!onRoom || roomTokens < 1) {\n        return;\n      }\n      roomTokens--;\n      const text = JSON.stringify(data);\n      if (text && new TextEncoder().encode(text).length <= ROOM_BYTES) {\n        onRoom(data);\n      }\n    }\n    async function receive({ data }) {\n      if (!destroyed && data?.v === 1 && data.event === "room") {\n        relay(data.data);\n        return;\n      }\n      if (destroyed || !data || data.v !== 1 || typeof data.id !== "string" || !REQUEST_ID.test(data.id)) {\n        return;\n      }\n      const id = data.id;\n      if (replies.has(id)) {\n        port?.postMessage(replies.get(id));\n        return;\n      }\n      let result, error;\n      try {\n        if (Date.now() - windowStart > 1e4) {\n          windowStart = Date.now();\n          count = 0;\n        }\n        if (++count > 40 || inFlight >= 4) {\n          throw protocolError("RATE_LIMITED", "Slow down.");\n        }\n        const maxBytes = data.method === "recovery.write" ? 2097152 + 4096 : data.method === "save.write" ? 1048576 + 4096 : 67e3;\n        if (new TextEncoder().encode(JSON.stringify(data)).length > maxBytes) {\n          throw protocolError("TOO_LARGE", "Request is too large.");\n        }\n        if (![\n          "ready",\n          "gameplay.start",\n          "gameplay.stop",\n          "player.get",\n          "players.me",\n          "players.save",\n          "players.get",\n          "recovery.load",\n          "recovery.write",\n          "save.load",\n          "save.write",\n          "friends.list",\n          "friends.state",\n          "friends.openInvite",\n          "gifts.send",\n          "gifts.claim",\n          "help.request",\n          "help.answer",\n          "help.collect",\n          "challenges.create",\n          "challenges.submit",\n          "battles.invite",\n          "battles.accept",\n          "battles.decline",\n          "battles.cancel",\n          "social.inbox",\n          "social.launch",\n          "room.join",\n          "room.leave",\n          "time.get",\n          "auth.request",\n          "flags.get",\n          "stats.get",\n          "stats.set",\n          "stats.increment",\n          "leaderboards.description",\n          "leaderboards.set",\n          "leaderboards.entries",\n          "leaderboards.player",\n          "purchases.getCatalog",\n          "purchases.purchase",\n          "purchases.getOrder",\n          "purchases.getInventory",\n          "purchases.consume",\n          "purchases.restore",\n          "ads.start",\n          "ads.status"\n        ].includes(data.method)) {\n          throw protocolError("UNSUPPORTED", "Unsupported SDK method.");\n        }\n        inFlight++;\n        try {\n          if (data.method === "ads.start") {\n            if (!adProvider) {\n              throw protocolError("UNAVAILABLE", "Ads are unavailable.");\n            }\n            if (activeAd) {\n              throw protocolError("BUSY", "An ad is active.");\n            }\n            const params = data.params;\n            if (!(params && ["rewarded", "interstitial"].includes(params.type) && PLACEMENT.test(params.placement)) || params.breakType && !["start", "pause", "next", "browse"].includes(params.breakType)) {\n              throw protocolError("INVALID_DATA", "Invalid placement.");\n            }\n            const operationId = crypto.randomUUID();\n            activeAd = operationId;\n            ads.set(operationId, { status: "pending" });\n            let watchdog;\n            const expired = new Promise((resolve) => {\n              cancelActiveAd = () => {\n                clearTimeout(watchdog);\n                resolve({\n                  shown: false,\n                  rewardEarned: false,\n                  status: "canceled"\n                });\n              };\n              watchdog = setTimeout(() => {\n                adProvider.destroy?.();\n                resolve({ shown: false, rewardEarned: false, status: "timeout" });\n              }, 12e4);\n            });\n            let announced = false;\n            const showing = Promise.resolve().then(\n              () => adProvider.show(params.type, params, (value) => {\n                setPauseReason("ad", value);\n                if (value && !announced) {\n                  announced = true;\n                  port?.postMessage({ v: 1, event: "ad-started" });\n                }\n              })\n            );\n            Promise.race([showing, expired]).then(\n              (value) => {\n                if (!destroyed) {\n                  ads.set(operationId, value);\n                }\n              },\n              () => {\n                if (!destroyed) {\n                  ads.set(operationId, {\n                    shown: false,\n                    rewardEarned: false,\n                    status: "failed"\n                  });\n                }\n              }\n            ).finally(() => {\n              clearTimeout(watchdog);\n              cancelActiveAd = void 0;\n              activeAd = void 0;\n              setPauseReason("ad", false);\n            });\n            if (ads.size > 20) {\n              ads.delete(ads.keys().next().value);\n            }\n            result = { operationId };\n          } else if (data.method === "ads.status") {\n            result = ads.get(data.params?.operationId);\n            if (!result) {\n              throw protocolError("NOT_FOUND", "Unknown ad operation.");\n            }\n          } else if (data.method === "friends.openInvite") {\n            if (!(onInvite && context.capabilities.social)) {\n              throw protocolError("UNAVAILABLE", "Invitations are unavailable.");\n            }\n            onInvite();\n            result = { opened: true };\n          } else if (data.method.startsWith("room.") && !(onRoom && context.capabilities.rooms)) {\n            throw protocolError("UNAVAILABLE", "Rooms are unavailable.");\n          } else if (data.method === "auth.request") {\n            if (!onAuth) {\n              throw protocolError("UNSUPPORTED", "Sign-in is unavailable.");\n            }\n            result = await onAuth();\n          } else if (data.method === "ready") {\n            onReady();\n            result = { ok: true };\n          } else if (data.method.startsWith("gameplay.")) {\n            onGameplay(data.method === "gameplay.start");\n            result = { ok: true };\n          } else {\n            if (data.method.startsWith("save.") && !context.capabilities.cloudSaves && !context.capabilities.localSaves) {\n              throw protocolError("UNAVAILABLE", "Cloud saves are unavailable.");\n            }\n            result = await request(data.method, data.params);\n          }\n        } finally {\n          inFlight--;\n        }\n      } catch (cause) {\n        error = {\n          code: typeof cause?.code === "string" ? cause.code : "UNAVAILABLE",\n          message: typeof cause?.message === "string" ? cause.message : "Platform request failed."\n        };\n      }\n      if (destroyed) {\n        return;\n      }\n      const reply = { v: 1, id, ...error ? { error } : { result } };\n      replies.set(id, reply);\n      if (replies.size > 50) {\n        replies.delete(replies.keys().next().value);\n      }\n      port?.postMessage(reply);\n    }\n    function hello(event) {\n      if (destroyed || connected || event.source !== frame2.contentWindow || event.origin !== "null" || event.data?.type !== "orion:hello" || event.data?.v !== 1 || typeof event.data?.nonce !== "string" || event.data.nonce.length > 64) {\n        return;\n      }\n      const channel = new MessageChannel();\n      port = channel.port1;\n      port.onmessage = receive;\n      port.start();\n      connected = true;\n      event.source.postMessage(\n        {\n          type: "orion:connected",\n          v: 1,\n          nonce: event.data.nonce,\n          context: {\n            ...context,\n            capabilities: {\n              ...context.capabilities,\n              ads: Boolean(adProvider) || Boolean(context.capabilities.ads),\n              auth: Boolean(onAuth),\n              rooms: Boolean(onRoom && context.capabilities.rooms)\n            },\n            paused: pauseReasons.size > 0 || document.hidden\n          }\n        },\n        "*",\n        [channel.port2]\n      );\n      onConnect();\n    }\n    const visibility = () => port?.postMessage({\n      v: 1,\n      event: "pause",\n      paused: pauseReasons.size > 0 || document.hidden\n    });\n    window.addEventListener("message", hello);\n    document.addEventListener("visibilitychange", visibility);\n    return {\n      setPaused,\n      setPauseReason,\n      /** Tells the game that something about friends changed. Older games ignore it. */\n      emitSocial(name, data = {}) {\n        if (!destroyed) {\n          port?.postMessage({ v: 1, event: "social", name, data });\n        }\n      },\n      /** Passes the room\'s state, a message or its end to the game. */\n      emitRoom(name, data) {\n        if (!destroyed) {\n          port?.postMessage({ v: 1, event: "room", name, data });\n        }\n      },\n      get connected() {\n        return connected;\n      },\n      destroy() {\n        destroyed = true;\n        cancelActiveAd?.();\n        adProvider?.destroy?.();\n        ads.clear();\n        port?.close();\n        replies.clear();\n        window.removeEventListener("message", hello);\n        document.removeEventListener("visibilitychange", visibility);\n      }\n    };\n  }\n\n  // packages/orion-sdk/agent/src/page.js\n  var { game, saves, wait } = JSON.parse(\n    document.getElementById("settings").textContent\n  );\n  var frame = document.querySelector("iframe");\n  var shield = document.getElementById("shield");\n  var list = document.querySelector("ul");\n  var seen = { ...nothingObserved };\n  var player = newPlayer(1e6);\n  var silent = 0;\n  var sent = Promise.resolve();\n  function webgl() {\n    try {\n      return Boolean(document.createElement("canvas").getContext("webgl2"));\n    } catch {\n      return false;\n    }\n  }\n  function report(event) {\n    sent = sent.then(\n      () => fetch("event", { method: "POST", body: JSON.stringify(event) }).catch(\n        () => {\n        }\n      )\n    );\n  }\n  function show() {\n    list.replaceChildren(\n      ...requiredItems(saves).map((item) => {\n        const line = document.createElement("li");\n        line.textContent = `${seen[item] ? "✓" : "…"} ${item}`;\n        return line;\n      })\n    );\n  }\n  var hasWebgl = webgl();\n  var done = false;\n  function finish() {\n    const outcome = done || checkOutcome(seen, silent >= wait ? 60 : 0, hasWebgl, saves);\n    if (outcome && !done) {\n      done = true;\n      report({ type: "outcome", outcome });\n    }\n  }\n  function see(item) {\n    silent = 0;\n    if (!seen[item]) {\n      seen[item] = true;\n      report({ type: "seen", item });\n    }\n    shield.hidden = seen.ready;\n    show();\n    finish();\n  }\n  var host;\n  var readyAgain = () => {\n  };\n  var options = {\n    frame,\n    context: player.context,\n    onConnect: () => see("connected"),\n    onReady: () => {\n      see("ready");\n      readyAgain();\n    },\n    onGameplay: (playing) => {\n      if (playing) {\n        see("gameplay");\n      } else {\n        report({ type: "stopped" });\n      }\n    },\n    request: (method, params) => {\n      report({ type: "call", method });\n      if (method === "save.load") {\n        see("saveLoaded");\n      }\n      return player.request(method, params);\n    }\n  };\n  show();\n  setInterval(() => {\n    if (!document.hidden) {\n      silent++;\n      finish();\n    }\n  }, 1e3);\n  frame.addEventListener("load", () => frame.focus());\n  function open() {\n    host?.destroy();\n    host = attachOrionHost(options);\n    frame.src = `${game}index.html?${performance.now()}#${new URLSearchParams({ orionOrigin: location.origin })}`;\n  }\n  open();\n  globalThis.orionCheck = {\n    pause: () => host.setPaused(true),\n    resume: () => host.setPaused(false),\n    /** The same player opens the game again, with what it has saved. */\n    reload: () => new Promise((resolve) => {\n      readyAgain = () => resolve(true);\n      setTimeout(() => resolve(false), wait * 1e3);\n      open();\n    })\n  };\n})();\n';

// packages/orion-sdk/agent/src/zip-files.mjs
import { crc32, deflateRawSync } from "node:zlib";
function makeZip(files) {
  const local = [];
  const directory = [];
  let offset = 0;
  for (const [name, content] of files) {
    const body = Buffer.from(content);
    const packed = deflateRawSync(body, { level: 9 });
    const small = packed.length < body.length;
    const data = small ? packed : body;
    const file = Buffer.from(name);
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0);
    common.writeUInt16LE(2048, 2);
    common.writeUInt16LE(small ? 8 : 0, 4);
    common.writeUInt16LE(33, 8);
    common.writeUInt32LE(crc32(body), 10);
    common.writeUInt32LE(data.length, 14);
    common.writeUInt32LE(body.length, 18);
    common.writeUInt16LE(file.length, 22);
    const tail = Buffer.alloc(16);
    tail.writeUInt32LE(offset, 12);
    local.push(Buffer.from("PK", "latin1"), common, file, data);
    directory.push(
      Buffer.from("PK\0", "latin1"),
      common,
      tail.subarray(2),
      file
    );
    offset += 30 + file.length + data.length;
  }
  const central = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(101010256, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, central, end]);
}

// packages/orion-sdk/agent/src/check.js
var HELP = `Checks a web game for Games Orion on this computer. Nothing is uploaded.

  node orion-check.mjs <folder or zip> [options]

  --play "<steps>"     Start a round, for example "click 50%,60%; key Space; wait 2".
                       More steps: pause, resume, reload, picture
  --saves              The game saves through the SDK, so its saves are checked too
  --zip <file>         Write a ZIP that is ready to upload (from a folder)
  --screenshot <file>  Where to put the picture of the game
  --size <w>x<h>       Size of the game, 1280x720 if left out
  --host <origin>      Allow an external host that you also add in the console
  --wait <seconds>     How long a silent game may take, 60 if left out
  --open               Show an address to play in your own browser

Exit code: 0 passed, 1 the game has a problem, 2 the check could not run.`;
var labels = {
  connected: "SDK connected",
  ready: "Game reported ready without any input",
  saveLoaded: "Saved progress requested",
  gameplay: "Gameplay start reported"
};
var advice = {
  connected: "sdk.init() never connected. Check that the SDK files are in the build, that the module loads, and the errors above.",
  ready: "sdk.ready() was never called. Call it once when the first screen is drawn, before any tap or choice.",
  saveLoaded: "Progress was never loaded. Wait for sdk.data.ready() before the game reads or writes progress."
};
var say = (text) => process.stdout.write(`${text}
`);
var Unusable = class extends Error {
};
var BLOCKED = /'([^']+)'[^"]*Content Security Policy directive: "([a-z-]+)/;
function explain(text, origin) {
  const blocked = BLOCKED.exec(text);
  if (blocked) {
    const [, url, rule] = blocked;
    return ["connect-src", "img-src", "media-src", "font-src"].includes(rule) ? `Orion blocks ${url}. Put it in the build, or add its origin to Hosts in the console settings and pass --host here.` : `Orion blocks ${url} (${rule}). Put the file in the build.`;
  }
  if (/status of 404|Refused to connect because|Blocked autofocusing/.test(text)) {
    return "";
  }
  return text.split("\n").slice(0, 3).join("\n      ").replaceAll(`${origin}/`, "").replace(/#orionOrigin=\S+/, "");
}
async function unpack(zip) {
  const read = (start, end) => zip.subarray(start, end + 1);
  const files = /* @__PURE__ */ new Map();
  for (const entry of await inspectZip(zip.length, read)) {
    const start = await entryDataOffset(entry, read);
    const data = zip.subarray(start, start + entry.compressed);
    files.set(
      entry.path,
      () => entry.method ? inflateRawSync(data, { maxOutputLength: Math.max(1, entry.size) }) : data
    );
  }
  return files;
}
function readCode(files) {
  let code = "";
  const notes = [];
  for (const [path, body] of files) {
    if (!/\.(?:html?|m?js)$/i.test(path)) {
      continue;
    }
    const data = body();
    const known = releases_default.sdk[createHash("sha256").update(data).digest("hex")];
    if (known) {
      if (known !== releases_default.latest) {
        notes.push(
          `${path} is from SDK ${known}. The current version is ${releases_default.latest} or newer.`
        );
      }
      continue;
    }
    code += data.toString("utf8");
  }
  if (!/onPause|game_api_pause|godot\/bridge\.js/.test(code)) {
    notes.push(
      "No use of sdk.onPause() found. The game and its sound must pause with the page."
    );
  }
  if (!/gameplay|GameplayAPI|godot\/bridge\.js/.test(code)) {
    notes.push(
      "No use of sdk.gameplay found. Report when a round starts and stops."
    );
  }
  return notes;
}
var listen = (handler) => new Promise((done, fail) => {
  const server = createServer(handler);
  server.once("error", fail);
  server.listen(
    0,
    "127.0.0.1",
    () => done({ server, origin: `http://127.0.0.1:${server.address().port}` })
  );
});
async function serve(files, { saves, wait, hosts, list, onEvent, onFile }) {
  const secret = randomUUID();
  let policy = "";
  const base = `/v1/${randomUUID()}/`;
  const game = await listen((request, response) => {
    let path;
    try {
      path = decodeURIComponent(new URL(request.url, "http://game").pathname);
    } catch {
      path = "";
    }
    const inside = path.startsWith(base);
    path = inside ? path.slice(base.length) : path;
    const file = inside ? files.get(path) : void 0;
    onFile(path, Boolean(file));
    response.setHeader("Content-Security-Policy", policy);
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Access-Control-Allow-Origin", "*");
    response.setHeader("Cache-Control", "no-store");
    if (!file) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { "Content-Type": contentType(path) });
    response.end(file());
  });
  const host = await listen(async (request, response) => {
    if (request.method === "POST" && request.url === `/${secret}/event`) {
      let body = "";
      for await (const chunk of request) {
        body += chunk;
      }
      onEvent(JSON.parse(body));
      response.writeHead(204).end();
      return;
    }
    if (request.url !== `/${secret}/`) {
      response.writeHead(404).end();
      return;
    }
    const settings = JSON.stringify({
      game: `${game.origin}${base}`,
      saves,
      wait
    });
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end(
      `<!doctype html><title>Orion check</title><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;width:100%;height:100%;display:block}#shield{position:fixed;inset:0}[hidden]{display:none!important}ul{position:fixed;right:8px;top:8px;margin:0;padding:8px 12px;list-style:none;background:#000a;color:#fff;font:12px system-ui;pointer-events:none}</style><iframe sandbox="allow-scripts" referrerpolicy="no-referrer" title="Game"></iframe><div id="shield"></div><ul${list ? "" : " hidden"}></ul><script type="application/json" id="settings">${settings}</script><script>${page_default}</script>`
    );
  });
  policy = gameContentPolicy(game.origin, hosts, [host.origin]);
  return {
    game: `${game.origin}${base.slice(0, -1)}`,
    url: `${host.origin}/${secret}/`,
    close() {
      for (const { server } of [game, host]) {
        server.close();
        server.closeAllConnections();
      }
    }
  };
}
async function run() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      play: { type: "string", default: "" },
      saves: { type: "boolean", default: false },
      zip: { type: "string" },
      screenshot: { type: "string" },
      size: { type: "string", default: "1280x720" },
      host: { type: "string", multiple: true, default: [] },
      wait: { type: "string", default: "60" },
      open: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false }
    }
  });
  if (values.help || positionals.length !== 1) {
    say(HELP);
    return values.help ? 0 : 2;
  }
  const size = /^(\d{2,4})x(\d{2,4})$/.exec(values.size);
  const wait = Number(values.wait);
  if (!(size && wait > 0)) {
    throw new Unusable("Use --size like 1280x720 and --wait in seconds.");
  }
  const steps = parseSteps(values.play);
  const hosts = normalizeHosts(values.host);
  const target = resolve(positionals[0]);
  say("Package");
  let zip;
  if (await isFolder(target)) {
    const found = await collect(target);
    if (!found.files.some(([name]) => name === "index.html")) {
      found.problems.unshift(
        "index.html is missing. Check the folder your build creates, not its source."
      );
    }
    if (found.problems.length) {
      for (const problem of found.problems.slice(0, 20)) {
        say(`  ✗ ${problem}`);
      }
      return 1;
    }
    if (found.skipped.length) {
      say(`  - Left out hidden files: ${found.skipped.slice(0, 5).join(", ")}`);
    }
    zip = makeZip(found.files);
  } else {
    if (values.zip) {
      throw new Unusable("--zip needs a folder, not a ZIP.");
    }
    zip = await readFile2(target);
  }
  let files;
  try {
    files = await unpack(zip);
  } catch (error) {
    say(`  ✗ ${error.message}`);
    return 1;
  }
  say(`  ✓ ${files.size} files, ${(zip.length / 1e6).toFixed(1)} MB as a ZIP`);
  const notes = readCode(files);
  say("SDK");
  const problems = /* @__PURE__ */ new Set();
  const calls = /* @__PURE__ */ new Set();
  const seen = /* @__PURE__ */ new Set();
  let outcome;
  let settle;
  let stopped = false;
  const finished = new Promise((done) => {
    settle = done;
  });
  let ready;
  const becameReady = new Promise((done) => {
    ready = done;
  });
  const browserPath = values.open ? void 0 : findBrowser();
  const site = await serve(files, {
    list: !browserPath,
    saves: values.saves,
    wait,
    hosts,
    onFile(path, exists) {
      if (exists || path.endsWith("favicon.ico")) {
        return;
      }
      problems.add(
        path.startsWith("/") ? `Missing file: ${path}. A game is not at the root of its address on Orion. Use a relative path, without the first "/".` : `Missing file: ${path}`
      );
    },
    onEvent(event) {
      if (event.type === "seen") {
        seen.add(event.item);
        say(`  ✓ ${labels[event.item]}`);
        if (event.item === "ready") {
          ready();
        }
      } else if (event.type === "call") {
        calls.add(event.method);
      } else if (event.type === "stopped") {
        stopped = true;
      } else if (event.type === "outcome") {
        outcome = event.outcome;
        settle();
      }
    }
  });
  let browser;
  const pictures = [];
  const firstPicture = resolve(
    values.screenshot ?? join3(tmpdir2(), `orion-check-${Date.now()}.png`)
  );
  async function takePicture() {
    const { dir, name, ext } = parse(firstPicture);
    const file = pictures.length ? join3(dir, `${name}-${pictures.length + 1}${ext}`) : firstPicture;
    await mkdir(dir, { recursive: true });
    await browser.screenshot(file);
    pictures.push(file);
  }
  try {
    if (browserPath) {
      browser = await openBrowser(browserPath, {
        width: Number(size[1]),
        height: Number(size[2]),
        onProblem(text) {
          const problem = explain(text, site.game);
          if (problem) {
            problems.add(problem);
          }
        }
      });
      await browser.open(site.url);
      await Promise.race([becameReady, finished]);
      await sleep(1);
      for (const step of steps) {
        if (step.action === "picture") {
          await takePicture();
        } else if (step.action === "reload") {
          if (!await browser.call("reload")) {
            problems.add("The game was not ready again after a reload.");
          }
          await sleep(1);
        } else if (["pause", "resume"].includes(step.action)) {
          await browser.call(step.action);
          await sleep(0.3);
        } else {
          await browser.play(step);
        }
      }
      if (!outcome) {
        await Promise.race([finished, sleep(steps.length ? 10 : 2)]);
      }
      await sleep(1);
      await takePicture();
    } else {
      say(`  Open this address in a browser and play a round:
  ${site.url}`);
      await finished;
    }
  } finally {
    await browser?.close();
    site.close();
  }
  const required = [
    "connected",
    "ready",
    ...values.saves ? ["saveLoaded"] : [],
    "gameplay"
  ];
  const missing = required.filter((item) => !seen.has(item));
  if (problems.size) {
    say("Errors in the game");
    for (const problem of [...problems].slice(0, 15)) {
      say(`  ! ${problem}`);
    }
  }
  if (outcome === "inconclusive") {
    say(
      "This browser has no WebGL, so the game may not have started. Try --open."
    );
    return 2;
  }
  const first = missing.find((item) => item !== "gameplay");
  if (first) {
    say(`  ✗ ${labels[first]}
    ${advice[first]}`);
  } else if (missing.length) {
    say(
      steps.length ? `  ✗ ${labels.gameplay}
    These steps did not start a round, or the game does not call sdk.gameplay.start(). Look at the picture.` : `  ? ${labels.gameplay}
    Look at the picture, then pass the taps that start a round, for example --play "click 50%,60%".`
    );
  }
  for (const picture of pictures) {
    say(`Picture: ${picture}`);
  }
  if (calls.size) {
    say(
      `SDK calls seen: ${[...calls].join(", ")}${stopped ? ", gameplay.stop" : ""}`
    );
  }
  if (!values.saves && calls.has("save.load")) {
    notes.push(
      "The game saves through the SDK. Add --saves, and say so in the console."
    );
  }
  if (values.saves && steps.length && !calls.has("save.write")) {
    notes.push(
      'The game loaded its saves but wrote nothing. Play until it should save, then add the steps "reload; picture" to see whether progress comes back.'
    );
  }
  if (seen.has("gameplay") && steps.length && !stopped) {
    notes.push(
      "sdk.gameplay.stop() was not seen. If these steps did not end a round, check in the code that every way out of a round calls it."
    );
  }
  if (notes.length) {
    say("Please look at");
    for (const note of notes) {
      say(`  - ${note}`);
    }
  }
  if (missing.length) {
    say("Result: not passed");
    return 1;
  }
  if (values.zip) {
    await writeFile2(resolve(values.zip), zip);
    say(`ZIP: ${resolve(values.zip)}`);
  }
  say(
    problems.size ? "Result: the SDK checks passed, but the game has the errors above. Fix them before you upload." : "Result: passed. The console runs its own check when you submit."
  );
  return 0;
}
if (Number(process.versions.node.split(".")[0]) < 22) {
  say("This tool needs Node.js 22 or newer.");
  process.exitCode = 2;
} else {
  run().then(
    (code) => {
      process.exitCode = code;
    },
    (error) => {
      say(`The check could not run: ${error.message}`);
      process.exitCode = 2;
    }
  );
}
