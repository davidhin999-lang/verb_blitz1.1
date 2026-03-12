// Boss system for special encounters

import { VERB_MAP, BOSS_VERBS } from './verbs.js';

export class BossSystem {
  constructor(game, entities, audio) {
    this.game = game;
    this.entities = entities;
    this.audio = audio;
  }

  // Check if it's time to spawn a boss
  shouldSpawnBoss() {
    return !this.game.bossActive && 
           this.game.wordsSinceLastBoss >= 18 && 
           this.game.level >= 2;
  }

  // Spawn a boss word
  spawnBoss(canvas) {
    const existing = new Set(this.game.words.map(w => w.base));
    const bossPool = BOSS_VERBS.filter(b => !existing.has(b) && VERB_MAP[b]);
    
    if (bossPool.length === 0) return null;
    
    const base = bossPool[Math.floor(Math.random() * bossPool.length)];
    const verbData = VERB_MAP[base];
    
    this.game.wordsSinceLastBoss = 0;
    this.game.bossActive = true;
    
    if (this.audio) {
      this.audio.playBossAppear();
    }
    
    // Create boss word with enhanced properties
    const bossWord = {
      id: this.game.idCounter++,
      base, past: verbData.past, regular: verbData.regular,
      sentence: verbData.sentence, mode: 'destroy', isBoss: true,
      display: base, answer: verbData.past,
      prompt: verbData.regular ? '→ type past (-ed)' : '→ type past (irr.)',
      x: 80 + Math.random() * (canvas.width - 160),
      y: -45,
      speed: 0.5, // Bosses move slower
      color: '#ff6b6b', glow: '#ff4444',
      matched: 0, exploding: false, opacity: 1,
      wobble: Math.random() * Math.PI * 2,
      size: 28, // Larger size
      hp: 3, // Bosses take 3 hits to defeat
      phase: 1,
      shieldWords: [],
      attackTimer: 0,
      attackPattern: Math.random() > 0.5 ? 'spiral' : 'burst'
    };
    
    this.game.words.push(bossWord);
    return bossWord;
  }

  // Update boss behavior
  updateBoss(boss, dt) {
    if (!boss || !boss.isBoss) return;
    
    boss.attackTimer += dt;
    
    // Boss attack patterns
    if (boss.attackTimer > 3000) { // Attack every 3 seconds
      this.performBossAttack(boss);
      boss.attackTimer = 0;
    }
    
    // Phase transitions based on HP
    if (boss.hp <= 2 && boss.phase === 1) {
      boss.phase = 2;
      boss.speed *= 1.3; // Speed up in phase 2
      if (this.audio) this.audio.playBossPhase();
    } else if (boss.hp <= 1 && boss.phase === 2) {
      boss.phase = 3;
      boss.speed *= 1.5; // Speed up more in phase 3
      if (this.audio) this.audio.playBossPhase();
    }
  }

  // Perform boss attack
  performBossAttack(boss) {
    const canvas = { width: 900, height: 700 }; // Assuming fixed canvas size
    
    switch (boss.attackPattern) {
      case 'spiral':
        this.spiralAttack(boss, canvas);
        break;
      case 'burst':
        this.burstAttack(boss, canvas);
        break;
      default:
        this.burstAttack(boss, canvas);
    }
  }

  // Spiral attack pattern
  spiralAttack(boss, canvas) {
    const numProjectiles = 6;
    const centerX = boss.x;
    const centerY = boss.y;
    
    for (let i = 0; i < numProjectiles; i++) {
      const angle = (Math.PI * 2 * i) / numProjectiles + Date.now() * 0.001;
      const radius = 50;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      
      // Create projectile-like particles
      for (let i = 0; i < 6; i++) {
        const pAngle = (Math.PI * 2 * i) / 6;
        const speed = 40;
        const vx = Math.cos(pAngle) * speed;
        const vy = Math.sin(pAngle) * speed;
        this.entities.game.particles.push({
          x, y, vx, vy,
          life: 1, opacity: 1,
          color: '#ff6b6b', size: 4
        });
      }
    }
    
    // Add visual effect
    this.entities.addLightning(centerX, 0, centerX, canvas.height);
  }

  // Burst attack pattern
  burstAttack(boss, canvas) {
    const numProjectiles = 8;
    const centerX = boss.x;
    const centerY = boss.y;
    
    for (let i = 0; i < numProjectiles; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 40;
      const x = centerX + Math.cos(angle) * 30;
      const y = centerY + Math.sin(angle) * 30;
      
      this.entities.game.particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1, opacity: 1,
          color: '#ff4444', size: 3
        });
    }
    
    // Screen shake
    this.game.shake = 4;
  }

  // Handle boss being hit
  hitBoss(boss, damage = 1) {
    if (!boss || !boss.isBoss || boss.exploding) return false;
    
    boss.hp -= damage;
    
    // Visual feedback for hit
    this.entities.addExplosion(boss.x, boss.y, '#ff6b6b', 8);
    
    if (boss.hp <= 0) {
      // Boss defeated
      this.defeatBoss(boss);
      return true;
    } else {
      // Boss damaged but not defeated
      if (this.audio) this.audio.playBossHit();
      
      // Phase transition effects
      if (boss.hp === 2 && boss.phase === 1) {
        this.entities.addLightning(boss.x, 0, boss.x, 700);
        this.game.shake = 6;
      } else if (boss.hp === 1 && boss.phase === 2) {
        this.entities.addLightning(0, boss.y, 900, boss.y);
        this.game.shake = 8;
      }
      
      return false;
    }
  }

  // Boss defeated
  defeatBoss(boss) {
    boss.exploding = true;
    boss.matched = 0;
    
    // Massive explosion effect
    this.entities.addExplosion(boss.x, boss.y, '#ff6b6b', 30);
    this.entities.addExplosion(boss.x, boss.y, '#ff4444', 20);
    this.entities.addExplosion(boss.x, boss.y, '#ffaa00', 15);
    
    // Lightning celebration
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        const x1 = Math.random() * 900;
        const x2 = Math.random() * 900;
        this.entities.addLightning(x1, 0, x2, 700);
      }, i * 100);
    }
    
    // Screen shake
    this.game.shake = 12;
    
    // Clear boss flag
    this.game.bossActive = false;
    
    // Audio feedback
    if (this.audio) this.audio.playBossDefeat();
    
    // Bonus score
    const bossBonus = 100;
    this.game.score += bossBonus;
    
    // Add to hits with special marker
    this.game.hits.push({
      base: boss.base, past: boss.past, regular: boss.regular,
      mode: 'boss', pts: bossBonus, bossDefeat: true
    });
  }

  // Get boss status for UI
  getBossStatus() {
    const boss = this.game.words.find(w => w.isBoss && !w.exploding);
    if (!boss) return null;
    
    return {
      base: boss.base,
      hp: boss.hp,
      maxHp: 3,
      phase: boss.phase,
      attackPattern: boss.attackPattern,
      nextAttackIn: Math.max(0, 3000 - boss.attackTimer)
    };
  }

  // Reset boss system
  reset() {
    this.game.bossActive = false;
    this.game.wordsSinceLastBoss = 0;
  }
}

// Boss attack patterns enum
export const BOSS_PATTERNS = {
  SPIRAL: 'spiral',
  BURST: 'burst',
  WAVE: 'wave',
  CROSS: 'cross'
};

// Boss phases
export const BOSS_PHASES = {
  PHASE_1: 1,
  PHASE_2: 2,
  PHASE_3: 3
};
