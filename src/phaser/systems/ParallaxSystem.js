// ══════════════════════════════════════════════════════════════════════════════
// ── ParallaxSystem — 3 layers: far stars, mid stars, scrolling grid ─────────
// ══════════════════════════════════════════════════════════════════════════════
import Phaser from 'phaser';

export default class ParallaxSystem {
  constructor(scene, deviceConfig) {
    this.scene = scene;
    this.deviceConfig = deviceConfig;

    const W = scene.scale.width;
    const H = scene.scale.height;

    // Layer 1 — far stars (small, slow, dim)
    this.farStars = Array.from({ length: deviceConfig.starsFarCount }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.6 + Math.random() * 0.4,
      alpha: 0.15 + Math.random() * 0.2,
    }));

    // Layer 2 — mid stars (medium, faster, brighter)
    this.midStars = Array.from({ length: deviceConfig.starsMidCount }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1.0 + Math.random() * 0.8,
      alpha: 0.35 + Math.random() * 0.3,
    }));

    // Layer 3 — scrolling neon grid
    this.gridOffsetY = 0;
    this.gridBoost = 1.0;

    // Lightning bolts (level 5)
    this.lightning = [];

    // Graphics object (drawn behind everything)
    this.gfx = scene.add.graphics();
    this.gfx.setDepth(-10);
  }

  update(delta, level, W, H, palette, slowmo) {
    const dt = delta / 16;
    const speedMod = slowmo ? 0.3 : 1;

    // Move far stars
    this.farStars.forEach(s => {
      s.y += 0.4 * dt * speedMod;
      if (s.y > H) { s.y = 0; s.x = Math.random() * W; }
    });

    // Move mid stars
    this.midStars.forEach(s => {
      s.y += 1.2 * dt * speedMod;
      if (s.y > H) { s.y = 0; s.x = Math.random() * W; }
    });

    // Grid scroll with boost
    if (level >= 3) {
      const gridSpeed = 30 * dt * 0.016 * this.gridBoost;
      this.gridOffsetY = (this.gridOffsetY + gridSpeed) % 60;
      if (this.gridBoost > 1.0) {
        this.gridBoost = Math.max(1.0, this.gridBoost - 0.02 * dt);
      }
    }

    // Lightning (level 5)
    if (level >= 5) {
      if (Math.random() < 0.032) {
        this.lightning.push({
          x: Math.random() * W,
          alpha: 0.9,
          color: Math.random() > 0.5 ? 0xf472b6 : 0x818cf8,
        });
      }
      this.lightning = this.lightning.filter(l => l.alpha > 0.04);
      this.lightning.forEach(l => { l.alpha *= 0.78; });
    }

    this.redraw(W, H, level, palette, slowmo);
  }

  onLevelUp() {
    this.gridBoost = 3.0; // warp jump visual
  }

  redraw(W, H, level, palette, slowmo) {
    this.gfx.clear();

    // Background gradient (approximate with filled rect — Phaser Graphics)
    const bg1 = Phaser.Display.Color.HexStringToColor(palette.bg1);
    const bg2 = Phaser.Display.Color.HexStringToColor(palette.bg2);
    // Simple 2-stop vertical gradient approximation
    const steps = 8;
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const r = Math.round(bg1.red + (bg2.red - bg1.red) * t);
      const g = Math.round(bg1.green + (bg2.green - bg1.green) * t);
      const b = Math.round(bg1.blue + (bg2.blue - bg1.blue) * t);
      const color = Phaser.Display.Color.GetColor(r, g, b);
      const yStart = Math.floor(t * H);
      const yEnd = Math.floor(((i + 1) / steps) * H);
      this.gfx.fillStyle(color, 1);
      this.gfx.fillRect(0, yStart, W, yEnd - yStart + 1);
    }

    // Far stars (no glow for performance)
    this.farStars.forEach(s => {
      this.gfx.fillStyle(0xffffff, s.alpha);
      this.gfx.fillCircle(s.x, s.y, s.r);
    });

    // Mid stars
    this.midStars.forEach(s => {
      this.gfx.fillStyle(0xffffff, s.alpha);
      this.gfx.fillCircle(s.x, s.y, s.r);
    });

    // Grid scrolling neon (level 3+)
    if (level >= 3) {
      const gridAlpha = Math.min((level - 2) * 0.07, 0.18);
      const gridColor = parseInt(palette.word.replace('#', ''), 16);
      this.gfx.lineStyle(0.5, gridColor, gridAlpha);
      for (let x = 0; x < W; x += 60) {
        this.gfx.beginPath();
        this.gfx.moveTo(x, 0);
        this.gfx.lineTo(x, H);
        this.gfx.strokePath();
      }
      for (let y = -60 + this.gridOffsetY; y < H + 60; y += 60) {
        this.gfx.beginPath();
        this.gfx.moveTo(0, y);
        this.gfx.lineTo(W, y);
        this.gfx.strokePath();
      }
    }

    // Lightning bolts (level 5)
    if (level >= 5) {
      this.lightning.forEach(l => {
        this.gfx.lineStyle(1.5, l.color, l.alpha * 0.7);
        this.gfx.beginPath();
        let cx = l.x, cy = 0;
        this.gfx.moveTo(cx, cy);
        while (cy < H) {
          cx += (Math.random() - 0.5) * 50;
          cy += 25;
          this.gfx.lineTo(cx, cy);
        }
        this.gfx.strokePath();
      });
    }

    // Slowmo overlay tint
    if (slowmo) {
      this.gfx.fillStyle(0x38bdf8, 0.04);
      this.gfx.fillRect(0, 0, W, H);
    }
  }

  onLevelUp() {
    // Brief warp-jump flash effect — just regenerate lightning
    this.lightning = Array.from({ length: 3 }, () => ({
      x: Math.random() * this.scene.scale.width,
      alpha: 0.5 + Math.random() * 0.5,
      color: 0xffffff,
    }));
  }

  destroy() {
    if (this.gfx) this.gfx.destroy();
  }
}
