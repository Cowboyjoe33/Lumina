/* Starlight Glow Match interstitials. Safe in a browser and on 1.1.x phones
 * that do not have the native AdMob plugin: every call becomes a no-op. */
(function () {
  const Core = window.LuminaAdsCore;
  const Config = window.LuminaAdsConfig;
  if (!Core) return;

  let started = false;
  let initializing = null;
  let ready = false;
  let prepared = false;
  let showing = false;
  let npa = false;
  let consentStatus = '';
  let privacyOptionsRequired = false;
  /* Stay on Google test IDs until native code reports a release build. */
  let debugBuild = true;
  let launchState = Core.readState(safeStorage());

  function safeStorage() {
    try { return window.localStorage; } catch (e) { return null; }
  }

  function plugins() {
    return (window.Capacitor && window.Capacitor.Plugins) || {};
  }

  function nativePlugin() {
    return plugins().AdMob || null;
  }

  function isNative() {
    try {
      return !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
    } catch (e) {
      return false;
    }
  }

  function platformName() {
    try {
      if (window.Capacitor && window.Capacitor.getPlatform) return window.Capacitor.getPlatform();
    } catch (e) {}
    return '';
  }

  function tutorialDone() {
    try {
      return !!(window.__luminaAdsHooks && window.__luminaAdsHooks.tutorialDone && window.__luminaAdsHooks.tutorialDone());
    } catch (e) {
      return false;
    }
  }

  function gardensCleared() {
    try {
      if (window.__luminaAdsHooks && window.__luminaAdsHooks.gardensCleared) {
        return Number(window.__luminaAdsHooks.gardensCleared()) || 0;
      }
    } catch (e) {}
    return 0;
  }

  function inGameplay() {
    try {
      return !!(window.__luminaAdsHooks && window.__luminaAdsHooks.inGameplay && window.__luminaAdsHooks.inGameplay());
    } catch (e) {
      return false;
    }
  }

  function ids() {
    return Core.pickIds(Config || {}, platformName() === 'ios' ? 'ios' : 'android', {
      debug: debugBuild,
      testDeviceMode: !!(Config && Config.testDeviceMode)
    });
  }

  async function readNativeBuildKind() {
    const updates = plugins().LuminaUpdates;
    if (!updates || !updates.getInfo) {
      debugBuild = true;
      return;
    }
    try {
      const info = await updates.getInfo();
      debugBuild = !(info && info.debug === false);
    } catch (e) {
      debugBuild = true;
    }
  }

  function context() {
    launchState = Core.readState(safeStorage());
    return {
      pluginAvailable: !!(isNative() && nativePlugin()),
      inGameplay: inGameplay(),
      tutorialDone: tutorialDone(),
      launchCount: launchState.launchCount,
      lastAdAt: launchState.lastAdAt,
      now: Date.now(),
      gardensCleared: gardensCleared(),
      glowCompletions: launchState.glowCompletions,
      stackRounds: launchState.stackRounds,
      config: Config
    };
  }

  async function runConsentAndInit() {
    const AdMob = nativePlugin();
    if (!AdMob) return false;
    await readNativeBuildKind();
    try {
      if (AdMob.requestConsentInfo) {
        let info = await AdMob.requestConsentInfo();
        consentStatus = info && info.status ? String(info.status) : '';
        privacyOptionsRequired = !!(info && String(info.privacyOptionsRequirementStatus) === 'REQUIRED');
        if (info && info.isConsentFormAvailable && consentStatus === 'REQUIRED' && AdMob.showConsentForm) {
          info = await AdMob.showConsentForm();
          consentStatus = info && info.status ? String(info.status) : consentStatus;
          privacyOptionsRequired = !!(info && String(info.privacyOptionsRequirementStatus) === 'REQUIRED');
        }
        if (info && info.canRequestAds === false) {
          ready = false;
          return false;
        }
      }
    } catch (e) {
      /* Consent can fail offline or before AdMob messages exist. Keep playing. */
    }

    try {
      if (platformName() === 'ios' && AdMob.trackingAuthorizationStatus && AdMob.requestTrackingAuthorization) {
        const tracking = await AdMob.trackingAuthorizationStatus();
        const status = tracking && tracking.status ? String(tracking.status) : '';
        if (status === 'notDetermined') await AdMob.requestTrackingAuthorization();
        const after = await AdMob.trackingAuthorizationStatus();
        npa = Core.wantsNonPersonalized(after && after.status, consentStatus);
      } else {
        npa = Core.wantsNonPersonalized('authorized', consentStatus);
      }
    } catch (e) {
      npa = true;
    }

    try {
      await AdMob.initialize({
        initializeForTesting: ids().useTestIds,
        tagForChildDirectedTreatment: !!(Config && Config.tagForChildDirectedTreatment),
        tagForUnderAgeOfConsent: !!(Config && Config.tagForUnderAgeOfConsent),
        maxAdContentRating: (Config && Config.maxAdContentRating) || 'ParentalGuidance'
      });
      ready = true;
      prepareNext();
      refreshPrivacyButton();
      return true;
    } catch (e) {
      ready = false;
      return false;
    }
  }

  function ensureReady() {
    if (!isNative() || !nativePlugin()) return Promise.resolve(false);
    if (ready) return Promise.resolve(true);
    if (!tutorialDone()) return Promise.resolve(false);
    if (!initializing) {
      initializing = runConsentAndInit().finally(function () {
        initializing = null;
      });
    }
    return initializing;
  }

  async function prepareNext() {
    const AdMob = nativePlugin();
    const unit = ids().interstitial;
    if (!AdMob || !AdMob.prepareInterstitial || !unit || !ready) return;
    try {
      await AdMob.prepareInterstitial({
        adId: unit,
        isTesting: ids().useTestIds,
        npa: npa,
        immersiveMode: true
      });
      prepared = true;
    } catch (e) {
      prepared = false;
    }
  }

  function waitForDismiss(AdMob) {
    return new Promise(function (resolve) {
      let done = false;
      const finish = function () {
        if (done) return;
        done = true;
        resolve();
      };
      const timer = setTimeout(finish, 120000);
      const onDone = function () {
        clearTimeout(timer);
        finish();
      };
      try {
        if (AdMob.addListener) {
          AdMob.addListener('interstitialAdDismissed', onDone);
          AdMob.addListener('interstitialAdFailedToShow', onDone);
        }
      } catch (e) {}
    });
  }

  async function showNow() {
    const AdMob = nativePlugin();
    if (!AdMob || !AdMob.showInterstitial || showing) return false;
    showing = true;
    try {
      if (!prepared) await prepareNext();
      if (!prepared) return false;
      const dismissed = waitForDismiss(AdMob);
      await AdMob.showInterstitial();
      Core.noteAdShown(safeStorage(), Date.now());
      await dismissed;
      prepared = false;
      prepareNext();
      return true;
    } catch (e) {
      prepared = false;
      prepareNext();
      return false;
    } finally {
      showing = false;
    }
  }

  async function maybeShow(kind) {
    try {
      if (!isNative() || !nativePlugin()) return false;
      await ensureReady();
      if (!ready) return false;
      const ctx = context();
      const decision = kind === 'stack' ? Core.shouldShowStackAd(ctx) : Core.shouldShowGlowAd(ctx);
      if (!decision.show) return false;
      return await showNow();
    } catch (e) {
      return false;
    }
  }

  function refreshPrivacyButton() {
    const row = document.getElementById('ad-privacy-row');
    if (!row) return;
    row.hidden = !(privacyOptionsRequired && nativePlugin());
  }

  async function openPrivacyOptions() {
    const AdMob = nativePlugin();
    if (!AdMob || !AdMob.showPrivacyOptionsForm) return;
    try {
      const info = await AdMob.showPrivacyOptionsForm();
      if (info) {
        consentStatus = info.status ? String(info.status) : consentStatus;
        privacyOptionsRequired = String(info.privacyOptionsRequirementStatus) === 'REQUIRED';
        npa = Core.wantsNonPersonalized(npa ? 'denied' : 'authorized', consentStatus);
      }
      refreshPrivacyButton();
    } catch (e) {}
  }

  function start() {
    if (started) return;
    started = true;
    launchState = Core.noteLaunch(safeStorage());
    if (!isNative() || !nativePlugin()) return;
    if (tutorialDone()) ensureReady();
  }

  function afterTutorial() {
    if (!isNative() || !nativePlugin()) return;
    ensureReady();
  }

  window.LuminaAds = {
    start: start,
    afterTutorial: afterTutorial,
    noteGlowClear: function () { Core.noteGlowClear(safeStorage()); },
    noteStackRound: function () { Core.noteStackRound(safeStorage()); },
    maybeShow: maybeShow,
    openPrivacyOptions: openPrivacyOptions,
    refreshPrivacyButton: refreshPrivacyButton,
    pluginAvailable: function () { return !!(isNative() && nativePlugin()); }
  };
})();
