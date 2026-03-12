// ══════════════════════════════════════════════════════════════════════════════
// ── Ship — Container with thruster + touch/arrow controls ───────────────────
// ══════════════════════════════════════════════════════════════════════════════
import Phaser from 'phaser';
import { EventBus } from '../EventBus.js';

export default class Ship extends Phaser.GameObjects.Container {
  constructor(scene, x, y, deviceConfig, palette) {
    super(scene, x, y);

    this.size = 28;
    this.palette = palette;
    this.deviceConfig = deviceConfig;
    this.bossMode = false;
    this.beamTimer = 0;
    this.thrustFrame = 0;

    // Movement state (for touch controls)
    this.movingLeft = false;
    this.movingRight = false;

    // Normal mode: smooth follow target (mouse position normalized 0-1)
    this.targetX = 0.5;

    // Graphics child
    this.gfx = scene.add.graphics();
    this.add(this.gfx);

    // Shield segments graphics (separate so they don't rotate)
    this.shieldGfx = scene.add.graphics();
    this.shieldGfx.setDepth(12);

    scene.add.existing(this);
    this.setDepth(10);

    // Physics body for boss mode
    scene.physics.add.existing(this);
    this.body.setCollideWorldBounds(true);
    this.body.setSize(40, 40);
    this.body.setOffset(-20, -20);

    // Listen for touch controls from React
    EventBus.on('touch-left', ({ active }) => { this.movingLeft = active; });
    EventBus.on('touch-right', ({ active }) => { this.movingRight = active; });
  }

  update(delta, ts, bossMode, lives, maxLives, shieldFlash, W) {
    this.bossMode = bossMode;
    this.thrustFrame = ts;

    if (bossMode) {
      // Boss mode: physics-based movement with arrow keys + touch
      const cursors = this.scene.cursors;
      const speed = 220;
      if ((cursors && cursors.left.isDown) || this.movingLeft) {
        this.body.setVelocityX(-speed);
      } else if ((cursors && cursors.right.isDown) || this.movingRight) {
        this.body.setVelocityX(speed);
      } else {
        this.body.setVelocityX(0);
      }

      // Auto-shoot beam every 500ms
      this.beamTimer += delta;
      if (this.beamTimer >= 500) {
        this.beamTimer = 0;
        EventBus.emit('ship-fire', { x: this.x, y: this.y - 15 });
      }
    } else {
      // Normal mode: smooth follow targetX
      const targetPx = Math.max(30, Math.min(W - 30, this.targetX * W));
      this.x += (targetPx - this.x) * 0.12 * (delta / 16);
      this.body.setVelocityX(0);
    }

    this.redraw(ts);
    this.drawShieldSegments(lives, maxLives, shieldFlash);
  }

  redraw(ts) {
    const { size, palette, gfx } = this;
    gfx.clear();

    // Thrust flame (always visible)
    const flameLen = size * (0.3 + Math.random() * 0.4);
    gfx.fillStyle(0xff9632, 0.5 + Math.random() * 0.3);
    gfx.beginPath();
    gfx.moveTo(-size * 0.3, size * 0.4);
    gfx.lineTo(0, size * 0.4 + flameLen);
    gfx.lineTo(size * 0.3, size * 0.4);
    gfx.closePath();
    gfx.fillPath();

    // Body
    const shipColor = parseInt(palette.ship.replace('#', ''), 16);
    gfx.fillStyle(shipColor, 0.8);
    gfx.beginPath();
    gfx.moveTo(0, -size * 0.55);
    gfx.lineTo(size * 0.38, size * 0.35);
    gfx.lineTo(size * 0.16, size * 0.42);
    gfx.lineTo(-size * 0.16, size * 0.42);
    gfx.lineTo(-size * 0.38, size * 0.35);
    gfx.closePath();
    gfx.fillPath();

    // Cockpit
    gfx.fillStyle(0xffffff, 0.8);
    gfx.fillCircle(0, 0, size * 0.12);

    // Wing accents
    const glowColor = parseInt(palette.glow.replace('#', ''), 16);
    gfx.lineStyle(1.5, glowColor, 0.9);
    gfx.beginPath();
    gfx.moveTo(-size * 0.35, size * 0.3);
    gfx.lineTo(-size * 0.1, -size * 0.1);
    gfx.strokePath();
    gfx.beginPath();
    gfx.moveTo(size * 0.35, size * 0.3);
    gfx.lineTo(size * 0.1, -size * 0.1);
    gfx.strokePath();
  }

  drawShieldSegments(lives, maxLives, shieldFlash) {
    this.shieldGfx.clear();
    this.shieldGfx.setPosition(this.x, this.y);

    const shipColor = parseInt(this.palette.ship.replace('#', ''), 16);

    for (let i = 0; i < maxLives; i++) {
      const angle = -Math.PI / 2 + ((i - (maxLives - 1) / 2) * 0.35);
      const sr = 38;
      const sx = Math.cos(angle) * sr;
      const sy = Math.sin(angle) * sr;

      if (i < lives) {
        const col = shieldFlash > 0 ? 0x4ade80 : shipColor;
        this.shieldGfx.fillStyle(col, 0.9);
      } else {
        this.shieldGfx.fillStyle(0xffffff, 0.08);
      }
      this.shieldGfx.fillCircle(sx, sy, 3);
    }
  }

  destroy() {
    EventBus.off('touch-left');
    EventBus.off('touch-right');
    if (this.shieldGfx) this.shieldGfx.destroy();
    super.destroy();
  }
}
