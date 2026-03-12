// ══════════════════════════════════════════════════════════════════════════════
// ── UIScene — Phaser overlay scene for in-canvas grammar tips ───────────────
// ══════════════════════════════════════════════════════════════════════════════
import Phaser from 'phaser';

export default class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene', active: false });
  }

  create() {
    // This scene runs as overlay — currently minimal
    // Grammar tips are handled via EventBus → React LevelFlash component
  }
}
