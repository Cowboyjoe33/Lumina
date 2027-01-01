import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const Core = require('../www/ads-core.js');
const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');

function memStore() {
  return {
    data: {},
    getItem(key) { return this.data[key] || null; },
    setItem(key, value) { this.data[key] = String(value); }
  };
}

const ready = {
  pluginAvailable: true,
  tutorialDone: true,
  launchCount: 2,
  lastAdAt: 0,
  now: 1_000_000,
  inGameplay: false
};

test('ads stay off without the native plugin, during play, tutorial, or first launch', () => {
  assert.equal(Core.shouldShowGlowAd({
    ...ready,
    pluginAvailable: false,
    gardensCleared: 10,
    glowCompletions: 10
  }).reason, 'no-plugin');
  assert.equal(Core.shouldShowGlowAd({
    ...ready,
    inGameplay: true,
    gardensCleared: 10,
    glowCompletions: 10
  }).reason, 'gameplay');
  assert.equal(Core.shouldShowGlowAd({
    ...ready,
    tutorialDone: false,
    gardensCleared: 10,
    glowCompletions: 10
  }).reason, 'tutorial');
  assert.equal(Core.shouldShowGlowAd({
    ...ready,
    launchCount: 1,
    gardensCleared: 10,
    glowCompletions: 10
  }).reason, 'first-launch');
});

test('Glow Match waits until garden 10, then shows every 5th completion', () => {
  assert.equal(Core.shouldShowGlowAd({
    ...ready,
    gardensCleared: 9,
    glowCompletions: 10
  }).reason, 'too-early');
  assert.equal(Core.shouldShowGlowAd({
    ...ready,
    gardensCleared: 10,
    glowCompletions: 9
  }).reason, 'interval');
  assert.equal(Core.shouldShowGlowAd({
    ...ready,
    gardensCleared: 10,
    glowCompletions: 10
  }).show, true);
  assert.equal(Core.shouldShowGlowAd({
    ...ready,
    gardensCleared: 14,
    glowCompletions: 14
  }).reason, 'interval');
  assert.equal(Core.shouldShowGlowAd({
    ...ready,
    gardensCleared: 15,
    glowCompletions: 15
  }).show, true);
});

test('Stone Stack shows at most every 3rd finished round', () => {
  assert.equal(Core.shouldShowStackAd({ ...ready, stackRounds: 2 }).reason, 'interval');
  assert.equal(Core.shouldShowStackAd({ ...ready, stackRounds: 3 }).show, true);
  assert.equal(Core.shouldShowStackAd({ ...ready, stackRounds: 4 }).reason, 'interval');
  assert.equal(Core.shouldShowStackAd({ ...ready, stackRounds: 6 }).show, true);
});

test('a 3 minute gap blocks the next interstitial', () => {
  const lastAdAt = 1_000_000;
  assert.equal(Core.shouldShowGlowAd({
    ...ready,
    lastAdAt,
    now: lastAdAt + Core.defaultConfig().minMsBetweenAds - 1,
    gardensCleared: 15,
    glowCompletions: 15
  }).reason, 'cooldown');
  assert.equal(Core.shouldShowGlowAd({
    ...ready,
    lastAdAt,
    now: lastAdAt + Core.defaultConfig().minMsBetweenAds,
    gardensCleared: 15,
    glowCompletions: 15
  }).show, true);
});

test('frequency numbers can be tuned from config', () => {
  const config = {
    glowMatchMinGardensCleared: 4,
    glowMatchEveryNthCompletion: 2,
    stoneStackEveryNthRound: 2,
    minMsBetweenAds: 1000,
    skipFirstLaunch: false
  };
  assert.equal(Core.shouldShowGlowAd({
    ...ready,
    launchCount: 1,
    config,
    gardensCleared: 4,
    glowCompletions: 4
  }).show, true);
  assert.equal(Core.shouldShowStackAd({
    ...ready,
    config,
    stackRounds: 2
  }).show, true);
});

