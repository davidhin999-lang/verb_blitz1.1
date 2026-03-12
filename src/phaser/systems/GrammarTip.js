// ══════════════════════════════════════════════════════════════════════════════
// ── GrammarTip — tips between waves, shown via EventBus → React ─────────────
// ══════════════════════════════════════════════════════════════════════════════
import { GRAMMAR_TIPS } from '../../game/constants.js';
import { EventBus } from '../EventBus.js';

export default class GrammarTip {
  constructor(scene) {
    this.scene = scene;
  }

  showRandom() {
    const tip = GRAMMAR_TIPS[Math.floor(Math.random() * GRAMMAR_TIPS.length)];
    EventBus.emit('grammar-tip', { title: tip.title, tip: tip.tip });
    return tip;
  }
}
