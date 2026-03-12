// ══════════════════════════════════════════════════════════════════════════════
// ── Boss — Container with tentacles, eye, aura, HP bar ──────────────────────
// ══════════════════════════════════════════════════════════════════════════════
import Phaser from 'phaser';
import { EventBus } from '../EventBus.js';

export default class Boss extends Phaser.GameObjects.Container {
  constructor(scene, level, verbData, deviceConfig, palette) {
    super(scene, scene.scale.width / 2, 130);

    this.level = level;
    this.hp = 3 + level;
    this.maxHp = 3 + level;
    this.phase = 'shielded'; // 'shielded' | 'exposed' | 'dying'
    this.eyeOpen = 0;
    this.bossVerbData = verbData;
    this.bossVerb = verbData.base;
    this.driftPhase = Math.random() * Math.PI * 2;
    this.deviceConfig = deviceConfig;
    this.palette = palette;
    this.flashTimer = 0;

    const tentCount = deviceConfig.tentacleCount(level);
    this.tentacles = Array.from({ length: tentCount }, (_, i) => ({
      baseAngle: (i / tentCount) * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.006,
      phase: Math.random() * Math.PI * 2,
    }));

    this.shootTimer = 0;
    this.shootInterval = Math.max(60, 120 - level * 15);

    // Graphics
    this.gfx = scene.add.graphics();
    this.add(this.gfx);

    // Boss word text (shown when exposed)
    this.wordText = scene.add.text(0, 65, '', {
      fontFamily: "'Courier New', monospace",
      fontSize: 18,
      fontStyle: 'bold',
      color: '#ff6b6b',
      align: 'center',
    }).setOrigin(0.5).setAlpha(0);
    this.add(this.wordText);

    this.promptText = scene.add.text(0, 82, '→ type past tense', {
      fontFamily: "'Courier New', monospace",
      fontSize: 9,
      color: 'rgba(255,107,107,0.5)',
      align: 'center',
    }).setOrigin(0.5).setAlpha(0);
    this.add(this.promptText);

    scene.add.existing(this);
    this.setDepth(8);
  }

  update(delta, ts) {
    const dt = delta / 16;

    // Drift
    this.driftPhase += 0.008;
    this.x = this.scene.scale.width / 2 + Math.sin(this.driftPhase) * 30;
    this.y = 130 + Math.cos(this.driftPhase * 0.7) * 10;

    // Eye lerp
    const targetEye = this.phase === 'exposed' || this.phase === 'dying' ? 1 : 0;
    this.eyeOpen += (targetEye - this.eyeOpen) * 0.05 * dt;

    // Flash timer
    if (this.flashTimer > 0) this.flashTimer -= dt;

    // Shooting
    if (this.phase !== 'dying') {
      this.shootTimer += dt;
      if (this.shootTimer >= this.shootInterval / 60) {
        this.shootTimer = 0;
        EventBus.emit('boss-shoot', { x: this.x, y: this.y + 50 });
      }
    }

    // Show/hide word
    if (this.phase === 'exposed') {
      this.wordText.setText(this.bossVerb);
      this.wordText.setAlpha(1);
      this.promptText.setAlpha(1);
    } else {
      this.wordText.setAlpha(0);
      this.promptText.setAlpha(0);
    }

    this.redraw(ts);
  }

  redraw(ts) {
    const { gfx, tentacles, hp, maxHp, eyeOpen, phase } = this;
    const rage = 1 - (hp / maxHp);
    const bodyR = 42 + Math.sin(ts * 0.006) * 3;
    gfx.clear();

    // 1. Tentacles
    tentacles.forEach(t => {
      t.phase += t.speed;
      const segments = this.deviceConfig.tentacleSegments;
      let px = 0, py = 0;
      const r = Math.round(180 + rage * 75);
      const g = Math.round(30 - rage * 20);
      const b = Math.round(220 - rage * 90);
      const tCol = Phaser.Display.Color.GetColor(r, g, b);
      gfx.lineStyle(3, tCol, 0.55 + rage * 0.25);
      gfx.beginPath();
      gfx.moveTo(px, py);
      for (let s = 0; s < segments; s++) {
        const angle = t.baseAngle + Math.sin(ts * t.speed * 0.001 + s * 0.8 + t.phase) * (0.5 + rage * 0.35);
        px += Math.cos(angle) * 30;
        py += Math.sin(angle) * 30 + s * 2.5;
        gfx.lineTo(px, py);
      }
      gfx.strokePath();
      // Claw tip
      gfx.fillStyle(0xff4488, 0.9);
      gfx.fillCircle(px, py, 4);
    });

    // 2. Aura
    const auraR = bodyR * 2.5;
    const auraPulse = 1 + Math.sin(ts * 0.003) * 0.15;
    const auraCol = rage > 0.5 ? 0xff4444 : 0xc084fc;
    gfx.fillStyle(auraCol, 0.06);
    gfx.fillCircle(0, 0, auraR * auraPulse);

    // 3. Body
    const bodyCol = rage > 0.5 ? 0x401020 : 0x2a1050;
    const borderCol = rage > 0.5 ? 0xff4444 : 0xc084fc;
    gfx.fillStyle(bodyCol, 1);
    gfx.fillCircle(0, 0, bodyR);
    gfx.lineStyle(2, borderCol, 0.8);
    gfx.strokeCircle(0, 0, bodyR);

    // 4. Surface rings
    for (let ring = 0; ring < 3; ring++) {
      gfx.lineStyle(0.5, borderCol, 0.08);
      gfx.strokeCircle(0, 0, bodyR * (0.4 + ring * 0.2));
    }

    // 5. Eye
    if (eyeOpen > 0.05) {
      const eo = Math.min(eyeOpen, 1);
      // Sclera
      gfx.fillStyle(0xffffff, eo);
      gfx.fillEllipse(0, 0, 32 * eo, 20 * eo);
      // Iris
      const irisCol = phase === 'dying' ? 0xff0000 : 0x44ff44;
      gfx.fillStyle(irisCol, eo);
      gfx.fillCircle(0, 0, 8 * eo);
      // Pupil (slit)
      gfx.fillStyle(0x000000, eo);
      gfx.fillEllipse(0, 0, 4 * eo, 12 * eo);
      // Highlight
      gfx.fillStyle(0xffffff, 0.7 * eo);
      gfx.fillCircle(-3 * eo, -3 * eo, 2 * eo);
    }

    // 6. HP bar
    const hpW = 70, hpH = 5;
    const hpX = -hpW / 2, hpY = -bodyR - 20;
    gfx.fillStyle(0x000000, 0.5);
    gfx.fillRect(hpX - 1, hpY - 1, hpW + 2, hpH + 2);
    const hpFrac = hp / maxHp;
    const hpColor = hpFrac > 0.6 ? 0x4ade80 : hpFrac > 0.3 ? 0xfde68a : 0xff4444;
    gfx.fillStyle(hpColor, 1);
    gfx.fillRect(hpX, hpY, hpW * hpFrac, hpH);
  }

  takeDamage() {
    this.hp--;
    this.flashTimer = 10;

    // Flinch tween
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.15,
      scaleY: 1.15,
      yoyo: true,
      duration: 100,
    });

    if (this.hp <= 0) {
      this.phase = 'dying';
      return true; // defeated
    } else {
      this.phase = 'shielded';
      this.eyeOpen = 0;
      EventBus.emit('boss-respawn-minions', { count: Math.ceil((3 + this.level) / 2) });
      return false;
    }
  }
}