test('state helpers count launches, clears, and rounds', () => {
  const store = memStore();
  assert.equal(Core.noteLaunch(store).launchCount, 1);
  assert.equal(Core.noteLaunch(store).launchCount, 2);
  assert.equal(Core.noteGlowClear(store).glowCompletions, 1);
  assert.equal(Core.noteStackRound(store).stackRounds, 1);
  Core.noteAdShown(store, 50);
  assert.equal(Core.readState(store).lastAdAt, 50);
  store.data[Core.STATE_KEY] = '{bad';
  assert.deepEqual(Core.readState(store), Core.emptyState());
});

test('release iOS uses production IDs, while debug, Android, and test-device mode stay on samples', () => {
  const config = {
    useTestIds: false,
    testDeviceMode: false,
    test: {
      iosAppId: 'test-ios-app',
      androidAppId: 'test-android-app',
      iosInterstitial: 'test-ios-unit',
      androidInterstitial: 'test-android-unit'
    },
    production: {
      iosAppId: 'real-ios-app',
      androidAppId: '',
      iosInterstitial: 'real-ios-unit',
      androidInterstitial: ''
    }
  };
  assert.equal(Core.pickIds(config, 'ios', { debug: false }).interstitial, 'real-ios-unit');
  assert.equal(Core.pickIds(config, 'ios', { debug: false }).useTestIds, false);
  assert.equal(Core.pickIds(config, 'ios', { debug: true }).interstitial, 'test-ios-unit');
  assert.equal(Core.pickIds(config, 'ios', { debug: false, testDeviceMode: true }).interstitial, 'test-ios-unit');
  assert.equal(Core.pickIds(config, 'android', { debug: false }).interstitial, 'test-android-unit');
  assert.equal(Core.pickIds(config, 'android', { debug: false }).appId, 'test-android-app');
  config.useTestIds = true;
  assert.equal(Core.pickIds(config, 'ios', { debug: false }).interstitial, 'test-ios-unit');
});

test('checked-in config carries the real iOS IDs and keeps Android on samples', () => {
  const src = readFileSync(join(root, 'www', 'ads-config.js'), 'utf8');
  assert.match(src, /ca-app-pub-4214845276635360~7249231054/);
  assert.match(src, /ca-app-pub-4214845276635360\/2215562077/);
  assert.match(src, /pub-4214845276635360/);
  assert.match(src, /androidAppId: ''/);
  assert.match(src, /androidInterstitial: ''/);
  const adsTxt = readFileSync(join(root, 'www', 'app-ads.txt'), 'utf8');
  assert.equal(adsTxt.trim(), 'google.com, pub-4214845276635360, DIRECT, f08c47fec0942fa0');
});

test('declined tracking or missing consent asks for non-personalized ads', () => {
  assert.equal(Core.wantsNonPersonalized('denied', 'OBTAINED'), true);
  assert.equal(Core.wantsNonPersonalized('restricted', 'NOT_REQUIRED'), true);
  assert.equal(Core.wantsNonPersonalized('authorized', 'REQUIRED'), true);
  assert.equal(Core.wantsNonPersonalized('authorized', 'OBTAINED'), false);
  assert.equal(Core.wantsNonPersonalized('authorized', 'NOT_REQUIRED'), false);
});

test('game copy no longer claims the app has no ads', () => {
  const index = readFileSync(join(root, 'www', 'index.html'), 'utf8');
  const privacy = readFileSync(join(root, 'www', 'privacy.html'), 'utf8');
  const listing = readFileSync(join(root, 'STORE_LISTING.md'), 'utf8');
  const store = readFileSync(join(root, 'store-assets', 'app-store-text-1.2.0.md'), 'utf8');
  for (const text of [index, privacy, listing, store]) {
    assert.equal(/there are no ads/i.test(text), false);
    assert.equal(/has no ads/i.test(text), false);
    assert.equal(/with no ads/i.test(text), false);
    assert.equal(/it has no ads/i.test(text), false);
  }
  assert.match(privacy, /Google AdMob/);
  assert.match(index, /ads-config\.js/);
  assert.match(index, /LuminaAds/);
});
