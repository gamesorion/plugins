import { createOrionSDK } from '../orion-sdk.js';

// Copy bridge.js into a godot/ folder beside orion-sdk.js. Import before engine startup.
const methods = new Set([
  'init',
  'ready',
  'gameplay.start',
  'gameplay.stop',
  'player.get',
  'player.getStats',
  'player.setStats',
  'player.incrementStats',
  'players.getMine',
  'players.saveMine',
  'players.get',
  'friends.list',
  'friends.publishState',
  'friends.getState',
  'friends.openInvite',
  'gifts.send',
  'gifts.claim',
  'help.request',
  'help.answer',
  'help.collect',
  'challenges.create',
  'challenges.submit',
  'battles.invite',
  'battles.accept',
  'battles.decline',
  'battles.cancel',
  'social.inbox',
  'social.getLaunch',
  'room.join',
  'room.current',
  'room.send',
  'room.leave',
  'auth.openAuthDialog',
  'getFlags',
  'serverTime',
  'syncServerTime',
  'saves.load',
  'saves.save',
  'ads.showInterstitial',
  'ads.showRewarded',
  'leaderboards.getLeaderboardDescription',
  'leaderboards.setLeaderboardScore',
  'leaderboards.getLeaderboardEntries',
  'leaderboards.getLeaderboardPlayerEntry',
  'purchases.getCatalog',
  'purchases.purchase',
  'purchases.getOrder',
  'purchases.getInventory',
  'purchases.consume',
  'purchases.restore',
]);
let sdk, callback, unsubscribe;
window.OrionGodot = {
  attach(listener) {
    this.detach();
    callback = listener;
    sdk = createOrionSDK();
    unsubscribe = sdk.onPause((paused) =>
      callback?.(JSON.stringify({ event: 'pause', paused }))
    );
    for (const name of ['friends', 'inbox', 'invited']) {
      sdk.social.on(name, (data) =>
        callback?.(JSON.stringify({ event: 'social', name, data: data ?? {} }))
      );
    }
    for (const name of [
      'join',
      'leave',
      'away',
      'back',
      'host',
      'message',
      'closed',
    ]) {
      sdk.room.on(name, (data) =>
        callback?.(JSON.stringify({ event: 'room', name, data }))
      );
    }
  },
  async request(id, method, json) {
    const listener = callback,
      instance = sdk;
    try {
      if (!(instance && methods.has(method))) {
        throw Object.assign(new Error('Unsupported bridge method.'), {
          code: 'UNSUPPORTED',
        });
      }
      const args = JSON.parse(json);
      if (!Array.isArray(args) || args.length > 4) {
        throw new Error('Expected up to four arguments.');
      }
      const parts = method.split('.');
      let owner = parts.length === 2 ? instance[parts[0]] : instance;
      if (method.startsWith('player.') && method !== 'player.get') {
        owner = await instance.getPlayer();
      }
      const value = await owner[parts.at(-1)](...args);
      if (listener === callback) {
        listener?.(JSON.stringify({ id, ok: true, value }));
      }
    } catch (error) {
      if (listener === callback) {
        listener?.(
          JSON.stringify({
            id,
            ok: false,
            error: {
              code: error.code ?? 'UNAVAILABLE',
              message: error.message,
            },
          })
        );
      }
    }
  },
  detach() {
    unsubscribe?.();
    sdk?.destroy();
    sdk = undefined;
    callback = undefined;
    unsubscribe = undefined;
  },
};
