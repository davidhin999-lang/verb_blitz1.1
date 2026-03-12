// ══════════════════════════════════════════════════════════════════════════════
// ── BossScene — full boss phase, launched over GameScene ────────────────────
// ══════════════════════════════════════════════════════════════════════════════
import Phaser from 'phaser';
import { EventBus } from '../EventBus.js';
import { LEVEL_POOLS, VERB_MAP, BOSS_VERBS } from '../../game/constants.js';
import Boss from '../gameobjects/Boss.js';
import Minion from '../gameobjects/Minion.js';
import Ship from '../gameobjects/Ship.js';
import ParallaxSystem from '../systems/ParallaxSystem.js';
import ParticleSystem from '../systems/ParticleSystem.js';

export default class BossScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BossScene' });
  }

  create({ level, palette, deviceConfig, score, lives }) {
    this.level = level;
    this.palette = palette;
    this.deviceConfig = deviceConfig;
    this.defeated = false;
    this.currentInput = '';

    // Parallax
    this.parallax = new ParallaxSystem(this, deviceConfig);
    this.particleSystem = new ParticleSystem(this, deviceConfig);

    // Choose boss verb
    const bossBase = BOSS_VERBS[Math.floor(Math.random() * BOSS_VERBS.length)];
    const bossVerbData = VERB_MAP[bossBase];

    // Spawn boss
    this.boss = new Boss(this, level, bossVerbData, deviceConfig, palette);

    // Spawn minions
    this.minions = [];
    this.spawnMinions(3 + level);

    // Ship with physics for movement
    const W = this.scale.width;
    const H = this.scale.height;
    this.ship = new Ship(this, W / 2, H - 55, deviceConfig, palette);
    this.ship.bossMode = true;

    // Cursor keys
    this.cursors = this.input.keyboard.createCursorKeys();

    // Projectiles
    this.projectiles = [];
    this.projGfx = this.add.graphics().setDepth(14);

    // Beam graphics
    this.beamGfx = this.add.graphics().setDepth(15);
    this.beams = [];

    // ── EventBus listeners ──
    this._onInput = ({ val }) => {
      this.currentInput = val;
      this.checkBossInput(val);
    };
    EventBus.on('player-input', this._onInput);

    this._onRespawn = ({ count }) => this.spawnMinions(count);
    EventBus.on('boss-respawn-minions', this._onRespawn);

    this._onBossShoot = ({ x, y }) => this.fireProjectile(x, y);
    EventBus.on('boss-shoot', this._onBossShoot);

    this._onShipFire = ({ x, y }) => this.shipFire(x, y);
    EventBus.on('ship-fire', this._onShipFire);
  }

  spawnMinions(count) {
    // Destroy old
    this.minions.forEach(m => m.destroy());
    const pool = LEVEL_POOLS[Math.min(this.level - 1, LEVEL_POOLS.length - 1)];
    this.minions = Array.from({ length: count }, (_, i) => {
      const base = pool[Math.floor(Math.random() * pool.length)];
      const verbData = VERB_MAP[base];
      if (!verbData) return null;
      return new Minion(this, this.boss, i, count, verbData, this.deviceConfig);
    }).filter(Boolean);
  }

  checkBossInput(val) {
    if (this.defeated) return;

    // Check minions first
    const minionHit = this.minions.find(m => m.alive && m.verbData.past === val);
    if (minionHit) {
      minionHit.die();
      this.minions = this.minions.filter(m => m.alive);
      EventBus.emit('score-change', { score: 0, pts: 25 * this.level });
      EventBus.emit('clear-input');

      // All minions dead → expose boss
      if (this.minions.filter(m => m.alive).length === 0) {
        this.boss.phase = 'exposed';
      }
      return;
    }

    // Check boss word (exposed)
    if (this.boss.phase === 'exposed' && this.boss.bossVerbData.past === val) {
      const defeated = this.boss.takeDamage();
      EventBus.emit('score-change', { score: 0, pts: 100 * this.level });
      EventBus.emit('clear-input');

      if (defeated) {
        this.onBossDefeated();
      }
    }
  }

  shipFire(sx, sy) {
    // Find nearest target
    let target = null;
    const bx = this.boss.x, by = this.boss.y;

    // Alive minions
    const alive = this.minions.filter(m => m.alive);
    if (alive.length > 0) {
      let best = Infinity;
      alive.forEach(m => {
        const d = Math.hypot(m.x - sx, m.y - sy);
        if (d < best) { best = d; target = { x: m.x, y: m.y }; }
      });
    }

    if (!target && this.boss.phase === 'exposed') {
      target = { x: bx, y: by };
    }

    if (target) {
      this.beams.push({
        x1: sx, y1: sy,
        x2: target.x, y2: target.y,
        color: '#38bdf8',
        life: 8, maxLife: 8,
      });
    }
  }

  fireProjectile(bossX, bossY) {
    const angle = Phaser.Math.Angle.Between(bossX, bossY, this.ship.x, this.ship.y);
    const speed = 2.5 + this.level * 0.3;
    this.projectiles.push({
      x: bossX, y: bossY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
    });
  }

  onBossDefeated() {
    if (this.defeated) return;
    this.defeated = true;

    // Massive explosion
    this.particleSystem.spawnBossExplosion(this.boss.x, this.boss.y);

    const bonus = 200 + this.level * 100;
    EventBus.emit('boss-defeated', { bonus });

    this.time.delayedCall(2000, () => {
      // Notify GameScene
      const gameScene = this.scene.get('GameScene');
      if (gameScene && gameScene.onBossDefeated) {
        gameScene.onBossDefeated(bonus);
      }
      this.cleanup();
      this.scene.stop();
      this.scene.resume('GameScene');
    });
  }

  update(time, delta) {
    if (this.defeated && !this.boss) return;

    const W = this.scale.width;
    const H = this.scale.height;
    const dt = delta / 16;

    // Parallax
    this.parallax.update(delta, this.level, W, H, this.palette, false);

    // Boss
    this.boss.update(delta, time);

    // Minions
    this.minions.forEach(m => m.update(delta, time));

    // Ship
    this.ship.update(delta, time, true, 5, 5, 0, W);

    // Projectiles
    this.projGfx.clear();
    this.projectiles = this.projectiles.filter(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Draw
      this.projGfx.fillStyle(0xc084fc, 0.9);
      this.projGfx.fillCircle(p.x, p.y, 5);

      // Hit ship?
      const dist = Math.hypot(p.x - this.ship.x, p.y - this.ship.y);
      if (dist < 22) {
        EventBus.emit('life-change', { lives: -1 }); // signal to decrement
        return false;
      }

      // Off screen
      if (p.y > H + 20 || p.x < -20 || p.x > W + 20) return false;
      return true;
    });

    // Beams
    this.beamGfx.clear();
    this.beams = this.beams.filter(b => {
      b.life -= dt;
      if (b.life <= 0) return false;
      const a = b.life / b.maxLife;
      const colorInt = parseInt(b.color.replace('#', ''), 16);
      this.beamGfx.lineStyle(2 + a * 3, colorInt, a * 0.8);
      this.beamGfx.beginPath();
      this.beamGfx.moveTo(b.x1, b.y1);
      this.beamGfx.lineTo(b.x2, b.y2);
      this.beamGfx.strokePath();
      this.beamGfx.lineStyle(1, 0xffffff, a);
      this.beamGfx.beginPath();
      this.beamGfx.moveTo(b.x1, b.y1);
      this.beamGfx.lineTo(b.x2, b.y2);
      this.beamGfx.strokePath();
      return true;
    });
  }

  cleanup() {
    EventBus.off('player-input', this._onInput);
    EventBus.off('boss-respawn-minions', this._onRespawn);
    EventBus.off('boss-shoot', this._onBossShoot);
    EventBus.off('ship-fire', this._onShipFire);
    this.parallax.destroy();
    this.particleSystem.destroy();
  }

  shutdown() {
    this.cleanup();
  }
}
