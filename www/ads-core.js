/* Ad frequency helpers. Used by the game and by unit tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LuminaAdsCore = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const STATE_KEY = 'lumina-ads';

  function defaultConfig() {
    return {
      glowMatchMinGardensCleared: 10,
      glowMatchEveryNthCompletion: 5,
      stoneStackEveryNthRound: 3,
      minMsBetweenAds: 3 * 60 * 1000,
      skipFirstLaunch: true
    };
  }

  function readConfig(raw) {
    const base = defaultConfig();
    const src = raw && typeof raw === 'object' ? raw : {};
    return {
      glowMatchMinGardensCleared: positiveInt(src.glowMatchMinGardensCleared, base.glowMatchMinGardensCleared),
      glowMatchEveryNthCompletion: positiveInt(src.glowMatchEveryNthCompletion, base.glowMatchEveryNthCompletion),
      stoneStackEveryNthRound: positiveInt(src.stoneStackEveryNthRound, base.stoneStackEveryNthRound),
      minMsBetweenAds: Math.max(0, Number(src.minMsBetweenAds) || base.minMsBetweenAds),
      skipFirstLaunch: src.skipFirstLaunch !== false
    };
  }

  function positiveInt(value, fallback) {
    const n = Math.floor(Number(value));
    return n > 0 ? n : fallback;
  }

  function emptyState() {
    return {
      launchCount: 0,
      glowCompletions: 0,
      stackRounds: 0,
      lastAdAt: 0
    };
  }

  function readState(storage) {
    try {
      const raw = storage && storage.getItem ? storage.getItem(STATE_KEY) : null;
      if (!raw) return emptyState();
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return emptyState();
      return {
        launchCount: Math.max(0, Math.floor(Number(data.launchCount) || 0)),
        glowCompletions: Math.max(0, Math.floor(Number(data.glowCompletions) || 0)),
        stackRounds: Math.max(0, Math.floor(Number(data.stackRounds) || 0)),
        lastAdAt: Math.max(0, Number(data.lastAdAt) || 0)
      };
    } catch (e) {
      return emptyState();
    }
  }

  function writeState(storage, state) {
    try {
      if (storage && storage.setItem) storage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function noteLaunch(storage) {
    const state = readState(storage);
    state.launchCount += 1;
    writeState(storage, state);
    return state;
  }

  function noteGlowClear(storage) {
    const state = readState(storage);
    state.glowCompletions += 1;
    writeState(storage, state);
    return state;
  }

  function noteStackRound(storage) {
    const state = readState(storage);
    state.stackRounds += 1;
    writeState(storage, state);
    return state;
  }

  function noteAdShown(storage, now) {
    const state = readState(storage);
    state.lastAdAt = Number(now) || Date.now();
    writeState(storage, state);
    return state;
  }

  function pluginReady(opts) {
    return !!(opts && opts.pluginAvailable);
  }

  function blockedReason(opts) {
    const options = opts || {};
    const config = readConfig(options.config);
    if (!pluginReady(options)) return 'no-plugin';
    if (options.inGameplay) return 'gameplay';
    if (!options.tutorialDone) return 'tutorial';
    if (config.skipFirstLaunch && (Number(options.launchCount) || 0) <= 1) return 'first-launch';
    const last = Number(options.lastAdAt) || 0;
    const now = Number(options.now) || 0;
    if (last && now - last < config.minMsBetweenAds) return 'cooldown';
    return '';
  }

  function shouldShowGlowAd(opts) {
    const options = opts || {};
    const blocked = blockedReason(options);
    if (blocked) return { show: false, reason: blocked };
    const config = readConfig(options.config);
    const cleared = Math.max(0, Math.floor(Number(options.gardensCleared) || 0));
    const completions = Math.max(0, Math.floor(Number(options.glowCompletions) || 0));
    if (cleared < config.glowMatchMinGardensCleared) return { show: false, reason: 'too-early' };
    if (!completions || completions % config.glowMatchEveryNthCompletion !== 0) {
      return { show: false, reason: 'interval' };
    }
    return { show: true, reason: 'glow-interval' };
  }

  function shouldShowStackAd(opts) {
    const options = opts || {};
    const blocked = blockedReason(options);
    if (blocked) return { show: false, reason: blocked };
    const config = readConfig(options.config);
    const rounds = Math.max(0, Math.floor(Number(options.stackRounds) || 0));
    if (!rounds || rounds % config.stoneStackEveryNthRound !== 0) {
      return { show: false, reason: 'interval' };
    }
    return { show: true, reason: 'stack-interval' };
  }

  function pickIds(config, platform, runtime) {
    const src = config && typeof config === 'object' ? config : {};
    const run = runtime && typeof runtime === 'object' ? runtime : {};
    const test = src.test || {};
    const prod = src.production || {};
    const ios = platform === 'ios';
    const prodApp = ios ? prod.iosAppId : prod.androidAppId;
    const prodUnit = ios ? prod.iosInterstitial : prod.androidInterstitial;
    const forceTest = src.useTestIds === true
      || src.testDeviceMode === true
      || run.debug === true
      || run.testDeviceMode === true
      || !prodApp
      || !prodUnit;
    const appId = forceTest
      ? (ios ? test.iosAppId : test.androidAppId)
      : prodApp;
    const interstitial = forceTest
      ? (ios ? test.iosInterstitial : test.androidInterstitial)
      : prodUnit;
    return {
      useTestIds: !!forceTest,
      appId: appId || '',
      interstitial: interstitial || ''
    };
  }

  function wantsNonPersonalized(trackingStatus, consentStatus) {
    const tracking = String(trackingStatus || '');
    const consent = String(consentStatus || '');
    if (tracking === 'denied' || tracking === 'restricted') return true;
    if (consent === 'REQUIRED' || consent === 'UNKNOWN') return true;
    return false;
  }

  return {
    STATE_KEY: STATE_KEY,
    defaultConfig: defaultConfig,
    readConfig: readConfig,
    emptyState: emptyState,
    readState: readState,
    writeState: writeState,
    noteLaunch: noteLaunch,
    noteGlowClear: noteGlowClear,
    noteStackRound: noteStackRound,
    noteAdShown: noteAdShown,
    shouldShowGlowAd: shouldShowGlowAd,
    shouldShowStackAd: shouldShowStackAd,
    pickIds: pickIds,
    wantsNonPersonalized: wantsNonPersonalized
  };
});
