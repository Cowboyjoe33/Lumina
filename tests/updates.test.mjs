import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import { inflateRawSync } from 'node:zlib';

const require = createRequire(import.meta.url);
const Core = require('../www/updates-core.js');

test('compareVersions orders dotted numbers', () => {
  assert.equal(Core.compareVersions('1.0.0', '1.0.0'), 0);
  assert.equal(Core.compareVersions('1.0.1', '1.0.0'), 1);
  assert.equal(Core.compareVersions('1.0', '1.0.0'), 0);
  assert.equal(Core.compareVersions('1.2.0', '1.10.0'), -1);
  assert.equal(Core.compareVersions('2.0.0', '1.9.9'), 1);
  assert.equal(Core.isNewerVersion('1.0.1', '1.0.0'), true);
  assert.equal(Core.isNewerVersion('1.0.0', '1.0.0'), false);
});

test('compareVersions treats bad input as equal so a bad check cannot force an update', () => {
  assert.equal(Core.compareVersions('nope', '1.0.0'), 0);
  assert.equal(Core.compareVersions('1.0.0', ''), 0);
  assert.equal(Core.parseVersion('1.0.a'), null);
});

test('parseManifest accepts a hosted live bundle and rejects unsafe ones', () => {
  const good = Core.parseManifest({
    webVersion: '1.0.1',
    minNativeVersion: '1.0.0',
    url: 'https://cowboyjoe33.github.io/Lumina/live/www.zip',
    sha256: 'a'.repeat(64),
    storeVersion: '1.0.0'
  });
  assert.equal(good.ok, true);
  assert.equal(good.manifest.webVersion, '1.0.1');
  assert.equal(good.manifest.appStoreUrl, Core.APP_STORE_URL);

  assert.equal(Core.parseManifest('not-json').ok, false);
  assert.equal(Core.parseManifest({ webVersion: '1.0.1' }).ok, false);
  assert.equal(Core.parseManifest({
    webVersion: '1.0.1',
    url: 'https://evil.example/www.zip',
    sha256: 'a'.repeat(64)
  }).error, 'bad-url');
  assert.equal(Core.parseManifest({
    webVersion: '1.0.1',
    url: 'https://cowboyjoe33.github.io/Lumina/../secret.zip',
    sha256: 'a'.repeat(64)
  }).ok, false);
  assert.equal(Core.parseManifest({
    webVersion: '1.0.1',
    url: 'https://cowboyjoe33.github.io/Lumina/live/www.zip',
    sha256: 'xyz'
  }).error, 'bad-sha256');
});

test('parseItunesLookup reads the public App Store version', () => {
  const parsed = Core.parseItunesLookup({
    resultCount: 1,
    results: [{ bundleId: 'com.loadlink.lumina', trackId: 6848709779, version: '1.2.0' }]
  });
  assert.equal(parsed.ok, true);
  assert.equal(parsed.version, '1.2.0');
  assert.equal(Core.parseItunesLookup({ results: [] }).ok, false);
  assert.equal(Core.parseItunesLookup({
    results: [{ bundleId: 'com.other.app', trackId: 6848709779, version: '9.0.0' }]
  }).ok, false);
});

test('a 1.2.0 live bundle is not offered to 1.1.x native apps', () => {
  const manifest = {
    webVersion: '1.2.0',
    minNativeVersion: '1.2.0',
    url: 'https://cowboyjoe33.github.io/Lumina/live/www.zip',
    sha256: 'd'.repeat(64)
  };
  assert.equal(Core.shouldOfferLiveUpdate({
    native: true,
    manifest,
    currentWebVersion: '1.1.1',
    nativeVersion: '1.1.1'
  }).reason, 'needs-native');
  assert.equal(Core.shouldOfferLiveUpdate({
    native: true,
    manifest,
    currentWebVersion: '1.1.1',
    nativeVersion: '1.2.0'
  }).offer, true);
});

test('live updates stay off in a browser and fall back when the bundle is not newer', () => {
  const manifest = {
    webVersion: '1.0.1',
    minNativeVersion: '1.0.0',
    url: 'https://cowboyjoe33.github.io/Lumina/live/www.zip',
    sha256: 'b'.repeat(64)
  };
  assert.equal(Core.shouldOfferLiveUpdate({
    native: false,
    manifest,
    currentWebVersion: '1.0.0',
    nativeVersion: '1.0.0'
  }).reason, 'not-native');
  assert.equal(Core.shouldOfferLiveUpdate({
    native: true,
    manifest,
    currentWebVersion: '1.0.1',
    nativeVersion: '1.0.0'
  }).reason, 'up-to-date');
  assert.equal(Core.shouldOfferLiveUpdate({
    native: true,
    manifest: { ...manifest, minNativeVersion: '1.1.0' },
    currentWebVersion: '1.0.0',
    nativeVersion: '1.0.0'
  }).reason, 'needs-native');
  assert.equal(Core.shouldOfferLiveUpdate({
    native: true,
    manifest,
    currentWebVersion: '1.0.0',
    nativeVersion: '1.0.0',
    rejectedVersion: '1.0.1'
  }).reason, 'rejected');
  assert.equal(Core.shouldOfferLiveUpdate({
    native: true,
    manifest,
    currentWebVersion: '1.0.0',
    nativeVersion: '1.0.0'
  }).offer, true);
});

