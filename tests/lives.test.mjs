import { createRequire } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const Lives = require('../www/lives-core.js');

test('new and old saves start with 3 lives and no banked progress', () => {
  assert.deepEqual(Lives.normalize(null), { stackLives: 3, lifeProgress: 0, lifeNotice: false });
  assert.deepEqual(Lives.normalize({}), { stackLives: 3, lifeProgress: 0, lifeNotice: false });
  assert.equal(Lives.normalize({ stackLives: 9 }).stackLives, 3);
  assert.equal(Lives.normalize({ stackLives: -2 }).stackLives, 0);
});

test('a finished Stone Stack round costs one life and stops at zero', () => {
  let state = Lives.normalize({});
  state = Lives.loseLife(state);
  assert.equal(state.stackLives, 2);
  state = Lives.loseLife(state);
  state = Lives.loseLife(state);
  assert.equal(state.stackLives, 0);
  assert.equal(Lives.canStartRound(state), false);
  state = Lives.loseLife(state);
  assert.equal(state.stackLives, 0);
});

test('five first-time Glow Match clears restore one life, capped at 3', () => {
  let state = Lives.loseLife(Lives.loseLife(Lives.normalize({})));
  assert.equal(state.stackLives, 1);
  for (let i = 0; i < 4; i++) {
    const step = Lives.noteFirstClear(state);
    assert.equal(step.earned, false);
    state = step.state;
  }
  assert.equal(state.lifeProgress, 4);
  assert.equal(Lives.progressLabel(state), '4 of 5 levels toward your next life');
  const earned = Lives.noteFirstClear(state);
  assert.equal(earned.earned, true);
  assert.equal(earned.state.stackLives, 2);
  assert.equal(earned.state.lifeProgress, 0);
  assert.equal(earned.state.lifeNotice, true);
});

test('progress is not banked while Stone Stack already has 3 lives', () => {
  let state = Lives.normalize({});
  for (let i = 0; i < 6; i++) state = Lives.noteFirstClear(state).state;
  assert.equal(state.stackLives, 3);
  assert.equal(state.lifeProgress, 0);
  state = Lives.loseLife(state);
  assert.equal(state.stackLives, 2);
  assert.equal(state.lifeProgress, 0);
});

test('hearts show filled and empty lives', () => {
  assert.equal(Lives.hearts({ stackLives: 3 }), '♥♥♥');
  assert.equal(Lives.hearts({ stackLives: 1 }), '♥♡♡');
  assert.equal(Lives.hearts({ stackLives: 0 }), '♡♡♡');
});
