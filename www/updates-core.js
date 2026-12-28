/* Lumina update helpers. Used by the game and by unit tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LuminaUpdatesCore = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const MANIFEST_URL = 'https://cowboyjoe33.github.io/Lumina/live/manifest.json';
  const BUNDLE_PREFIX = 'https://cowboyjoe33.github.io/Lumina/';
  const LOOKUP_URL = 'https://itunes.apple.com/lookup?bundleId=com.loadlink.lumina';
  const APP_STORE_URL = 'https://apps.apple.com/us/app/id6848709779';
  const BUNDLE_ID = 'com.loadlink.lumina';
  const APPLE_ID = '6848709779';
  const STORE_CHECK_MS = 12 * 60 * 60 * 1000;
  const OTA_CHECK_MS = 15 * 60 * 1000;
  const SHA256_RE = /^[a-f0-9]{64}$/;

  function parseVersion(value) {
    if (value == null) return null;
    const text = String(value).trim();
    if (!text) return null;
    const parts = text.split('.');
    const nums = [];
    for (let i = 0; i < parts.length; i++) {
      if (!/^\d+$/.test(parts[i])) return null;
      nums.push(Number(parts[i]));
    }
    return nums.length ? nums : null;
  }

  function compareVersions(a, b) {
    const left = parseVersion(a);
    const right = parseVersion(b);
    if (!left || !right) return 0;
    const len = Math.max(left.length, right.length);
    for (let i = 0; i < len; i++) {
      const l = left[i] || 0;
      const r = right[i] || 0;
      if (l > r) return 1;
      if (l < r) return -1;
    }
    return 0;
  }

  function isNewerVersion(candidate, current) {
    return compareVersions(candidate, current) > 0;
  }

  function isAllowedBundleUrl(url) {
    if (typeof url !== 'string') return false;
    if (url.indexOf(BUNDLE_PREFIX) !== 0) return false;
    if (url.indexOf('..') !== -1) return false;
    if (url.indexOf(' ') !== -1) return false;
    return url.length > BUNDLE_PREFIX.length;
  }

  function parseManifest(raw) {
    let data = raw;
    if (typeof raw === 'string') {
      try { data = JSON.parse(raw); } catch (e) { return { ok: false, error: 'invalid-json' }; }
    }
    if (!data || typeof data !== 'object') return { ok: false, error: 'invalid-manifest' };
    const webVersion = data.webVersion != null ? String(data.webVersion).trim() : '';
    const minNativeVersion = data.minNativeVersion != null ? String(data.minNativeVersion).trim() : '0.0.0';
    const url = data.url != null ? String(data.url).trim() : '';
    const sha256 = data.sha256 != null ? String(data.sha256).trim().toLowerCase() : '';
    if (!parseVersion(webVersion)) return { ok: false, error: 'bad-web-version' };
    if (!parseVersion(minNativeVersion)) return { ok: false, error: 'bad-min-native-version' };
    if (!isAllowedBundleUrl(url)) return { ok: false, error: 'bad-url' };
    if (!SHA256_RE.test(sha256)) return { ok: false, error: 'bad-sha256' };
    const storeVersion = data.storeVersion != null && parseVersion(data.storeVersion)
      ? String(data.storeVersion).trim()
      : '';
    return {
      ok: true,
      manifest: {
        schema: Number(data.schema) || 1,
        webVersion: webVersion,
        minNativeVersion: minNativeVersion,
        url: url,
        sha256: sha256,
        storeVersion: storeVersion,
        appStoreUrl: APP_STORE_URL,
        bundleId: BUNDLE_ID,
        appleId: APPLE_ID
      }
    };
  }

  function parseItunesLookup(raw) {
    let data = raw;
    if (typeof raw === 'string') {
      try { data = JSON.parse(raw); } catch (e) { return { ok: false, error: 'invalid-json' }; }
    }
    if (!data || typeof data !== 'object' || !Array.isArray(data.results) || !data.results.length) {
      return { ok: false, error: 'empty-lookup' };
    }
    const row = data.results[0] || {};
    if (row.bundleId && row.bundleId !== BUNDLE_ID) return { ok: false, error: 'wrong-bundle' };
    if (row.trackId && String(row.trackId) !== APPLE_ID) return { ok: false, error: 'wrong-id' };
    const version = row.version != null ? String(row.version).trim() : '';
    if (!parseVersion(version)) return { ok: false, error: 'bad-store-version' };
    return {
      ok: true,
      version: version,
      url: APP_STORE_URL
    };
  }

  function shouldOfferLiveUpdate(opts) {
    const options = opts || {};
    if (!options.native) return { offer: false, reason: 'not-native' };
    const parsed = options.manifest && options.manifest.ok === true
      ? options.manifest
      : parseManifest(options.manifest);
    if (!parsed.ok) return { offer: false, reason: parsed.error || 'bad-manifest' };
    const manifest = parsed.manifest;
    if (options.rejectedVersion && compareVersions(manifest.webVersion, options.rejectedVersion) === 0) {
      return { offer: false, reason: 'rejected' };
    }
    if (!isNewerVersion(manifest.webVersion, options.currentWebVersion || '0.0.0')) {
      return { offer: false, reason: 'up-to-date' };
    }
    if (isNewerVersion(manifest.minNativeVersion, options.nativeVersion || '0.0.0')) {
      return { offer: false, reason: 'needs-native' };
    }
    return { offer: true, reason: 'newer-web', manifest: manifest };
  }

  function pickStoreVersion(itunesResult, manifest) {
    if (itunesResult && itunesResult.ok && itunesResult.version) return itunesResult.version;
    const parsed = manifest && manifest.ok === true ? manifest : parseManifest(manifest);
    if (parsed.ok && parsed.manifest.storeVersion) return parsed.manifest.storeVersion;
    return '';
  }

  function shouldShowStorePrompt(opts) {
    const options = opts || {};
    if (!options.native) return { show: false, reason: 'not-native' };
    if (options.platform && options.platform !== 'ios') return { show: false, reason: 'not-ios' };
    const storeVersion = options.storeVersion ? String(options.storeVersion) : '';
    const nativeVersion = options.nativeVersion ? String(options.nativeVersion) : '';
    if (!parseVersion(storeVersion) || !parseVersion(nativeVersion)) {
      return { show: false, reason: 'missing-version' };
    }
    if (!isNewerVersion(storeVersion, nativeVersion)) {
      return { show: false, reason: 'up-to-date' };
    }
    if (options.dismissedVersion && compareVersions(storeVersion, options.dismissedVersion) === 0) {
      return { show: false, reason: 'dismissed' };
    }
    return { show: true, reason: 'newer-store', storeVersion: storeVersion };
  }

  function shouldCheckNow(lastCheck, now, intervalMs) {
    const last = Number(lastCheck) || 0;
    const current = Number(now) || 0;
    const wait = Number(intervalMs) || 0;
    if (!last) return true;
    return current - last >= wait;
  }

  function readJson(storage, key, fallback) {
    try {
      const raw = storage && storage.getItem ? storage.getItem(key) : null;
      if (!raw) return fallback;
      const data = JSON.parse(raw);
      return data && typeof data === 'object' ? data : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(storage, key, value) {
    try {
      if (storage && storage.setItem) storage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  return {
    MANIFEST_URL: MANIFEST_URL,
    BUNDLE_PREFIX: BUNDLE_PREFIX,
    LOOKUP_URL: LOOKUP_URL,
    APP_STORE_URL: APP_STORE_URL,
    BUNDLE_ID: BUNDLE_ID,
    APPLE_ID: APPLE_ID,
    STORE_CHECK_MS: STORE_CHECK_MS,
    OTA_CHECK_MS: OTA_CHECK_MS,
    parseVersion: parseVersion,
    compareVersions: compareVersions,
    isNewerVersion: isNewerVersion,
    isAllowedBundleUrl: isAllowedBundleUrl,
    parseManifest: parseManifest,
    parseItunesLookup: parseItunesLookup,
    shouldOfferLiveUpdate: shouldOfferLiveUpdate,
    pickStoreVersion: pickStoreVersion,
    shouldShowStorePrompt: shouldShowStorePrompt,
    shouldCheckNow: shouldCheckNow,
    readJson: readJson,
    writeJson: writeJson
  };
});
