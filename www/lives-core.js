/* Stone Stack lives. Used by the game and by unit tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LuminaLivesCore = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const MAX_LIVES = 3;
  const GARDENS_PER_LIFE = 5;

  function clampLives(value) {
    const n = Math.floor(Number(value));
    if (!Number.isFinite(n)) return MAX_LIVES;
    return Math.max(0, Math.min(MAX_LIVES, n));
  }

  function clampProgress(value) {
    const n = Math.floor(Number(value));
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(GARDENS_PER_LIFE - 1, n);
  }

  function normalize(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const lives = src.stackLives == null ? MAX_LIVES : clampLives(src.stackLives);
    return {
      stackLives: lives,
      lifeProgress: lives >= MAX_LIVES ? 0 : clampProgress(src.lifeProgress),
      lifeNotice: !!src.lifeNotice
    };
  }

  function loseLife(state) {
    const next = normalize(state);
    next.stackLives = Math.max(0, next.stackLives - 1);
    if (next.stackLives >= MAX_LIVES) next.lifeProgress = 0;
    return next;
  }

  function canStartRound(state) {
    return normalize(state).stackLives > 0;
  }

  function noteFirstClear(state) {
    const next = normalize(state);
    if (next.stackLives >= MAX_LIVES) {
      next.lifeProgress = 0;
      return { state: next, earned: false, banked: false };
    }
    next.lifeProgress += 1;
    if (next.lifeProgress < GARDENS_PER_LIFE) {
      return { state: next, earned: false, banked: true };
    }
    next.lifeProgress = 0;
    next.stackLives = Math.min(MAX_LIVES, next.stackLives + 1);
    next.lifeNotice = true;
    if (next.stackLives >= MAX_LIVES) next.lifeProgress = 0;
    return { state: next, earned: true, banked: true };
  }

  function progressLabel(state) {
    const next = normalize(state);
    return next.lifeProgress + ' of ' + GARDENS_PER_LIFE + ' levels toward your next life';
  }

  function hearts(state) {
    const lives = normalize(state).stackLives;
    let text = '';
    for (let i = 0; i < MAX_LIVES; i++) text += i < lives ? '♥' : '♡';
    return text;
  }

  return {
    MAX_LIVES: MAX_LIVES,
    GARDENS_PER_LIFE: GARDENS_PER_LIFE,
    normalize: normalize,
    loseLife: loseLife,
    canStartRound: canStartRound,
    noteFirstClear: noteFirstClear,
    progressLabel: progressLabel,
    hearts: hearts
  };
});
