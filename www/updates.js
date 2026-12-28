/* Lumina live updates and App Store prompt. Safe to load in a browser. */
(function () {
  const Core = window.LuminaUpdatesCore;
  if (!Core) return;

  const STORE_KEY = 'lumina-store-prompt';
  const OTA_KEY = 'lumina-ota-check';
  let started = false;
  let pendingReload = false;
  let pendingStoreVersion = '';
  let checking = false;

  function plugins() {
    return (window.Capacitor && window.Capacitor.Plugins) || {};
  }

  function nativePlugin() {
    return plugins().LuminaUpdates || null;
  }

  function isNative() {
    try {
      return !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
    } catch (e) {
      return false;
    }
  }

  function platformName(info) {
    if (info && info.platform) return String(info.platform);
    try {
      if (window.Capacitor && window.Capacitor.getPlatform) return window.Capacitor.getPlatform();
    } catch (e) {}
    return '';
  }

  function currentScreen() {
    return document.body && document.body.dataset ? document.body.dataset.screen : '';
  }

  function overlayOpen() {
    const overlay = document.getElementById('overlay');
    return !!(overlay && !overlay.hidden);
  }

  function onTitleScreen() {
    return currentScreen() === 'title' && !overlayOpen();
  }

  function withTimeout(promise, ms) {
    return new Promise(function (resolve, reject) {
      const timer = setTimeout(function () { reject(new Error('timeout')); }, ms);
      promise.then(function (value) {
        clearTimeout(timer);
        resolve(value);
      }, function (err) {
        clearTimeout(timer);
        reject(err);
      });
    });
  }

  async function fetchJson(url, ms) {
    const res = await withTimeout(fetch(url, { cache: 'no-store' }), ms || 8000);
    if (!res || !res.ok) throw new Error('http');
    return res.json();
  }

  async function readLocalVersion() {
    try {
      const data = await fetchJson('live-version.json', 4000);
      return {
        webVersion: data && data.webVersion ? String(data.webVersion) : '1.0.0',
        minNativeVersion: data && data.minNativeVersion ? String(data.minNativeVersion) : '1.0.0'
      };
    } catch (e) {
      return { webVersion: '1.0.0', minNativeVersion: '1.0.0' };
    }
  }

  function showBanner(text, actionLabel, onAction) {
    const banner = document.getElementById('update-banner');
    if (!banner) return;
    banner.hidden = false;
    banner.querySelector('[data-update-text]').textContent = text;
    const btn = banner.querySelector('[data-update-action]');
    btn.textContent = actionLabel;
    btn.onclick = function () {
      banner.hidden = true;
      if (onAction) onAction();
    };
    banner.querySelector('[data-update-dismiss]').onclick = function () {
      banner.hidden = true;
    };
  }

  function hideBanner() {
    const banner = document.getElementById('update-banner');
    if (banner) banner.hidden = true;
  }

  function showStoreModal(onLater) {
    const modal = document.getElementById('store-update');
    if (!modal) return;
    modal.hidden = false;
    modal.querySelector('[data-store-update]').onclick = async function () {
      modal.hidden = true;
      try {
        const plugin = nativePlugin();
        if (plugin && plugin.openUrl) await plugin.openUrl({ url: Core.APP_STORE_URL });
        else window.open(Core.APP_STORE_URL, '_blank');
      } catch (e) {}
    };
    modal.querySelector('[data-store-later]').onclick = function () {
      modal.hidden = true;
      if (onLater) onLater();
    };
  }

  async function applyReload() {
    const plugin = nativePlugin();
    if (!plugin || !plugin.applyPending) return;
    try { await plugin.applyPending(); } catch (e) {}
  }

  function maybeShowReload() {
    if (pendingStoreVersion && onTitleScreen()) {
      const version = pendingStoreVersion;
      pendingStoreVersion = '';
      showStoreModal(function () {
        const state = Core.readJson(localStorage, STORE_KEY, {});
        Core.writeJson(localStorage, STORE_KEY, {
          lastCheck: state.lastCheck || Date.now(),
          dismissedVersion: version
        });
      });
      return;
    }
    if (!pendingReload) return;
    if (!onTitleScreen()) return;
    showBanner('New update ready', 'Reload', function () {
      pendingReload = false;
      applyReload();
    });
  }

  async function checkLiveUpdate(info, local, force) {
    const plugin = nativePlugin();
    if (!plugin || !plugin.downloadBundle) return;
    const state = Core.readJson(localStorage, OTA_KEY, {});
    if (!force && !Core.shouldCheckNow(state.lastCheck, Date.now(), Core.OTA_CHECK_MS)) return;
    let manifestRaw;
    try {
      manifestRaw = await fetchJson(Core.MANIFEST_URL, 8000);
    } catch (e) {
      return;
    }
    const parsed = Core.parseManifest(manifestRaw);
    Core.writeJson(localStorage, OTA_KEY, { lastCheck: Date.now() });
    const decision = Core.shouldOfferLiveUpdate({
      native: true,
      manifest: parsed,
      currentWebVersion: (info && info.webVersion) || local.webVersion,
      nativeVersion: (info && info.nativeVersion) || local.minNativeVersion,
      rejectedVersion: info && info.rejectedVersion
    });
    if (!decision.offer) return;
    try {
      const staged = await plugin.downloadBundle({
        url: decision.manifest.url,
        sha256: decision.manifest.sha256,
        version: decision.manifest.webVersion
      });
      if (!staged || !staged.path) return;
      if (plugin.persistPending) await plugin.persistPending();
      pendingReload = true;
      maybeShowReload();
    } catch (e) {}
  }

  async function checkStoreUpdate(info, manifest) {
    if (platformName(info) !== 'ios') return;
    const state = Core.readJson(localStorage, STORE_KEY, {});
    if (!Core.shouldCheckNow(state.lastCheck, Date.now(), Core.STORE_CHECK_MS)) return;
    let itunes = { ok: false };
    try {
      itunes = Core.parseItunesLookup(await fetchJson(Core.LOOKUP_URL, 8000));
    } catch (e) {
      itunes = { ok: false };
    }
    const storeVersion = Core.pickStoreVersion(itunes, manifest);
    Core.writeJson(localStorage, STORE_KEY, {
      lastCheck: Date.now(),
      dismissedVersion: state.dismissedVersion || ''
    });
    const decision = Core.shouldShowStorePrompt({
      native: true,
      platform: 'ios',
      storeVersion: storeVersion,
      nativeVersion: info && info.nativeVersion,
      dismissedVersion: state.dismissedVersion
    });
    if (!decision.show) return;
    pendingStoreVersion = decision.storeVersion;
    maybeShowReload();
  }

  async function runChecks(force) {
    if (!isNative() || checking) return;
    checking = true;
    try {
      const plugin = nativePlugin();
      if (!plugin || !plugin.getInfo) return;
      let info = {};
      try { info = await plugin.getInfo(); } catch (e) { return; }
      const local = await readLocalVersion();
      let manifest = null;
      try { manifest = Core.parseManifest(await fetchJson(Core.MANIFEST_URL, 8000)); } catch (e) { manifest = { ok: false }; }
      await checkStoreUpdate(info, manifest);
      await checkLiveUpdate(info, local, force);
    } catch (e) {
    } finally {
      checking = false;
    }
  }

  function watchScreen() {
    const obs = new MutationObserver(function () { maybeShowReload(); });
    obs.observe(document.body, { attributes: true, attributeFilter: ['data-screen'] });
    const overlay = document.getElementById('overlay');
    if (overlay) obs.observe(overlay, { attributes: true, attributeFilter: ['hidden'] });
  }

  async function notifyReady() {
    const plugin = nativePlugin();
    if (!plugin || !plugin.notifyReady) return;
    try { await plugin.notifyReady(); } catch (e) {}
  }

  function start() {
    if (started) return;
    started = true;
    if (!isNative()) return;
    watchScreen();
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') runChecks(false);
    });
    window.addEventListener('pageshow', function () { runChecks(false); });
    runChecks(true);
  }

  window.LuminaUpdates = {
    start: start,
    notifyReady: notifyReady,
    hideBanner: hideBanner
  };
})();