test('store prompt is throttled, dismissible, and silent off iOS', () => {
  assert.equal(Core.shouldShowStorePrompt({
    native: false,
    platform: 'ios',
    storeVersion: '1.1.0',
    nativeVersion: '1.0.0'
  }).reason, 'not-native');
  assert.equal(Core.shouldShowStorePrompt({
    native: true,
    platform: 'android',
    storeVersion: '1.1.0',
    nativeVersion: '1.0.0'
  }).reason, 'not-ios');
  assert.equal(Core.shouldShowStorePrompt({
    native: true,
    platform: 'ios',
    storeVersion: '1.0.0',
    nativeVersion: '1.0.0'
  }).reason, 'up-to-date');
  assert.equal(Core.shouldShowStorePrompt({
    native: true,
    platform: 'ios',
    storeVersion: '1.1.0',
    nativeVersion: '1.0.0',
    dismissedVersion: '1.1.0'
  }).reason, 'dismissed');
  assert.equal(Core.shouldShowStorePrompt({
    native: true,
    platform: 'ios',
    storeVersion: '1.2.0',
    nativeVersion: '1.0.0',
    dismissedVersion: '1.1.0'
  }).show, true);
  assert.equal(Core.shouldCheckNow(0, 1000, Core.STORE_CHECK_MS), true);
  assert.equal(Core.shouldCheckNow(1000, 1000 + Core.STORE_CHECK_MS - 1, Core.STORE_CHECK_MS), false);
  assert.equal(Core.shouldCheckNow(1000, 1000 + Core.STORE_CHECK_MS, Core.STORE_CHECK_MS), true);
});

test('pickStoreVersion prefers iTunes and falls back to the hosted manifest', () => {
  const manifest = Core.parseManifest({
    webVersion: '1.0.0',
    url: 'https://cowboyjoe33.github.io/Lumina/live/www.zip',
    sha256: 'c'.repeat(64),
    storeVersion: '1.3.0'
  });
  assert.equal(Core.pickStoreVersion({ ok: true, version: '1.4.0' }, manifest), '1.4.0');
  assert.equal(Core.pickStoreVersion({ ok: false }, manifest), '1.3.0');
  assert.equal(Core.pickStoreVersion({ ok: false }, { ok: false }), '');
});

test('storage helpers survive missing or broken localStorage', () => {
  const mem = {
    data: {},
    getItem(key) { return this.data[key] || null; },
    setItem(key, value) { this.data[key] = String(value); }
  };
  Core.writeJson(mem, 'k', { dismissedVersion: '1.1.0' });
  assert.equal(Core.readJson(mem, 'k', {}).dismissedVersion, '1.1.0');
  mem.data.k = '{bad';
  assert.deepEqual(Core.readJson(mem, 'k', { ok: true }), { ok: true });
  assert.deepEqual(Core.readJson(null, 'k', { fallback: 1 }), { fallback: 1 });
});

function readZip(buf) {
  const files = {};
  let offset = 0;
  while (offset + 4 <= buf.length && buf.readUInt32LE(offset) === 0x04034b50) {
    const method = buf.readUInt16LE(offset + 8);
    const compSize = buf.readUInt32LE(offset + 18);
    const nameLen = buf.readUInt16LE(offset + 26);
    const extraLen = buf.readUInt16LE(offset + 28);
    const name = buf.slice(offset + 30, offset + 30 + nameLen).toString('utf8');
    const start = offset + 30 + nameLen + extraLen;
    const payload = buf.slice(start, start + compSize);
    files[name] = method === 0 ? payload : inflateRawSync(payload);
    offset = start + compSize;
  }
  return files;
}

test('pages build writes a zip and manifest the app can parse', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lumina-pages-'));
  try {
    const run = spawnSync(process.execPath, ['tools/build-pages.mjs', dir], {
      cwd: join(fileURLToPath(new URL('.', import.meta.url)), '..'),
      encoding: 'utf8'
    });
    assert.equal(run.status, 0, run.stderr || run.stdout);
    const manifest = JSON.parse(readFileSync(join(dir, 'live', 'manifest.json'), 'utf8'));
    const parsed = Core.parseManifest(manifest);
    assert.equal(parsed.ok, true, parsed.error);
    const zip = readFileSync(join(dir, 'live', 'www.zip'));
    assert.equal(createHash('sha256').update(zip).digest('hex'), manifest.sha256);
    const files = readZip(zip);
    assert.ok(files['index.html']);
    assert.ok(files['levels.js']);
    assert.ok(files['updates.js']);
    assert.ok(files['ads.js']);
    assert.ok(files['ads-core.js']);
    assert.ok(files['ads-config.js']);
    assert.ok(files['lives-core.js']);
    assert.ok(files['live-version.json']);
    assert.equal(JSON.parse(files['live-version.json'].toString('utf8')).minNativeVersion, '1.2.0');
    assert.equal(JSON.parse(files['live-version.json'].toString('utf8')).webVersion, manifest.webVersion);
    assert.ok(readFileSync(join(dir, 'index.html'), 'utf8').includes('Starlight Glow Match'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
