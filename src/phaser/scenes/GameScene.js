// ══════════════════════════════════════════════════════════════════════════════
// ── GameScene — main loop: asteroids, input, power-ups, level-up ────────────
// ══════════════════════════════════════════════════════════════════════════════
import Phaser from 'phaser';
import { EventBus } from '../EventBus.js';
import {
  VERB_PAIRS, LEVEL_POOLS, VERB_MAP, BOSS_VERBS,
  MODE_WEIGHTS, LEVEL_CFG, PALETTE, STREAK_LABELS,
  BOSS_TRIGGER_EVERY, getDeviceConfig,
} from '../../game/constants.js';
import Asteroid from '../gameobjects/Asteroid.js';
import Ship from '../gameobjects/Ship.js';
import ParallaxSystem from '../systems/ParallaxSystem.js';
import ParticleSystem from '../systems/ParticleSystem.js';
import PowerUpSystem from '../systems/PowerUpSystem.js';
import GrammarTip from '../systems/GrammarTip.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    this.deviceConfig = this.registry.get('deviceConfig') || getDeviceConfig(false, false);
    this.level = 1;
    this.levelCfg = LEVEL_CFG[0];
    this.palette = PALETTE[0];
    this.score = 0;
    this.lives = 5;
    this.combo = 1;
    this.wordsCorrect = 0;
    this.wordsTyped = 0;
    this.bossesDefeated = 0;
    this.currentInput = '';
    this.gameActive = false;
    this.asteroids = [];
    this.beams = [];
    this.beatWords = [];
    this.sentenceBubbles = [];

    // Stats
    this.hits = [];
    this.misses = [];
    this.regCorrect = 0;
    this.regTotal = 0;
    this.irrCorrect = 0;
    this.irrTotal = 0;
    this.modeStats = {
      destroy: { hit: 0, miss: 0 },
      reverse: { hit: 0, miss: 0 },
      sort: { hit: 0, miss: 0 },
      sentence: { hit: 0, miss: 0 },
    };

    // Systems
    this.parallax = new ParallaxSystem(this, this.deviceConfig);
    this.particleSystem = new ParticleSystem(this, this.deviceConfig);
    this.powerUp = new PowerUpSystem(this);
    this.grammarTip = new GrammarTip(this);

    // Ship
    const W = this.scale.width;
    const H = this.scale.height;
    const shipY = H * 0.75;
    this.ship = new Ship(this, W / 2, shipY, this.deviceConfig, this.palette);
    this.dangerZoneY = H * 0.70;

    // Beam graphics
    this.beamGfx = this.add.graphics().setDepth(15);

    // Beat words container
    this.beatWordTexts = [];

    // Cursor keys for boss mode
    this.cursors = this.input.keyboard.createCursorKeys();

    // Shake camera ref
    this.shakeIntensity = 0;

    // ── EventBus listeners ──
    EventBus.on('start-game', ({ level }) => {
      this.startGame(level);
    });

    // Tell React we're ready to receive start-game
    EventBus.emit('scene-ready');

    EventBus.on('player-input', ({ val }) => {
      this.currentInput = val;
      this.checkAnswer(val);
    });

    EventBus.on('sort-input', ({ key }) => {
      this.handleSortInput(key);
    });

    EventBus.on('emp-blast', () => {
      this.empBlast();
    });

    EventBus.on('shield-plus', () => {
      this.lives = Math.min(this.lives + 1, 7);
      EventBus.emit('life-change', { lives: this.lives });
    });

    // Mouse/touch ship tracking (normal mode)
    this.input.on('pointermove', (pointer) => {
      if (!this.gameActive) return;
      this.ship.targetX = pointer.x / this.scale.width;
    });

    // Resume from boss scene
    this.events.on('resume', () => {
      if (this.spawnTimer) this.spawnTimer.paused = false;
    });
  }

  startGame(level) {
    this.level = level;
    this.levelCfg = LEVEL_CFG[level - 1];
    this.palette = PALETTE[level - 1];
    this.score = 0;
    this.lives = 5;
    this.combo = 1;
    this.wordsCorrect = 0;
    this.wordsTyped = 0;
    this.bossesDefeated = 0;
    this.currentInput = '';
    this.gameActive = true;

    // Reset stats
    this.hits = [];
    this.misses = [];
    this.regCorrect = 0;
    this.regTotal = 0;
    this.irrCorrect = 0;
    this.irrTotal = 0;
    this.modeStats = {
      destroy: { hit: 0, miss: 0 },
      reverse: { hit: 0, miss: 0 },
      sort: { hit: 0, miss: 0 },
      sentence: { hit: 0, miss: 0 },
    };

    // Reset power-ups
    this.powerUp.resetStreak();

    // Clean up old asteroids
    this.asteroids.forEach(a => a.destroy());
    this.asteroids = [];
    this.beams = [];
    this.beatWordTexts.forEach(t => t.destroy());
    this.beatWordTexts = [];

    // Reset ship
    this.ship.palette = this.palette;
    this.ship.targetX = 0.5;
    this.ship.x = this.scale.width / 2;
    this.ship.y = this.scale.height * 0.75;
    this.dangerZoneY = this.scale.height * 0.70;

    // Start spawn timer
    if (this.spawnTimer) this.spawnTimer.destroy();
    this.spawnTimer = this.time.addEvent({
      delay: this.levelCfg.spawnMs,
      callback: this.spawnAsteroid,
      callbackScope: this,
      loop: true,
    });

    // Spawn first asteroid immediately
    this.time.delayedCall(500, () => this.spawnAsteroid());
  }

  // ── Pick challenge mode weighted by level ──
  pickMode() {
    const w = MODE_WEIGHTS[this.level] || MODE_WEIGHTS[1];
    const entries = Object.entries(w);
    const total = entries.reduce((s, e) => s + e[1], 0);
    let r = Math.random() * total;
    for (const [mode, weight] of entries) {
      r -= weight;
      if (r <= 0) return mode;
    }
    return 'destroy';
  }

  spawnAsteroid() {
    if (!this.gameActive) return;

    const cfg = this.levelCfg;
    const active = this.asteroids.filter(a => !a.exploding);
    const maxWords = Math.floor(cfg.maxWords * this.deviceConfig.maxWordsFactor);
    if (active.length >= maxWords) return;

    const pool = LEVEL_POOLS[Math.min(this.level - 1, LEVEL_POOLS.length - 1)];
    const existing = new Set(this.asteroids.map(a => a.verbData.base));
    const available = pool.filter(b => !existing.has(b) && VERB_MAP[b]);
    if (!available.length) return;

    const base = available[Math.floor(Math.random() * available.length)];
    const verbData = VERB_MAP[base];
    const mode = this.pickMode();
    const margin = 80;
    const W = this.scale.width;
    const x = margin + Math.random() * (W - margin * 2);

    const asteroid = new Asteroid(
      this, x, verbData, mode, this.level,
      this.deviceConfig, this.palette
    );
    this.asteroids.push(asteroid);
  }

  checkAnswer(val) {
    if (!this.gameActive) return;

    const hit = this.asteroids.find(a =>
      !a.exploding && a.mode !== 'sort' && a.answer === val
    );
    if (!hit) return;

    this.processHit(hit, hit.mode);
    EventBus.emit('clear-input');
  }

  handleSortInput(key) {
    if (!this.gameActive) return;

    const sortWords = this.asteroids
      .filter(a => !a.exploding && a.mode === 'sort')
      .sort((a, b) => b.y - a.y);
    if (sortWords.length === 0) return;

    const target = sortWords[0];
    if (target.answer === key) {
      this.processHit(target, 'sort');
    } else {
      // Wrong sort
      target.explode();
      this.asteroids = this.asteroids.filter(a => a !== target);
      this.lives--;
      this.shakeIntensity = 6;
      this.powerUp.onMiss();
      this.misses.push({ base: target.verbData.base, past: target.verbData.past, regular: target.verbData.regular, mode: 'sort' });
      if (target.verbData.regular) this.regTotal++; else this.irrTotal++;
      this.modeStats.sort.miss++;
      EventBus.emit('life-change', { lives: this.lives });
      if (this.lives <= 0) this.gameOver();
    }
  }

  processHit(hit, mode) {
    hit.explode();
    this.asteroids = this.asteroids.filter(a => a !== hit);

    const lv = this.level;
    const pal = this.palette;

    // Streak & combo
    this.powerUp.onCorrectAnswer();
    const streak = this.powerUp.streak;
    this.combo = Math.min(1 + Math.floor(streak / 3) * 0.5, 4);

    // Score
    const basePts = (8 + hit.answer.length * 4 + (hit.verbData.regular ? 0 : 5)) * lv;
    const pts = Math.round(basePts * this.combo);
    this.score += pts;
    this.wordsCorrect++;
    this.wordsTyped++;

    // Stats
    this.hits.push({ base: hit.verbData.base, past: hit.verbData.past, regular: hit.verbData.regular, mode });
    if (hit.verbData.regular) { this.regCorrect++; this.regTotal++; }
    else { this.irrCorrect++; this.irrTotal++; }
    if (this.modeStats[mode]) this.modeStats[mode].hit++;

    // Beam from ship to asteroid
    const W = this.scale.width;
    const H = this.scale.height;
    this.beams.push({
      x1: this.ship.x, y1: this.ship.y - 15,
      x2: hit.x, y2: hit.y,
      color: hit.verbData.regular ? pal.word : '#fde68a',
      life: 12, maxLife: 12,
    });

    // Shake at higher levels
    if (lv >= 3) {
      this.shakeIntensity = Math.max(this.shakeIntensity, lv >= 4 ? 10 : 5);
      this.particleSystem.spawnSparks(hit.x, hit.y, '#ffffff');
    }

    // Beat word (floating score text)
    const bwText = mode === 'reverse' ? hit.verbData.base.toUpperCase() : hit.verbData.past.toUpperCase();
    const bwSize = lv >= 4 ? 48 : lv >= 3 ? 40 : lv >= 2 ? 34 : 28;
    const bw = this.add.text(
      W / 2 + (Math.random() - 0.5) * 100,
      H * 0.42 + (Math.random() - 0.5) * 80,
      bwText, {
        fontFamily: "'Courier New', monospace",
        fontSize: bwSize,
        fontStyle: '900',
        color: hit.verbData.regular ? pal.word : '#fde68a',
      }
    ).setOrigin(0.5).setDepth(25);
    this.beatWordTexts.push(bw);
    this.tweens.add({
      targets: bw,
      y: bw.y - 40,
      alpha: 0,
      scaleX: 0.7,
      scaleY: 0.7,
      duration: 1200,
      ease: 'Power2',
      onComplete: () => {
        bw.destroy();
        this.beatWordTexts = this.beatWordTexts.filter(t => t !== bw);
      },
    });

    // Streak label
    const streakLabel = STREAK_LABELS[Math.min(streak, STREAK_LABELS.length - 1)] || '';

    // Emit score change to React
    EventBus.emit('score-change', {
      score: this.score, pts, word: hit.verbData.base,
      regular: hit.verbData.regular, combo: this.combo, streakLabel, mode,
      past: hit.verbData.past,
    });

    // Level up check
    const nextThreshold = LEVEL_CFG[lv - 1].nextScore;
    if (this.score >= nextThreshold && lv < 5) {
      this.levelUp();
    }

    // Boss trigger
    if (this.level >= 3 && this.wordsCorrect % BOSS_TRIGGER_EVERY === 0) {
      this.launchBoss();
    }
  }

  levelUp() {
    this.level++;
    this.levelCfg = LEVEL_CFG[this.level - 1];
    this.palette = PALETTE[this.level - 1];
    this.ship.palette = this.palette;
    this.shakeIntensity = 22;

    // Reset power streaks on level up
    this.powerUp.onLevelUp();

    // Warp jump effect
    this.parallax.onLevelUp();

    // Update spawn timer
    if (this.spawnTimer) this.spawnTimer.destroy();
    this.spawnTimer = this.time.addEvent({
      delay: this.levelCfg.spawnMs,
      callback: this.spawnAsteroid,
      callbackScope: this,
      loop: true,
    });

    // Grammar tip
    const tip = this.grammarTip.showRandom();

    // Emit level up
    EventBus.emit('level-up', {
      level: this.level,
      name: this.levelCfg.name,
      tip,
    });
  }

  launchBoss() {
    if (this.spawnTimer) this.spawnTimer.paused = true;
    EventBus.emit('boss-incoming');

    this.time.delayedCall(1500, () => {
      this.scene.pause();
      this.scene.launch('BossScene', {
        level: this.level,
        palette: this.palette,
        deviceConfig: this.deviceConfig,
        score: this.score,
        lives: this.lives,
      });
    });
  }

  empBlast() {
    // Destroy all active asteroids
    const toDestroy = [...this.asteroids.filter(a => !a.exploding)];
    toDestroy.forEach(a => {
      a.explode();
      this.score += 5 * this.level;
    });
    this.asteroids = this.asteroids.filter(a => !toDestroy.includes(a));
    EventBus.emit('score-change', { score: this.score, pts: 0 });
  }

  gameOver() {
    this.gameActive = false;
    if (this.spawnTimer) this.spawnTimer.destroy();

    EventBus.emit('game-over', {
      score: this.score,
      level: this.level,
      bestStreak: this.powerUp.bestStreak,
      hits: [...this.hits],
      misses: [...this.misses],
      regCorrect: this.regCorrect,
      regTotal: this.regTotal,
      irrCorrect: this.irrCorrect,
      irrTotal: this.irrTotal,
      bossesDefeated: this.bossesDefeated,
      wordsTyped: this.wordsTyped,
    });
  }

  update(time, delta) {
    if (!this.gameActive) return;

    const W = this.scale.width;
    const H = this.scale.height;
    const dt = delta / 16;

    // Update systems
    this.parallax.update(delta, this.level, W, H, this.palette, this.powerUp.slowmoActive);
    this.powerUp.update(delta);

    const speedFactor = this.powerUp.getSpeedFactor() * this.deviceConfig.speedFactor;

    // Update ship
    this.ship.update(delta, time, false, this.lives, 5, this.powerUp.shieldFlash, W);

    // Update asteroids
    const toRemove = [];
    this.asteroids.forEach(asteroid => {
      if (asteroid.exploding) return;

      // Fall
      asteroid.y += this.levelCfg.speed * speedFactor * dt;

      // Update display
      asteroid.update(delta, time, this.dangerZoneY, this.currentInput);

      // Hit bottom — miss
      if (asteroid.y > H + 20) {
        toRemove.push(asteroid);
        this.lives--;
        this.shakeIntensity = this.level >= 4 ? 14 : this.level >= 3 ? 8 : 4;
        this.powerUp.onMiss();
        this.misses.push({
          base: asteroid.verbData.base,
          past: asteroid.verbData.past,
          regular: asteroid.verbData.regular,
          mode: asteroid.mode,
        });
        if (asteroid.verbData.regular) this.regTotal++;
        else this.irrTotal++;
        if (asteroid.mode && this.modeStats[asteroid.mode]) {
          this.modeStats[asteroid.mode].miss++;
        }
        EventBus.emit('life-change', { lives: this.lives });
        if (this.lives <= 0) this.gameOver();
      }
    });

    // Remove missed asteroids
    toRemove.forEach(a => {
      a.destroy();
      this.asteroids = this.asteroids.filter(ast => ast !== a);
    });

    // Draw beams
    this.beamGfx.clear();
    this.beams = this.beams.filter(b => {
      b.life -= dt;
      if (b.life <= 0) return false;
      const a = b.life / b.maxLife;
      const colorInt = parseInt(b.color.replace('#', ''), 16);
      // Outer glow
      this.beamGfx.lineStyle(2 + a * 3, colorInt, a * 0.8);
      this.beamGfx.beginPath();
      this.beamGfx.moveTo(b.x1, b.y1);
      this.beamGfx.lineTo(b.x2, b.y2);
      this.beamGfx.strokePath();
      // Inner core
      this.beamGfx.lineStyle(1, 0xffffff, a);
      this.beamGfx.beginPath();
      this.beamGfx.moveTo(b.x1, b.y1);
      this.beamGfx.lineTo(b.x2, b.y2);
      this.beamGfx.strokePath();
      return true;
    });

    // Camera shake
    if (this.shakeIntensity > 0) {
      this.cameras.main.setScroll(
        (Math.random() - 0.5) * this.shakeIntensity,
        (Math.random() - 0.5) * this.shakeIntensity
      );
      this.shakeIntensity = Math.max(0, this.shakeIntensity - this.shakeIntensity * 0.14 - 0.25);
    } else {
      this.cameras.main.setScroll(0, 0);
    }
  }

  // Called from BossScene when boss is defeated
  onBossDefeated(bonus) {
    this.score += bonus;
    this.bossesDefeated++;
    EventBus.emit('score-change', { score: this.score, pts: bonus });
  }

  shutdown() {
    EventBus.off('start-game');
    EventBus.off('player-input');
    EventBus.off('sort-input');
    EventBus.off('emp-blast');
    EventBus.off('shield-plus');
    if (this.spawnTimer) this.spawnTimer.destroy();
    this.parallax.destroy();
    this.particleSystem.destroy();
  }
}
