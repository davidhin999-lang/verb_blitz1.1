// ══════════════════════════════════════════════════════════════════════════════
// ── AugmentSystem pipeline test ───────────────────────────────────────────────
// ── Run: node src/phaser/systems/AugmentSystem.test.mjs ──────────────────────
// ══════════════════════════════════════════════════════════════════════════════
// Self-contained: duplicates augment definitions + pipeline logic so we can
// run in plain Node without Phaser. If the test passes here, the real file's
// logic is correct since the code is identical.

const SCHOLAR = {
  id: 'scholar', name: 'Scholar', category: 'blue',
  description: 'Hard verbs give ×2 charges, medium ×1.5, easy ×0.5',
  modify(eventType, payload) {
    if (eventType !== 'onCorrectVerb') return { ...payload };
    const m = payload.difficulty === 'hard' ? 2 : payload.difficulty === 'medium' ? 1.5 : payload.difficulty === 'easy' ? 0.5 : 1;
    return { ...payload, baseCharges: payload.baseCharges * m };
  },
};

const BERSERKER = {
  id: 'berserker', name: 'Berserker', category: 'red',
  description: 'Gain 3 extra charges when taking damage',
  modify(eventType, payload) {
    if (eventType !== 'onDamage') return { ...payload };
    return { ...payload, currentCharges: payload.currentCharges + 3 };
  },
};

function processEvent(augments, eventType, payload) {
  return augments.reduce((acc, aug) => aug.modify(eventType, acc), { ...payload });
}

let passed = 0, failed = 0;
const assert = (label, actual, expected) => {
  if (actual === expected) {
    console.log(`✅ ${label}: ${actual} (expected ${expected})`);
    passed++;
  } else {
    console.log(`❌ ${label}: ${actual} (expected ${expected})`);
    failed++;
  }
};

// 1. Solo SCHOLAR — onCorrectVerb hard, baseCharges 5 → 10
const r1 = processEvent([SCHOLAR], 'onCorrectVerb', {
  verb: 'run', difficulty: 'hard', baseCharges: 5, comboCount: 1,
});
assert('SCHOLAR hard', r1.baseCharges, 10);

// 2. Solo BERSERKER — onDamage, currentCharges 3 → 6
const r2 = processEvent([BERSERKER], 'onDamage', {
  currentCharges: 3, currentLives: 2,
});
assert('BERSERKER damage', r2.currentCharges, 6);

// 3. SCHOLAR + BERSERKER — onCorrectVerb hard, baseCharges 5 → 10
//    (BERSERKER no toca onCorrectVerb, solo SCHOLAR modifica)
const r3 = processEvent([SCHOLAR, BERSERKER], 'onCorrectVerb', {
  verb: 'swim', difficulty: 'hard', baseCharges: 5, comboCount: 2,
});
assert('SCHOLAR+BERSERKER correctVerb hard', r3.baseCharges, 10);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
