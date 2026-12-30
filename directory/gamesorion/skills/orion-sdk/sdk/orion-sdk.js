import { createServices } from './services.js';
/* Orion SDK protocol 1. Optional providers are separate modules. */
export class OrionError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'OrionError';
    this.code = code;
  }
}
const SOCIAL_EVENTS = ['friends', 'inbox', 'invited'];
const ROOM_EVENTS = [
  'join',
  'leave',
  'away',
  'back',
  'host',
  'message',
  'closed',
];
const ROOM_BYTES = 4096;
const ROOM_PER_SECOND = 20;
const withRequest = (input) => ({ requestId: crypto.randomUUID(), ...input });
function createDataStorage(call, hasRecovery) {
  let recoveryId = null;
  let recoveryWrite;
  function quotaError(bytes, limit, message) {
    return Object.assign(new OrionError('DATA_LIMIT_EXCEEDED', message), {usedBytes: bytes, allowedBytes: limit});
  }
  let entries, revision, loading, writing, timer, firstChange;
  const utf8 = new TextEncoder();
  let used = 2, count = 0, warning = 0;
  function itemSize(key, value) {
    return utf8.encode(JSON.stringify(key)).length + 1 + utf8.encode(JSON.stringify(value)).length;
  }
  function usage(bytes, keys) {
    if (bytes > 2 * 1_048_576) throw quotaError(bytes, 2 * 1_048_576, 'Device recovery allowance exceeded.');
    used = bytes;
    count = keys;
    const threshold = used > 1_048_576 ? 100 : used >= 0.95 * 1_048_576 ? 95 : used >= 0.8 * 1_048_576 ? 80 : 0;
    if (threshold && threshold !== warning) console.warn('Orion game storage usage', {bytes:used, threshold});
    warning = threshold;
  }
  let version = 0, acknowledged = 0, closed = false, pending;
  function requireReady() {
    if (closed || !entries) throw new OrionError('NOT_READY', 'Initialize game storage first.');
  }
  function load() {
    return call('save.load').then(async save => {
      const recovery = hasRecovery() ? await call('recovery.load', {revision: save.revision}) : null;
      recoveryId = recovery?.id ?? null;
      recoveryWrite = undefined;
      if (recovery) save = {...save, data: recovery.data};
      if (save.data !== null && (!save.data || typeof save.data !== 'object' ||
          Array.isArray(save.data) || Object.values(save.data).some(value => typeof value !== 'string'))) {
        throw new OrionError('LEGACY_SAVE', 'Migrate this game’s existing save before using string storage.');
      }
      entries = Object.assign(Object.create(null), save.data);
      usage(utf8.encode(JSON.stringify(entries)).length, Object.keys(entries).length);
      revision = save.revision;
    });
  }
  function ready() {
    if (closed) return Promise.reject(new OrionError('CLOSED', 'Game session closed.'));
    loading ??= load().catch(error => { loading = undefined; throw error; });
    return loading;
  }
  async function drain() {
    while (!closed && acknowledged < version) {
      if (!pending && used > 1_048_576) {
        if (hasRecovery()) {
          recoveryWrite ??= {revision, expected: recoveryId, id: crypto.randomUUID(), data: {...entries}, version};
          const {version: sent, ...params} = recoveryWrite;
          try {
            await call('recovery.write', params);
          } catch (error) {
            if (error.code === 'CONFLICT') { await load(); acknowledged = version; }
            throw error;
          }
          recoveryId = params.id;
          recoveryWrite = undefined;
          if (version !== sent) continue;
        }
        throw quotaError(used, 1_048_576, 'Backup paused until the checkpoint fits in 1 MB.');
      }
      pending ??= { data: { ...entries }, revision, mutationId: crypto.randomUUID(), version };
      const { version: sent, ...params } = pending;
      try {
        const saved = await call('save.write', params);
        revision = saved.revision;
        recoveryId = null;
        recoveryWrite = undefined;
        acknowledged = sent;
        pending = undefined;
      } catch (error) {
        if (error.code === 'CONFLICT') {
          await load();
          acknowledged = version;
          pending = undefined;
        }
        throw error;
      }
    }
  }
  function flush() {
    requireReady();
    clearTimeout(timer);
    firstChange = undefined;
    writing ??= drain().finally(() => { writing = undefined; });
    return writing;
  }
  function changed() {
    version++;
    firstChange ??= Date.now();
    clearTimeout(timer);
    timer = setTimeout(() => flush().catch(error => console.warn('Orion save pending', error.code)),
      Math.max(0, Math.min(1000, firstChange + 30_000 - Date.now())));
  }
  return {
    api: {
      ready, flush,
      getItem(key) { requireReady(); return entries[key] ?? null; },
      setItem(key, value) {
        requireReady();
        if (typeof key !== 'string' || typeof value !== 'string') throw new TypeError('Expected strings.');
        if (entries[key] === value) return;
        const exists = Object.hasOwn(entries, key);
        const previous = exists ? itemSize(key, entries[key]) : 0;
        usage(used + itemSize(key, value) - previous + (!exists && count ? 1 : 0), count + (exists ? 0 : 1));
        entries[key] = value;
        changed();
      },
      removeItem(key) { requireReady(); if (Object.hasOwn(entries, key)) { usage(used - itemSize(key, entries[key]) - (count > 1 ? 1 : 0), count - 1); delete entries[key]; changed(); } },
      clear() { requireReady(); entries = Object.create(null); usage(2, 0); changed(); },
    },
    destroy() { closed = true; clearTimeout(timer); },
  };
}
export function createOrionSDK({
  parentOrigin,
  timeout = 8000,
  adProvider,
} = {}) {
  let port,
    connecting,
    snapshot,
    cancelInit,
    closed = false,
    serial = 0;
  let clock = null;
  const events = new Map();
  const adOpenListeners = new Set();
  const socialListeners = new Map();
  const roomListeners = new Map();
  let room = null,
    roomTokens = ROOM_PER_SECOND,
    roomAt = 0;
  function tellRoom(name, data) {
    for (const listener of roomListeners.get(name) ?? []) {
      listener(data);
    }
  }
  /** Compares two states of the same room, so nothing is missed while offline. */
  function updateRoom(next) {
    const before = room;
    room = next;
    if (!before) {
      return;
    }
    const known = new Map(before.players.map((player) => [player.id, player]));
    for (const player of next.players) {
      const old = known.get(player.id);
      known.delete(player.id);
      if (!old) {
        tellRoom('join', player);
      } else if (old.connected !== player.connected) {
        tellRoom(player.connected ? 'back' : 'away', player);
      }
    }
    for (const player of known.values()) {
      tellRoom('leave', player);
    }
    if (before.host !== next.host) {
      tellRoom('host', { id: next.host });
    }
  }
  function receiveRoom({ name, data }) {
    if (!room) {
      return;
    }
    if (name === 'state') {
      updateRoom(data);
    } else if (name === 'message') {
      tellRoom('message', data);
    } else if (name === 'closed') {
      room = null;
      tellRoom('closed', data);
    }
  }
  function sendToRoom(data) {
    if (!room || closed) {
      throw fail('NOT_IN_ROOM', 'Join a room first.');
    }
    const text = JSON.stringify(data);
    if (text === undefined) {
      throw fail('INVALID_DATA', 'Expected JSON data.');
    }
    if (new TextEncoder().encode(text).length > ROOM_BYTES) {
      throw fail('TOO_LARGE', 'Room messages are limited to 4 KB.');
    }
    const now = performance.now();
    roomTokens = Math.min(
      ROOM_PER_SECOND,
      roomTokens + ((now - roomAt) / 1000) * ROOM_PER_SECOND
    );
    roomAt = now;
    if (roomTokens < 1) {
      throw fail('RATE_LIMITED', 'Send up to 20 room messages a second.');
    }
    roomTokens--;
    port.postMessage({ v: 1, event: 'room', data: JSON.parse(text) });
  }
  const localPauses = new Set();
  let hostPaused = false,
    services;
  function pause(reason, value) {
    if (value) {
      localPauses.add(reason);
    } else {
      localPauses.delete(reason);
    }
    const paused = hostPaused || localPauses.size > 0;
    if (snapshot) {
      snapshot.paused = paused;
    }
    for (const listener of listeners) {
      listener(paused);
    }
    for (const listener of events.get(
      paused ? 'game_api_pause' : 'game_api_resume'
    ) ?? []) {
      listener();
    }
  }
  const pending = new Map(),
    listeners = new Set();
  function fail(code, message) {
    return new OrionError(code, message);
  }
  function receive({ data }) {
    if (!data || data.v !== 1) {
      return;
    }
    if (data.event === 'ad-started') {
      for (const listener of adOpenListeners) {
        listener();
      }
      return;
    }
    if (data.event === 'social') {
      for (const listener of socialListeners.get(data.name) ?? []) {
        listener(data.data ?? {});
      }
      return;
    }
    if (data.event === 'room') {
      receiveRoom(data);
      return;
    }
    if (data.event === 'pause' && typeof data.paused === 'boolean') {
      hostPaused = data.paused;
      pause('host-event', false);
      return;
    }
    const task = pending.get(data.id);
    if (!task) {
      return;
    }
    clearTimeout(task.timer);
    pending.delete(data.id);
    if (data.error) {
      task.reject(fail(data.error.code, data.error.message));
    } else {
      task.resolve(data.result);
    }
  }
  function call(method, params = {}) {
    if (!port || closed) {
      return Promise.reject(fail('NOT_CONNECTED', 'Initialize Orion first.'));
    }
    if (pending.size >= 8) {
      return Promise.reject(fail('BUSY', 'Too many pending requests.'));
    }
    try {
      const maxBytes = method === 'recovery.write' ? 2_097_152 + 4096 : method === 'save.write' ? 1_048_576 + 4096 : 65_536;
      if (new TextEncoder().encode(JSON.stringify(params)).length > maxBytes) {
        return Promise.reject(fail('TOO_LARGE', 'Save is too large.'));
      }
    } catch {
      return Promise.reject(fail('INVALID_DATA', 'Expected JSON data.'));
    }
    return new Promise((resolve, reject) => {
      const id = String(++serial);
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(fail('TIMEOUT', 'Platform did not respond.'));
      }, 20_000);
      pending.set(id, { resolve, reject, timer });
      try {
        port.postMessage({ v: 1, id, method, params });
      } catch {
        clearTimeout(timer);
        pending.delete(id);
        reject(fail('INVALID_DATA', 'Expected JSON data.'));
      }
    });
  }
  function init() {
    if (connecting) {
      return connecting;
    }
    connecting = new Promise((resolve, reject) => {
      if (closed || window.parent === window) {
        reject(fail('UNAVAILABLE', 'Open this game on Orion.'));
        return;
      }
      let origin;
      try {
        origin = new URL(
          parentOrigin ||
            new URLSearchParams(location.hash.slice(1)).get('orionOrigin')
        ).origin;
        if (origin === 'null') {
          throw new Error('Opaque platform origins are not supported.');
        }
      } catch {
        reject(fail('INVALID_ORIGIN', 'A platform origin is required.'));
        return;
      }
      const nonce = crypto.randomUUID();
      const cleanup = () => {
        clearTimeout(deadline);
        clearInterval(retry);
        window.removeEventListener('message', hello);
      };
      const hello = (event) => {
        if (
          event.source !== window.parent ||
          event.origin !== origin ||
          event.data?.type !== 'orion:connected' ||
          event.data?.v !== 1 ||
          event.data?.nonce !== nonce ||
          !event.ports[0]
        ) {
          return;
        }
        cleanup();
        port = event.ports[0];
        port.onmessage = receive;
        port.start();
        snapshot = event.data.context;
        hostPaused = Boolean(snapshot.paused);
        pause('initial', false);
        syncTime()
          .catch(() => {
            /* Older hosts may not provide time. */
          })
          .finally(() => resolve(snapshot));
      };
      const send = () =>
        window.parent.postMessage({ type: 'orion:hello', v: 1, nonce }, origin);
      const deadline = setTimeout(() => {
        cleanup();
        connecting = null;
        reject(fail('UNAVAILABLE', 'Orion SDK is unavailable.'));
      }, timeout);
      cancelInit = () => {
        cleanup();
        reject(fail('CLOSED', 'Game session closed.'));
      };
      const retry = setInterval(send, 300);
      window.addEventListener('message', hello);
      send();
    });
    return connecting;
  }
  const storage = createDataStorage(call, () => snapshot?.capabilities.deviceRecovery);
  const stats = {
    get: keys => call('stats.get', { keys }),
    set: (values, mutationId = crypto.randomUUID()) => call('stats.set', { values, mutationId }),
    increment: (values, mutationId = crypto.randomUUID()) => call('stats.increment', { values, mutationId }),
  };
  const api = {
    data: storage.api,
    stats,
    init,
    ready: () => call('ready'),
    gameplay: {
      start: () => call('gameplay.start'),
      stop: () => call('gameplay.stop'),
    },
    player: { get: () => call('player.get') },
    players: {
      getMine: () => call('players.me'),
      saveMine: (changes) => call('players.save', changes),
      get: (ids) => call('players.get', { ids }),
    },
    friends: {
      list: () => call('friends.list'),
      publishState: async (data) => {
        await call('players.save', { data });
      },
      getState: (friendId) => call('friends.state', { friendId }),
      openInvite: () => call('friends.openInvite'),
    },
    gifts: {
      send: (input) => call('gifts.send', withRequest(input)),
      claim: (itemId, requestId = crypto.randomUUID()) =>
        call('gifts.claim', { itemId, requestId }),
    },
    help: {
      request: (input) => call('help.request', withRequest(input)),
      answer: (itemId) => call('help.answer', { itemId }),
      collect: (itemId, requestId = crypto.randomUUID()) =>
        call('help.collect', { itemId, requestId }),
    },
    challenges: {
      create: (input) => call('challenges.create', withRequest(input)),
      submit: (itemId, score) => call('challenges.submit', { itemId, score }),
    },
    battles: {
      invite: (input) => call('battles.invite', withRequest(input)),
      accept: (itemId) => call('battles.accept', { itemId }),
      decline: (itemId) => call('battles.decline', { itemId }),
      cancel: (itemId) => call('battles.cancel', { itemId }),
    },
    social: {
      inbox: () => call('social.inbox'),
      getLaunch: () => call('social.launch'),
      on(name, listener) {
        if (!SOCIAL_EVENTS.includes(name)) {
          throw fail('UNSUPPORTED', 'Unknown event.');
        }
        if (!socialListeners.has(name)) {
          socialListeners.set(name, new Set());
        }
        socialListeners.get(name).add(listener);
        return () => socialListeners.get(name)?.delete(listener);
      },
    },
    room: {
      async join(itemId) {
        room = null;
        const joined = await call('room.join', { itemId });
        room = joined;
        return joined;
      },
      current: () => room,
      send: sendToRoom,
      async leave() {
        room = null;
        await call('room.leave');
      },
      on(name, listener) {
        if (!ROOM_EVENTS.includes(name)) {
          throw fail('UNSUPPORTED', 'Unknown event.');
        }
        if (!roomListeners.has(name)) {
          roomListeners.set(name, new Set());
        }
        roomListeners.get(name).add(listener);
        return () => roomListeners.get(name)?.delete(listener);
      },
    },
    saves: {
      load: () => call('save.load'),
      save: (data, revision, mutationId = crypto.randomUUID()) =>
        call('save.write', { data, revision, mutationId }),
    },
    onPause(listener) {
      listeners.add(listener);
      if (snapshot) {
        listener(snapshot.paused);
      }
      return () => listeners.delete(listener);
    },
    destroy() {
      closed = true;
      storage.destroy();
      services?.destroy();
      cancelInit?.();
      port?.close();
      listeners.clear();
      events.clear();
      adOpenListeners.clear();
      socialListeners.clear();
      roomListeners.clear();
      room = null;
      for (const task of pending.values()) {
        clearTimeout(task.timer);
        task.reject(fail('CLOSED', 'Game session closed.'));
      }
      pending.clear();
    },
  };
  async function syncTime() {
    const begin = performance.now();
    const result = await call('time.get');
    if (!Number.isFinite(result.serverTime)) {
      throw fail('INVALID_DATA', 'Invalid server time.');
    }
    clock = {
      value: result.serverTime + (performance.now() - begin) / 2,
      at: performance.now(),
    };
    return result.serverTime;
  }
  const requireContext = () => {
    if (!snapshot || closed) {
      throw fail('NOT_CONNECTED', 'Initialize Orion first.');
    }
    return snapshot;
  };
  const unavailable = () =>
    Promise.reject(
      fail('UNSUPPORTED', 'This feature has no configured Orion provider.')
    );
  services = createServices({
    call,
    context: requireContext,
    closed: () => closed,
    localAd: adProvider,
    pause,
  });
  const ad =
    (type) =>
    async (options = {}) => {
      try {
        let opened = false;
        const onOpen = () => {
          if (!opened) {
            opened = true;
            options.callbacks?.onOpen?.();
          }
        };
        adOpenListeners.add(onOpen);
        let result;
        try {
          result = await services.ads[type](
            { placement: options.placement ?? 'legacy', breakType: 'next' },
            onOpen
          );
        } finally {
          adOpenListeners.delete(onOpen);
        }
        if (result.rewardEarned) {
          options.callbacks?.onRewarded?.();
        }
        if (!result.shown) {
          options.callbacks?.onError?.(
            fail('UNSUPPORTED', 'Advertising is unavailable.')
          );
        }
        options.callbacks?.onClose?.();
        return result;
      } catch (error) {
        options.callbacks?.onError?.(error);
        return { shown: false, rewardEarned: false, status: 'failed' };
      }
    };
  Object.assign(api, {
    features: { LoadingAPI: { ready: api.ready }, GameplayAPI: api.gameplay },
    on(name, listener) {
      if (!['game_api_pause', 'game_api_resume'].includes(name)) {
        throw fail('UNSUPPORTED', 'Unknown event.');
      }
      if (!events.has(name)) {
        events.set(name, new Set());
      }
      events.get(name).add(listener);
    },
    off(name, listener) {
      events.get(name)?.delete(listener);
    },
    serverTime() {
      requireContext();
      if (!clock || performance.now() - clock.at > 900_000) {
        throw fail(
          'CLOCK_STALE',
          'Call syncServerTime() to synchronize the clock.'
        );
      }
      return Math.floor(clock.value + performance.now() - clock.at);
    },
    syncServerTime: syncTime,
    async getFlags({ defaultFlags = {} } = {}) {
      try {
        return { ...defaultFlags, ...(await call('flags.get')) };
      } catch (error) {
        if (!Object.keys(defaultFlags).length) {
          throw error;
        }
        return { ...defaultFlags };
      }
    },
    auth: { openAuthDialog: () => call('auth.request') },
    async getPlayer() {
      const profile = await api.player.get();
      return {
        getUniqueID: () => profile.id ?? '',
        getName: () => profile.name,
        getPhoto: () => '',
        isAuthorized: () => profile.isAuthorized,
        async getData(keys) {
          const saved = await api.saves.load();
          const data = saved.data ?? {};
          return keys
            ? Object.fromEntries(
                keys
                  .filter((key) => Object.hasOwn(data, key))
                  .map((key) => [key, data[key]])
              )
            : data;
        },
        async setData(data) {
          if (!data || typeof data !== 'object' || Array.isArray(data)) {
            throw fail('INVALID_DATA', 'Expected a data object.');
          }
          const current = await api.saves.load();
          await api.saves.save({ ...current.data, ...data }, current.revision);
        },
        getStats: stats.get,
        setStats: stats.set,
        incrementStats: stats.increment,
      };
    },
    leaderboards: {
      getLeaderboardDescription: (name) =>
        call('leaderboards.description', { name }),
      setLeaderboardScore: (name, score, extraData = '') =>
        call('leaderboards.set', { name, score, extraData }),
      getLeaderboardEntries: (name, options = {}) =>
        call('leaderboards.entries', { ...options, name }),
      getLeaderboardPlayerEntry: (name) =>
        call('leaderboards.player', { name }),
    },
    screen: {
      fullscreen: {
        get status() {
          return document.fullscreenElement ? 'on' : 'off';
        },
        STATUS_ON: 'on',
        STATUS_OFF: 'off',
        request: () =>
          document.documentElement.requestFullscreen
            ? document.documentElement.requestFullscreen()
            : unavailable(),
        exit: () =>
          document.exitFullscreen ? document.exitFullscreen() : unavailable(),
      },
    },
    ads: services.ads,
    purchases: services.purchases,
    adv: {
      showFullscreenAdv: ad('showInterstitial'),
      showRewardedVideo: ad('showRewarded'),
    },
    getPayments: async () => {
      if (!requireContext().capabilities.payments) {
        return unavailable();
      }
      return await Promise.resolve(services.purchases);
    },
    feedback: {
      canReview: async () => ({ value: false, reason: 'UNSUPPORTED' }),
      requestReview: unavailable,
    },
    shortcut: {
      canShowPrompt: async () => ({ canShow: false }),
      showPrompt: unavailable,
    },
    async isAvailableMethod(method) {
      await api.init();
      const capabilities = requireContext().capabilities;
      if (method.startsWith('ads.') || method.startsWith('adv.')) {
        return Boolean(capabilities.ads);
      }
      if (method.startsWith('purchases.') || method === 'getPayments') {
        return Boolean(capabilities.payments);
      }
      if (method.startsWith('leaderboards.')) {
        return Boolean(capabilities.leaderboards);
      }
      if (/^(friends|gifts|help|challenges|battles|social)\./.test(method)) {
        return Boolean(capabilities.social);
      }
      if (method.startsWith('room.')) {
        return Boolean(capabilities.rooms);
      }
      if (method.startsWith('players.')) {
        return Boolean(capabilities.players);
      }
      if (['player.getData', 'player.setData'].includes(method)) {
        return Boolean(capabilities.cloudSaves);
      }
      if (
        [
          'player.getStats',
          'player.setStats',
          'player.incrementStats',
        ].includes(method)
      ) {
        return Boolean(capabilities.stats);
      }
      if (method === 'getFlags') {
        return Boolean(capabilities.remoteConfig);
      }
      if (method === 'auth.openAuthDialog') {
        return Boolean(capabilities.auth);
      }
      return [
        'getPlayer',
        'serverTime',
        'features.LoadingAPI.ready',
        'features.GameplayAPI.start',
        'features.GameplayAPI.stop',
      ].includes(method);
    },
  });
  Object.defineProperty(api, 'environment', {
    get: () => {
      const context = requireContext();
      return {
        app: { id: String(context.appId) },
        i18n: { lang: context.locale },
        platform: 'orion',
        mode: context.mode,
        payload: context.payload ?? '',
      };
    },
  });
  Object.defineProperty(api, 'deviceInfo', {
    get: () => {
      const type = requireContext().deviceType ?? 'desktop';
      return {
        type,
        isDesktop: () => type === 'desktop',
        isMobile: () => type === 'mobile',
        isTablet: () => type === 'tablet',
        isTV: () => type === 'tv',
      };
    },
  });
  return api;
}
if (typeof window !== 'undefined') {
  window.OrionSDK = { create: createOrionSDK, OrionError };
}
