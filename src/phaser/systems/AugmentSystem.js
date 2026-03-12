// ══════════════════════════════════════════════════════════════════════════════
// ── AugmentSystem — modifier pipeline for verb events ─────────────────────────
// ══════════════════════════════════════════════════════════════════════════════
import { EventBus } from '../EventBus.js';

// ── Example Augments ─────────────────────────────────────────────────────────

export const SCHOLAR = {
  id: 'scholar',
  name: 'Scholar',
  category: 'blue',
  description: 'Hard verbs give ×2 charges, medium ×1.5, easy ×0.5',
  modify(eventType, payload) {
    if (eventType !== 'onCorrectVerb') return { ...payload };
    const multiplier =
      payload.difficulty === 'hard'   ? 2   :
      payload.difficulty === 'medium' ? 1.5 :
      payload.difficulty === 'easy'   ? 0.5 : 1;
    return { ...payload, baseCharges: payload.baseCharges * multiplier };
  },
};

export const BERSERKER = {
  id: 'berserker',
  name: 'Berserker',
  category: 'red',
  description: 'Gain 3 extra charges when taking damage',
  modify(eventType, payload) {
    if (eventType !== 'onDamage') return { ...payload };
    return { ...payload, currentCharges: payload.currentCharges + 3 };
  },
};

// ── AugmentSystem ────────────────────────────────────────────────────────────

const SUPPORTED_EVENTS = [
  'onCorrectVerb',
  'onWrongVerb',
  'onDamage',
  'onComboBreak',
  'onWaveEnd',
];

const MAX_AUGMENTS = 3;

export default class AugmentSystem {
  constructor() {
    this.activeAugments = [];
    this._boundHandlers = new Map();

    // Listen on EventBus for each supported event
    SUPPORTED_EVENTS.forEach((evt) => {
      const handler = (payload) => {
        const result = this.processEvent(evt, payload);
        EventBus.emit(`${evt}:processed`, result);
      };
      this._boundHandlers.set(evt, handler);
      EventBus.on(evt, handler);
    });
  }

  // ── Register an augment (max 3) ──
  addAugment(augmentObject) {
    if (this.activeAugments.length >= MAX_AUGMENTS) {
      console.warn(
        `[AugmentSystem] Cannot add "${augmentObject.name}": already at max (${MAX_AUGMENTS})`
      );
      return;
    }
    this.activeAugments.push(augmentObject);
  }

  // ── Remove an augment by id ──
  removeAugment(id) {
    this.activeAugments = this.activeAugments.filter((a) => a.id !== id);
  }

  // ── Core pipeline: each augment.modify is a pure function ──
  processEvent(eventType, payload) {
    return this.activeAugments.reduce(
      (acc, augment) => augment.modify(eventType, acc),
      { ...payload }
    );
  }

  // ── Cleanup ──
  destroy() {
    this._boundHandlers.forEach((handler, evt) => {
      EventBus.off(evt, handler);
    });
    this._boundHandlers.clear();
    this.activeAugments = [];
  }
}

// ── Self-test (only runs when executed directly: node --experimental-vm-modules) ──
if (typeof process !== 'undefined' && process.argv?.[1]?.includes('AugmentSystem')) {
  const log = (label, result, key, expected) => {
    const val = result[key];
    const pass = val === expected;
    console.log(
      `${pass ? '✅' : '❌'} ${label}: ${key} = ${val} (expected ${expected})`
    );
  };

  // 1. Solo SCHOLAR — onCorrectVerb hard, baseCharges 5 → 10
  const sys1 = new AugmentSystem();
  sys1.addAugment(SCHOLAR);
  const r1 = sys1.processEvent('onCorrectVerb', {
    verb: 'run', difficulty: 'hard', baseCharges: 5, comboCount: 1,
  });
  log('SCHOLAR hard', r1, 'baseCharges', 10);
  sys1.destroy();

  // 2. Solo BERSERKER — onDamage, currentCharges 3 → 6
  const sys2 = new AugmentSystem();
  sys2.addAugment(BERSERKER);
  const r2 = sys2.processEvent('onDamage', {
    currentCharges: 3, currentLives: 2,
  });
  log('BERSERKER damage', r2, 'currentCharges', 6);
  sys2.destroy();

  // 3. SCHOLAR + BERSERKER — onCorrectVerb hard, baseCharges 5 → 10
  //    (BERSERKER no toca onCorrectVerb, solo SCHOLAR modifica)
  const sys3 = new AugmentSystem();
  sys3.addAugment(SCHOLAR);
  sys3.addAugment(BERSERKER);
  const r3 = sys3.processEvent('onCorrectVerb', {
    verb: 'swim', difficulty: 'hard', baseCharges: 5, comboCount: 2,
  });
  log('SCHOLAR+BERSERKER correctVerb hard', r3, 'baseCharges', 10);
  sys3.destroy();
}
