// ══════════════════════════════════════════════════════════════════════════════
// ── ParticleSystem — letter explosion + dot burst via Phaser tweens ─────────
// ══════════════════════════════════════════════════════════════════════════════
import { EventBus } from '../EventBus.js';

export default class ParticleSystem {
  constructor(scene, deviceConfig) {
    this.scene = scene;
    this.deviceConfig = deviceConfig;
    this.activeCount = 0;

    // Listen for explosions
    EventBus.on('asteroid-explode', ({ x, y, word, color, regular }) => {
      this.spawnLetterExplosion(x, y, word, color, regular);
      this.spawnDotBurst(x, y, color);
    });
  }

  spawnLetterExplosion(x, y, word, color, regular) {
    const finalColor = regular ? color : '#fde68a';
    const chars = word.split('');
    chars.forEach(ch => {
      if (this.activeCount >= this.deviceConfig.maxParticles) return;
      this.activeCount++;

      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 5.5;
      const dist = speed * 25;

      const text = this.scene.add.text(x, y, ch, {
        fontFamily: "'Courier New', monospace",
        fontSize: 11 + Math.random() * 7,
        color: finalColor,
        fontStyle: 'bold',
      }).setOrigin(0.5).setDepth(20);

      this.scene.tweens.add({
        targets: text,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 40,
        alpha: 0,
        angle: (Math.random() - 0.5) * 180,
        duration: 800 + Math.random() * 400,
        ease: 'Power2',
        onComplete: () => {
          text.destroy();
          this.activeCount--;
        },
      });
    });
  }

  spawnDotBurst(x, y, color) {
    const count = this.deviceConfig.dotBurstCount;
    const colorInt = parseInt(color.replace('#', ''), 16);

    for (let i = 0; i < count; i++) {
      if (this.activeCount >= this.deviceConfig.maxParticles) return;
      this.activeCount++;

      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 140;
      const r = 1.5 + Math.random() * 2.5;

      const dot = this.scene.add.circle(x, y, r, colorInt, 1).setDepth(19);

      this.scene.tweens.add({
        targets: dot,
        x: x + Math.cos(angle) * speed * 0.5,
        y: y + Math.sin(angle) * speed * 0.5 + 20,
        alpha: 0,
        scaleX: 0,
        scaleY: 0,
        duration: 600 + Math.random() * 300,
        ease: 'Power2',
        onComplete: () => {
          dot.destroy();
          this.activeCount--;
        },
      });
    }
  }

  spawnBossExplosion(x, y) {
    for (let wave = 0; wave < 8; wave++) {
      this.scene.time.delayedCall(wave * 80, () => {
        const ox = x + (Math.random() - 0.5) * 60;
        const oy = y + (Math.random() - 0.5) * 60;
        this.spawnDotBurst(ox, oy, '#f472b6');
      });
    }
  }

  spawnSparks(x, y, color) {
    const colorInt = parseInt(color.replace('#', ''), 16);
    for (let i = 0; i < 10; i++) {
      if (this.activeCount >= this.deviceConfig.maxParticles) return;
      this.activeCount++;

      const angle = Math.random() * Math.PI * 2;
      const spark = this.scene.add.circle(
        x + (Math.random() - 0.5) * 20,
        y + (Math.random() - 0.5) * 15,
        0.7 + Math.random() * 1.2,
        colorInt, 1
      ).setDepth(19);

      this.scene.tweens.add({
        targets: spark,
        x: spark.x + Math.cos(angle) * (20 + Math.random() * 30),
        y: spark.y + Math.sin(angle) * (20 + Math.random() * 30) - 10,
        alpha: 0,
        duration: 400 + Math.random() * 300,
        ease: 'Power2',
        onComplete: () => {
          spark.destroy();
          this.activeCount--;
        },
      });
    }
  }

  destroy() {
    EventBus.off('asteroid-explode');
  }
}
