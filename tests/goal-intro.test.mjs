import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'www/index.html'), 'utf8');
const ads = fs.readFileSync(path.join(root, 'www/ads-config.js'), 'utf8');

test('Glow Match level intro shows goals, then flies them to the header chips', () => {
  assert.match(html, /id="goal-intro"/);
  assert.match(html, /function showGoalIntro\(/);
  assert.match(html, /function flyGoalIntroCards\(/);
  assert.match(html, /function skipGoalIntro\(/);
  assert.match(html, /M\.phase = 'intro'/);
  assert.match(html, /showGoalIntro\(beginLevelPlay\)/);
  assert.match(html, /1500 \+ 220/);
  assert.match(html, /Tap to skip/);
});

test('goal intro can be skipped, respects reduced motion, and skipIntro still bypasses it', () => {
  assert.match(html, /overlay\.onpointerdown/);
  assert.match(html, /prefers-reduced-motion: reduce/);
  assert.match(html, /function reducedMotion\(/);
  assert.match(html, /if \(skipIntro\) beginLevelPlay\(\);/);
  assert.match(html, /startLevel\(index, \{ skipIntro: true \}\)/);
});

test('goal intro does not change ad rules', () => {
  assert.match(ads, /Glow Match: no interstitial until this many gardens have been cleared/);
  assert.doesNotMatch(html, /noteGlowClear\(\).*showGoalIntro|showGoalIntro[\s\S]{0,80}noteGlowClear/);
});
