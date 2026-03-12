// ══════════════════════════════════════════════════════════════════════════════
// ── Asteroid — Container with irregular polygon + verb text ─────────────────
// ══════════════════════════════════════════════════════════════════════════════
import Phaser from 'phaser';
import { EventBus } from '../EventBus.js';

// Generate irregular asteroid polygon points (done once at spawn)
function genAsteroidPts(seed, radius) {
  const sides = 9 + Math.floor((seed % 1) * 5);
  return Array.from({ length: sides }, (_, i) => {
    const base = (i / sides) * Math.PI * 2;
    const jitter = Math.sin(seed * i * 13.7) * 0.28 + Math.cos(seed * i * 7.3) * 0.12;
    const r = radius * (0.65 + Math.abs(Math.sin(seed * i * 3.1)) * 0.35);
    return [Math.cos(base + jitter * 0.3) * r, Math.sin(base + jitter * 0.3) * r];
  });
}

export default class Asteroid extends Phaser.GameObjects.Container {
  constructor(scene, x, verbData, mode, level, deviceConfig, palette) {
    super(scene, x, -50);

    this.verbData = verbData;
    this.mode = mode;
    this.level = level;
    this.deviceConfig = deviceConfig;
    this.palette = palette;
    this.exploding = false;
    this.matched = 0;
    this.crackFraction = 0;
    this.isBoss = false;

    const isIrr = !verbData.regular;

    // Build display, answer, prompt based on mode
    if (mode === 'destroy') {
      this.displayText = verbData.base;
      this.answer = verbData.past;
      this.prompt = isIrr ? '→ irr.?' : '→ -ed?';
    } else if (mode === 'reverse') {
      this.displayText = verbData.past;
      this.answer = verbData.base;
      this.prompt = '→ base form';
    } else if (mode === 'sort') {
      this.displayText = verbData.base;
      this.answer = isIrr ? 'i' : 'r';
      this.prompt = 'R / I';
    } else { // sentence
      this.displayText = verbData.sentence.replace('___', '____');
      this.answer = verbData.past;
      this.prompt = '→ fill blank';
    }

    // Colors
    this.wordColor = isIrr ? '#fde68a' : palette.word;
    this.wordColorInt = parseInt((isIrr ? '#fde68a' : palette.word).replace('#', ''), 16);
    this.glowColor = isIrr ? '#fbbf24' : palette.glow;

    // Radius
    this.radius = deviceConfig.asteroidRadiusBase
      + this.answer.length * deviceConfig.asteroidRadiusByChar
      + (mode === 'sentence' ? 20 : 0);

    // Polygon points
    const seed = Math.random() * 100;
    this.pts = genAsteroidPts(seed, this.radius);
    this.asteroidRotation = 0;
    this.rotSpeed = (Math.random() - 0.5) * 0.004;
    this.glowPulse = 0;
    this.wobble = Math.random() * Math.PI * 2;

    // Speed
    const cfg = scene.levelCfg;
    const speedMult = mode === 'sentence' ? 0.6 : 1;
    this.fallSpeed = cfg.speed * (0.78 + Math.random() * 0.44)
      * speedMult * deviceConfig.speedFactor;

    // Graphics child for polygon
    this.gfx = scene.add.graphics();
    this.add(this.gfx);

    // Mode badge
    const modeColors = { destroy: '#7dd3fc', reverse: '#c084fc', sort: '#fde68a', sentence: '#4ade80' };
    const modeLabels = { destroy: 'DESTROY', reverse: 'REVERSE', sort: 'SORT', sentence: 'FILL-IN' };
    this.badgeText = scene.add.text(0, -this.radius + 4, modeLabels[mode] || '', {
      fontFamily: "'Courier New', monospace",
      fontSize: deviceConfig.isMobile ? 6 : 7,
      color: (modeColors[mode] || '#fff') + '70',
      align: 'center',
    }).setOrigin(0.5);
    this.add(this.badgeText);

    // Verb text
    this.verbText = scene.add.text(0, -2, this.displayText, {
      fontFamily: "'Courier New', monospace",
      fontSize: mode === 'sentence' ? deviceConfig.fontSizePrompt + 3 : deviceConfig.fontSizeVerb,
      fontStyle: 'bold',
      color: this.wordColor,
      align: 'center',
    }).setOrigin(0.5);
    this.add(this.verbText);

    // Prompt text
    this.promptText = scene.add.text(0, 14, this.prompt, {
      fontFamily: "'Courier New', monospace",
      fontSize: deviceConfig.fontSizePrompt,
      color: this.wordColor + '70',
      align: 'center',
    }).setOrigin(0.5);
    this.add(this.promptText);

    // Typed progress text
    this.typedText = scene.add.text(0, 26, '', {
      fontFamily: "'Courier New', monospace",
      fontSize: deviceConfig.fontSizePrompt + 2,
      fontStyle: 'bold',
      color: '#ffffff',
      align: 'center',
    }).setOrigin(0.5);
    this.add(this.typedText);

    scene.add.existing(this);
    this.setDepth(5);
  }

