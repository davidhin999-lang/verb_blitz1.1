// Entity management system

import { createBeam, createParticle } from './engine.js';

// Entity manager class
export class EntityManager {
  constructor(game) {
    this.game = game;
  }

  // Word entities
  addWord(word) {
    this.game.words.push(word);
  }

  removeWord(wordId) {
    const idx = this.game.words.findIndex(w => w.id === wordId);
    if (idx > -1) {
      const word = this.game.words[idx];
      word.exploding = true;
      word.matched = 0;
    }
  }

  findWord(answer) {
    return this.game.words.find(w => !w.exploding && w.mode !== 'sort' && w.answer === answer);
  }

  findSortWord() {
    // Find the lowest sort-mode word on screen
    const sortWords = this.game.words.filter(w => !w.exploding && w.mode === 'sort');
    if (sortWords.length === 0) return null;
    return sortWords.reduce((lowest, word) => 
      word.y > lowest.y ? word : lowest
    );
  }

  // Beam entities
  addBeam(x1, y1, x2, y2) {
    this.game.beams.push(createBeam(x1, y1, x2, y2));
  }

  // Particle entities
  addExplosion(x, y, color = '#ff6b6b', count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = 30 + Math.random() * 50;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const size = 2 + Math.random() * 3;
      this.game.particles.push(createParticle(x, y, vx, vy, color, size));
    }
  }

  addSuccessParticles(x, y, color = '#4ade80') {
    for (let i = 0; i < 8; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 20 + Math.random() * 30;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed - 15;
      this.game.particles.push(createParticle(x, y, vx, vy, color, 2));
    }
  }

  // Lightning effects
  addLightning(x1, y1, x2, y2) {
    const points = [[x1, y1]];
    const steps = 8;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const x = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 30;
      const y = y1 + (y2 - y1) * t + (Math.random() - 0.5) * 30;
      points.push([x, y]);
    }
    points.push([x2, y2]);
    this.game.lightning.push({ points, life: 1 });
  }

  // Beat words (for successful hits)
  addBeatWord(text, x, y) {
    this.game.beatWords.push({
      text, x, y,
      life: 1,
      opacity: 1
    });
  }

  // Sentence bubbles (for fill-in mode)
  addSentenceBubble(text, x, y) {
    this.game.sentenceBubbles.push({
      text, x, y,
      life: 1,
      opacity: 1
    });
  }

  // Cleanup entities
  cleanup() {
    // Remove dead entities (handled by engine update)
    // This is mainly for explicit cleanup if needed
  }
}

// Hit processing system
export class HitProcessor {
  constructor(game, entities, audio) {
    this.game = game;
    this.entities = entities;
    this.audio = audio;
  }

  processHit(word, input) {
    if (!word || word.exploding) return false;

    // Mark as hit
    word.exploding = true;
    word.matched = 0;

    // Update stats
    const isRegular = word.regular;
    if (isRegular) {
      this.game.regCorrect++;
      this.game.regTotal++;
    } else {
      this.game.irrCorrect++;
      this.game.irrTotal++;
    }
    this.game.modeStats[word.mode].hit++;

    // Calculate score
    const baseScore = word.isBoss ? 30 : 10;
    const streakBonus = Math.floor(this.game.streak / 3) * 5;
    const modeBonus = word.mode === 'sort' ? 5 : word.mode === 'sentence' ? 8 : 0;
    const totalScore = baseScore + streakBonus + modeBonus;

    this.game.score += totalScore;
    this.game.hits.push({ base: word.base, past: word.past, regular: isRegular, mode: word.mode, pts: totalScore });

    // Update streak
    this.game.streak++;
    if (this.game.streak > this.game.bestStreak) {
      this.game.bestStreak = this.game.streak;
    }

    // Update combo
    if (this.game.streak >= 3) {
      this.game.combo = 1 + Math.floor(this.game.streak / 3) * 0.5;
    }

    // Visual effects
    const shipX = this.game.shipX * 900; // Assuming 900px width
    const shipY = 640; // Bottom of canvas
    this.entities.addBeam(shipX, shipY, word.x, word.y);
    this.entities.addExplosion(word.x, word.y, word.isBoss ? '#ff6b6b' : (isRegular ? '#7dd3fc' : '#fde68a'), word.isBoss ? 20 : 12);
    
    if (word.mode === 'sort') {
      this.entities.addBeatWord(word.regular ? 'REGULAR' : 'IRREGULAR', word.x, word.y - 30);
    } else if (word.mode === 'sentence') {
      this.entities.addSentenceBubble(word.past, word.x, word.y - 30);
    }

    // Audio feedback
    if (this.audio) {
      if (word.isBoss) {
        this.audio.playBossHit();
      } else if (word.mode === 'sort') {
        this.audio.playSort();
      } else {
        this.audio.playHit();
      }
    }

    // Screen shake for boss
    if (word.isBoss) {
      this.game.shake = 8;
      this.game.bossActive = false;
      this.entities.addLightning(word.x, 0, word.x, 700);
    }

    // Check power-ups
    this.checkPowerUps();

    // Check level progression
    this.checkLevelProgress();

    return true;
  }

  processMiss(input) {
    this.game.misses.push({ base: input, regular: false });
    this.game.streak = 0;
    this.game.combo = 1;
    if (this.audio) this.audio.playMiss();
  }

  checkPowerUps() {
    // Check for power-up unlocks
    if (this.game.streak === 3 && this.game.lastPowerStreak < 3) {
      this.activatePowerUp('SLOWMO');
      this.game.lastPowerStreak = 3;
    } else if (this.game.streak === 5 && this.game.lastPowerStreak < 5) {
      this.activatePowerUp('EMP');
      this.game.lastPowerStreak = 5;
    } else if (this.game.streak === 8 && this.game.lastPowerStreak < 8) {
      this.activatePowerUp('SHIELD');
      this.game.lastPowerStreak = 8;
    }
  }

  activatePowerUp(type) {
    const powerUp = {
      SLOWMO: { icon: '⏱', label: 'SLOW-MO', color: '#60a5fa', duration: 3000 },
      EMP: { icon: '💥', label: 'EMP BLAST', color: '#c084fc' },
      SHIELD: { icon: '🛡', label: 'SHIELD +1', color: '#4ade80' }
    }[type];

    switch (type) {
      case 'SLOWMO':
        this.game.slowmoTimer = powerUp.duration;
        if (this.audio) this.audio.playSlowmo();
        break;
      case 'EMP':
        // Destroy all non-boss words
        this.game.words.forEach(word => {
          if (!word.isBoss && !word.exploding) {
            this.entities.addExplosion(word.x, word.y, '#c084fc', 15);
            word.exploding = true;
            word.matched = 0;
          }
        });
        this.game.empFlash = 1;
        if (this.audio) this.audio.playEMP();
        break;
      case 'SHIELD':
        if (this.game.lives < 5) {
          this.game.lives++;
          this.game.shieldFlash = 1;
          if (this.audio) this.audio.playShield();
        }
        break;
    }

    this.game.powerUpReady = powerUp;
  }

  checkLevelProgress() {
    // Level progression thresholds
    const levelThresholds = [200, 500, 900, 1400, 2000];
    if (this.game.level < 5 && this.game.score >= levelThresholds[this.game.level - 1]) {
      this.game.level++;
      // Level up handled by UI component
    }
  }
}
