/* Starlight Glow Match ad settings.
 *
 * Frequency lives here. AdMob IDs live here too. Native app IDs also have
 * to match the phone project:
 *   ios Debug   Info.plist / ADMOB_APP_ID  Google test app ID
 *   ios Release Info.plist / ADMOB_APP_ID  production iOS app ID
 *   android     strings.xml admob_app_id   Google test app ID until an
 *                                          Android AdMob app exists
 *
 * Release iPhone builds use the production iOS IDs below. Debug builds,
 * development installs, Android builds, and test-device mode keep Google's
 * sample IDs so nobody clicks a real ad owned by this AdMob account.
 *
 * Android production fields stay empty until that AdMob app exists.
 * A web live update can change interstitial unit IDs. Native app IDs still
 * need a new store build.
 */
(function (root) {
  const TEST = {
    iosAppId: 'ca-app-pub-3940256099942544~1458002511',
    androidAppId: 'ca-app-pub-3940256099942544~3347511713',
    iosInterstitial: 'ca-app-pub-3940256099942544/4411468910',
    androidInterstitial: 'ca-app-pub-3940256099942544/1033173712'
  };

  const PRODUCTION = {
    iosAppId: 'ca-app-pub-4214845276635360~7249231054',
    iosInterstitial: 'ca-app-pub-4214845276635360/2215562077',
    /* No Android AdMob app yet. Leave these empty to keep Google test IDs. */
    androidAppId: '',
    androidInterstitial: '',
    publisherId: 'pub-4214845276635360'
  };

  root.LuminaAdsConfig = {
    /* Set true only while forcing sample ads on a release build. */
    useTestIds: false,
    /* Set true on a registered AdMob test device. Debug builds already
     * force test IDs without this flag. */
    testDeviceMode: false,
    test: TEST,
    production: PRODUCTION,

    /* Glow Match: no interstitial until this many gardens have been cleared.
     * After that, try one after every Nth completed garden (replays count). */
    glowMatchMinGardensCleared: 10,
    glowMatchEveryNthCompletion: 5,

    /* Stone Stack: try one after every Nth finished round. Never mid-round. */
    stoneStackEveryNthRound: 3,

    /* Shared gap between any two interstitials. */
    minMsBetweenAds: 3 * 60 * 1000,

    /* First open of this install never shows an interstitial. */
    skipFirstLaunch: true,

    /* General-audience puzzle. Not child-directed. Cap creatives at PG. */
    tagForChildDirectedTreatment: false,
    tagForUnderAgeOfConsent: false,
    maxAdContentRating: 'ParentalGuidance'
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
