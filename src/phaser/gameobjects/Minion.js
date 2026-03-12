// ══════════════════════════════════════════════════════════════════════════════
// ── Minion — orbiting Container with verb text ──────────────────────────────
// ══════════════════════════════════════════════════════════════════════════════
import Phaser from 'phaser';
import { EventBus } from '../EventBus.js';

export default class Minion extends Phaser.GameObjects.Container {
  constructor(scene, boss, index, total, verbData, deviceConfig) {
    super(scene, boss.x, boss.y);

    this.boss = boss;
    this.orbitAngle = (index / total) * Math.PI * 2;
    this.orbitRadius = 88;
    this.orbitSpeed = 0.018 + boss.level * 0.004;
    this.verbData = verbData;
    this.alive = true;
    this.minionSize = deviceConfig.isMobile ? 16 : 14;

    // Graphics
    this.gfx = scene.add.graphics();
    this.add(this.gfx);

    // Verb text
    this.verbText = scene.add.text(0, 0, verbData.base, {
      fontFamily: "'Courier New', monospace",
      fontSize: deviceConfig.isMobile ? 8 : 9,
      fontStyle: 'bold',
      color: '#c084fc',
      align: 'center',
    }).setOrigin(0.5);
    this.add(this.verbText);

    scene.add.existing(this);
    this.setDepth(9);
  }

  update(delta, ts) {
    if (!this.alive) return;

    const dt = delta / 16;
    this.orbitAngle += this.orbitSpeed * dt * 0.06;
    this.x = this.boss.x + Math.cos(this.orbitAngle) * this.orbitRadius;
    this.y = this.boss.y + Math.sin(this.orbitAngle) * this.orbitRadius;

    // Pulse glow
    const pulse = 0.5 + Math.sin(ts * 0.006 + this.orbitAngle) * 0.5;

    this.gfx.clear();
    this.gfx.fillStyle(0x080e1e, 0.9);
    this.gfx.fillCircle(0, 0, this.minionSize);
    this.gfx.lineStyle(1.5, 0xc084fc, 0.6 + pulse * 0.4);
    this.gfx.strokeCircle(0, 0, this.minionSize);
  }

  die() {
    if (!this.alive) return;
    this.alive = false;

    EventBus.emit('asteroid-explode', {
      x: this.x, y: this.y,
      word: this.verbData.past,
      color: '#c084fc',
      regular: this.verbData.regular,
    });

    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 1.5,
      scaleY: 1.5,
      duration: 200,
      onComplete: () => this.destroy(),
    });
  }
}