  update(delta, ts, dangerZoneY, inputStr) {
    if (this.exploding) return;

    const dt = delta / 16;
    this.asteroidRotation += this.rotSpeed * dt;
    this.glowPulse = 0.5 + Math.sin(ts * 0.004) * 0.5;
    this.wobble += 0.012;

    // Wobble at higher levels
    if (this.level >= 3) {
      const wx = this.level >= 4 ? Math.sin(this.wobble) * 6 : Math.sin(this.wobble) * 2.5;
      this.x += wx * 0.01;
    }

    const inDanger = this.y > dangerZoneY;
    if (inDanger) {
      this.crackFraction = Math.min(1, this.crackFraction + delta / 2000);
    }

    // Redraw polygon
    this.gfx.clear();
    this.gfx.save && this.gfx.save();

    // Fill dark
    this.gfx.fillStyle(0x080e1e, 0.85);
    this.gfx.beginPath();
    // Apply rotation manually to points
    const cos = Math.cos(this.asteroidRotation);
    const sin = Math.sin(this.asteroidRotation);
    const rotPt = (p) => [p[0] * cos - p[1] * sin, p[0] * sin + p[1] * cos];
    const rp0 = rotPt(this.pts[0]);
    this.gfx.moveTo(rp0[0], rp0[1]);
    for (let i = 1; i < this.pts.length; i++) {
      const rp = rotPt(this.pts[i]);
      this.gfx.lineTo(rp[0], rp[1]);
    }
    this.gfx.closePath();
    this.gfx.fillPath();

    // Neon border
    const borderColor = inDanger ? 0xff4444 : this.wordColorInt;
    const glowAlpha = 0.6 + this.glowPulse * 0.4;
    this.gfx.lineStyle(1.8, borderColor, glowAlpha);
    this.gfx.strokePath();

    // Cracks when near danger zone
    if (this.crackFraction > 0.4) {
      this.drawCracks(this.crackFraction);
    }

    // Update match with input
    if (this.mode !== 'sort' && inputStr && inputStr.length > 0) {
      let ml = 0;
      for (let i = 0; i < Math.min(inputStr.length, this.answer.length); i++) {
        if (inputStr[i] === this.answer[i]) ml++;
        else break;
      }
      this.matched = ml;
    } else if (this.mode !== 'sort') {
      this.matched = 0;
    }

    // Update typed text
    if (this.mode !== 'sort' && this.matched > 0) {
      this.typedText.setText(inputStr.slice(0, this.matched));
      this.typedText.setAlpha(0.9);
    } else {
      this.typedText.setText('');
    }

    // Danger pulse on text
    if (inDanger) {
      const pulse = 0.55 + Math.abs(Math.sin(ts * 0.009)) * 0.45;
      this.verbText.setAlpha(pulse);
      this.promptText.setColor('#ff4444');
    } else {
      this.verbText.setAlpha(1);
      this.promptText.setColor(this.wordColor + '70');
    }
  }

  drawCracks(frac) {
    const count = Math.floor(frac * 5) + 1;
    this.gfx.lineStyle(1, 0xff7828, frac * 0.7);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + 0.3;
      const len = 8 + frac * 14;
      this.gfx.beginPath();
      this.gfx.moveTo(0, 0);
      let cx = 0, cy = 0;
      for (let j = 0; j < 3; j++) {
        cx += Math.cos(angle + (Math.random() - 0.5) * 0.8) * (len / 3);
        cy += Math.sin(angle + (Math.random() - 0.5) * 0.8) * (len / 3);
        this.gfx.lineTo(cx, cy);
      }
      this.gfx.strokePath();
    }
  }

  explode() {
    if (this.exploding) return;
    this.exploding = true;
    EventBus.emit('asteroid-explode', {
      x: this.x, y: this.y,
      word: this.answer,
      color: this.wordColor,
      regular: this.verbData.regular,
    });
    // Fade out and destroy
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 200,
      ease: 'Power2',
      onComplete: () => this.destroy(),
    });
  }
}
