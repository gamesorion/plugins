// Provider-independent operations. No provider scripts are imported by the core.
const PLACEMENT = /^[a-zA-Z0-9_-]{1,64}$/;
export function createServices({ call, context, closed, localAd, pause }) {
  const error = (code, message) => Object.assign(new Error(message), { code });
  let activeAd = false;
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  async function show(
    type,
    options = {},
    onStarted = () => {
      /* Optional legacy callback. */
    }
  ) {
    if (activeAd) {
      throw error('BUSY', 'An ad is already active.');
    }
    if (!context().capabilities.ads) {
      return { shown: false, rewardEarned: false, status: 'unavailable' };
    }
    if (!PLACEMENT.test(options.placement ?? '')) {
      throw error('INVALID_DATA', 'A bounded placement name is required.');
    }
    activeAd = true;
    try {
      if (localAd) {
        let started = false;
        return await localAd.show(type, options, (value) => {
          pause('ad', value);
          if (value && !started) {
            started = true;
            onStarted?.();
          }
        });
      }
      const operation = await call('ads.start', { type, ...options });
      const until = Date.now() + 120_000;
      while (!closed() && Date.now() < until) {
        // biome-ignore lint/nursery/noAwaitInLoop: Poll sequentially without replaying the provider action.
        const result = await call('ads.status', {
          operationId: operation.operationId,
        });
        if (result.status !== 'pending') {
          return result;
        }
        await sleep(500);
      }
      return { shown: false, rewardEarned: false, status: 'timeout' };
    } finally {
      activeAd = false;
      pause('ad', false);
    }
  }
  const purchases = Object.fromEntries(
    [
      'getCatalog',
      'purchase',
      'getOrder',
      'getInventory',
      'consume',
      'restore',
    ].map((method) => [
      method,
      async (input = {}) => {
        if (!context().capabilities.payments) {
          throw error('UNAVAILABLE', 'Sandbox purchases are unavailable.');
        }
        const params = method === 'getOrder' ? { orderId: input } : input;
        return await call(`purchases.${method}`, params);
      },
    ])
  );
  return {
    ads: {
      showInterstitial: (options, onStarted) =>
        show('interstitial', options, onStarted),
      showRewarded: (options, onStarted) =>
        show('rewarded', options, onStarted),
    },
    purchases,
    destroy() {
      localAd?.destroy?.();
    },
  };
}
