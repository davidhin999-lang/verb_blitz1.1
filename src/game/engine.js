// Game engine core - update and render logic

import { LEVEL_CFG, PALETTE, VERB_MAP, BOSS_VERBS, CHALLENGE_MODES, MODE_UNLOCK, MODE_WEIGHTS, LEVEL_POOLS } from './verbs.js';

// Entity creation functions
export function createWord(id, base, verbData, mode, x, y, speed, isBoss = false) {
  const isIrr = !verbData.regular;
  const wordColor = isBoss ? '#ff6b6b' : isIrr ? '#fde68a' : PALETTE[0].word;
  const wordGlow = isBoss ? '#ff4444' : isIrr ? '#fbbf24' : PALETTE[0].glow;
  const speedMult = isBoss ? 0.5 : mode === 'sentence' ? 0.6 : 1;
  
  let display, answer, prompt;
  if (mode === 'destroy') {
    display = base; answer = verbData.past;
    prompt = isIrr ? '→ type past (irr.)' : '→ type past (-ed)';
  } else if (mode === 'reverse') {
    display = verbData.past; answer = base;
    prompt = '→ type base form';
  } else if (mode === 'sort') {
    display = base; answer = isIrr ? 'i' : 'r';
    prompt = 'press R (regular) or I (irregular)';
  } else {
    display = verbData.sentence.replace('___', '____');
    answer = verbData.past;
    prompt = '→ fill the blank';
  }

  return {
    id, base, past: verbData.past, regular: verbData.regular,
    sentence: verbData.sentence, mode, isBoss,
    display, answer, prompt,
    x, y: -45,
    speed: speed * speedMult,
    color: wordColor, glow: wordGlow,
    matched: 0, exploding: false, opacity: 1, wobble: Math.random() * Math.PI * 2,
    size: isBoss ? 28 : mode === 'sentence' ? 14 : 20,
  };
}

export function createBeam(x1, y1, x2, y2) {
  return {
    x1, y1, x2, y2,
    life: 1, opacity: 1,
    color: '#00ffff',
    width: 2
  };
}

export function createParticle(x, y, vx, vy, color, size = 2) {
  return {
    x, y, vx, vy,
    life: 1, opacity: 1,
    color, size
  };
}

export function createStar() {
  return {
    x: Math.random() * 900,
    y: Math.random() * 700,
    r: Math.random() * 1.5 + 0.3,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.22 + 0.06
  };
}

// Game state initialization
export function makeGame(startLevel = 1) {
  return {
    words: [], particles: [], lightning: [], beatWords: [], sentenceBubbles: [], beams: [],
    stars: Array.from({length: 180}, createStar),
    score: 0, lives: 5, level: startLevel, shake: 0, idCounter: 0, currentInput: '', active: true, _lastTs: null,
    streak: 0, bestStreak: 0, combo: 1,
    hits: [], misses: [], regCorrect: 0, regTotal: 0, irrCorrect: 0, irrTotal: 0,
    shipX: 0.5, shipTargetX: 0.5,
    slowmoTimer: 0, empFlash: 0, shieldFlash: 0,
    powerUpReady: null,
    lastPowerStreak: 0,
    wordsSinceLastBoss: 0, bossActive: false,
    modeStats: {destroy: {hit: 0, miss: 0}, reverse: {hit: 0, miss: 0}, sort: {hit: 0, miss: 0}, sentence: {hit: 0, miss: 0}},
    interlude: null, interludeTimer: 0,
  };
}

// Update functions
export function updateGame(game, dt, audio) {
  if (!game.active || game.interlude) return;

  // Update timers
  if (game.slowmoTimer > 0) game.slowmoTimer = Math.max(0, game.slowmoTimer - dt);
  if (game.empFlash > 0) game.empFlash = Math.max(0, game.empFlash - dt);
  if (game.shieldFlash > 0) game.shieldFlash = Math.max(0, game.shieldFlash - dt);
  if (game.interludeTimer > 0) game.interludeTimer = Math.max(0, game.interludeTimer - dt);
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 3);

  // Update ship position (smooth follow)
  const shipSpeed = 0.15;
  game.shipX += (game.shipTargetX - game.shipX) * shipSpeed;

  // Update stars
  game.stars.forEach(star => {
    star.phase += star.speed * dt * 0.001;
    star.y += star.speed * dt * 0.05;
    if (star.y > 700) {
      star.y = -10;
      star.x = Math.random() * 900;
    }
  });

  // Update words
  const speedMult = game.slowmoTimer > 0 ? 0.35 : 1;
  game.words.forEach(word => {
    if (!word.exploding) {
      word.y += word.speed * dt * 0.06 * speedMult;
      word.wobble += dt * 0.003;
      if (word.mode === 'sort') {
        word.x += Math.sin(word.wobble) * dt * 0.08;
      }
    } else {
      word.matched = Math.min(1, word.matched + dt * 0.006);
      word.opacity = Math.max(0, 1 - word.matched);
      if (word.matched >= 1) {
        const idx = game.words.indexOf(word);
        if (idx > -1) game.words.splice(idx, 1);
      }
    }
  });

  // Update beams
  game.beams = game.beams.filter(beam => {
    beam.life = Math.max(0, beam.life - dt * 0.008);
    beam.opacity = beam.life;
    return beam.life > 0;
  });

  // Update particles
  game.particles = game.particles.filter(p => {
    p.x += p.vx * dt * 0.06;
    p.y += p.vy * dt * 0.06;
    p.vy += dt * 0.0003;
    p.life = Math.max(0, p.life - dt * 0.004);
    p.opacity = p.life;
    return p.life > 0 && p.y < 700;
  });

  // Update lightning
  game.lightning = game.lightning.filter(l => {
    l.life = Math.max(0, l.life - dt * 0.005);
    return l.life > 0;
  });

  // Update beat words
  game.beatWords = game.beatWords.filter(w => {
    w.life = Math.max(0, w.life - dt * 0.003);
    w.y -= dt * 0.02;
    w.opacity = w.life;
    return w.life > 0;
  });

  // Update sentence bubbles
  game.sentenceBubbles = game.sentenceBubbles.filter(b => {
    b.life = Math.max(0, b.life - dt * 0.002);
    b.y -= dt * 0.015;
    b.opacity = b.life;
    return b.life > 0;
  });

  // Check word collisions (bottom of screen)
  game.words.forEach(word => {
    if (!word.exploding && word.y > 620) {
      word.exploding = true;
      word.matched = 0.5;
      game.lives--;
      game.streak = 0;
      game.combo = 1;
      game.modeStats[word.mode].miss++;
      if (audio) audio.playMiss();
    }
  });

  // Check game over
  if (game.lives <= 0) {
    game.active = false;
  }
}

// Render functions
export function renderGame(ctx, game, canvas) {
  const pal = PALETTE[game.level - 1] || PALETTE[0];
  
  // Clear canvas
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Apply screen shake
  if (game.shake > 0) {
    ctx.save();
    const shakeX = (Math.random() - 0.5) * game.shake * 2;
    const shakeY = (Math.random() - 0.5) * game.shake * 2;
    ctx.translate(shakeX, shakeY);
  }

  // Draw stars
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  game.stars.forEach(star => {
    const alpha = 0.3 + Math.sin(star.phase) * 0.3;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Draw lightning
  game.lightning.forEach(l => {
    ctx.strokeStyle = `rgba(147, 197, 253, ${l.life * 0.4})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    l.points.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
  });

  // Draw beat words
  game.beatWords.forEach(w => {
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillStyle = `rgba(255, 255, 255, ${w.opacity * 0.7})`;
    ctx.fillText(w.text, w.x, w.y);
  });

  // Draw sentence bubbles
  game.sentenceBubbles.forEach(b => {
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.fillStyle = `rgba(74, 222, 128, ${b.opacity * 0.8})`;
    ctx.fillText(b.text, b.x, b.y);
  });

  // Draw words
  game.words.forEach(word => {
    ctx.save();
    ctx.globalAlpha = word.opacity;
    ctx.translate(word.x, word.y);

    // Boss glow
    if (word.isBoss) {
      const glowRadius = 35 + Math.sin(Date.now() * 0.003) * 5;
      const grd = ctx.createRadialGradient(0, 0, 10, 0, 0, glowRadius);
      grd.addColorStop(0, 'rgba(255, 68, 68, 0.3)');
      grd.addColorStop(1, 'rgba(255, 68, 68, 0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Word background
    const bgColor = word.exploding ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.6)';
    ctx.fillStyle = bgColor;
    rrect(ctx, -word.size*2.5, -word.size*0.8, word.size*5, word.size*1.6, 4);
    ctx.fill();

    // Mode badge
    const badgeColors = {
      destroy: '#7dd3fc', reverse: '#c084fc', sort: '#fde68a', sentence: '#4ade80'
    };
    ctx.fillStyle = badgeColors[word.mode];
    ctx.fillRect(-word.size*2.5, -word.size*1.1, word.size*1.2, word.size*0.4);
    ctx.fillStyle = '#000';
    ctx.font = `bold ${word.size*0.35}px "Courier New", monospace`;
    ctx.fillText(word.mode[0].toUpperCase(), -word.size*2.2, -word.size*0.85);

    // Word text
    ctx.font = `bold ${word.size}px "Courier New", monospace`;
    ctx.fillStyle = word.color;
    ctx.shadowColor = word.glow;
    ctx.shadowBlur = word.exploding ? 30 : 12;
    ctx.textAlign = 'center';
    ctx.fillText(word.display, 0, word.size*0.25);
    ctx.shadowBlur = 0;

    // Prompt
    ctx.font = `${word.size*0.45}px "Courier New", monospace`;
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillText(word.prompt, 0, word.size*0.8);

    ctx.restore();
  });

  // Draw beams
  game.beams.forEach(beam => {
    ctx.strokeStyle = `rgba(0, 255, 255, ${beam.opacity})`;
    ctx.lineWidth = beam.width;
    ctx.shadowColor = '#00ffff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(beam.x1, beam.y1);
    ctx.lineTo(beam.x2, beam.y2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  });

  // Draw particles
  game.particles.forEach(p => {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.opacity;
    ctx.fillRect(p.x - p.size/2, p.y - p.size/2, p.size, p.size);
  });
  ctx.globalAlpha = 1;

  // Draw ship
  const shipX = game.shipX * canvas.width;
  const shipY = canvas.height - 60;
  drawShip(ctx, shipX, shipY, 20, '#60a5fa', '#00ffff', game._lastTs && Math.sin(game._lastTs * 0.008) > 0);

  // Draw ship shield segments
  const shieldRadius = 35;
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI/2 + (i * Math.PI * 2) / 5;
    const x = shipX + Math.cos(angle) * shieldRadius;
    const y = shipY + Math.sin(angle) * shieldRadius;
    ctx.fillStyle = i < game.lives ? `rgba(255, 107, 107, ${0.3 + Math.sin(Date.now() * 0.003 + i) * 0.2})` : 'rgba(255,255,255,0.05)';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Power-up overlays
  if (game.slowmoTimer > 0) {
    ctx.fillStyle = 'rgba(96, 165, 250, 0.08)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (game.empFlash > 0) {
    ctx.fillStyle = `rgba(192, 132, 252, ${game.empFlash * 0.15})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (game.shieldFlash > 0) {
    ctx.fillStyle = `rgba(74, 222, 128, ${game.shieldFlash * 0.12})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  if (game.shake > 0) ctx.restore();
}

// Helper functions
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI/2, 0);
  ctx.lineTo(x + w, y + h - r);
  ctx.arc(x + w - r, y + h - r, r, 0, Math.PI/2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + h - r, r, Math.PI/2, Math.PI);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, -Math.PI/2);
  ctx.closePath();
}

function drawShip(ctx, sx, sy, size, color, glow, thrust) {
  ctx.save();
  ctx.translate(sx, sy);
  
  // Thrust flame
  if (thrust) {
    ctx.beginPath();
    ctx.moveTo(-size*0.3, size*0.4);
    ctx.lineTo(0, size*0.4 + size*(0.3 + Math.random()*0.4));
    ctx.lineTo(size*0.3, size*0.4);
    ctx.closePath();
    ctx.fillStyle = `rgba(255,${150+Math.random()*100},50,${0.5+Math.random()*0.3})`;
    ctx.fill();
  }
  
  // Ship body
  ctx.beginPath();
  ctx.moveTo(0, -size*0.55);
  ctx.lineTo(size*0.38, size*0.35);
  ctx.lineTo(size*0.15, size*0.42);
  ctx.lineTo(-size*0.15, size*0.42);
  ctx.lineTo(-size*0.38, size*0.35);
  ctx.closePath();
  ctx.fillStyle = color + 'cc';
  ctx.shadowColor = glow;
  ctx.shadowBlur = 18;
  ctx.fill();
  ctx.shadowBlur = 0;
  
  // Cockpit
  ctx.beginPath();
  ctx.arc(0, 0, size*0.12, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fill();
  
  // Wing details
  ctx.strokeStyle = glow;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-size*0.35, size*0.3);
  ctx.lineTo(-size*0.1, -size*0.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(size*0.35, size*0.3);
  ctx.lineTo(size*0.1, -size*0.1);
  ctx.stroke();
  
  ctx.restore();
}

// Spawn system
export function pickMode(level) {
  const modes = MODE_UNLOCK[level];
  const weights = MODE_WEIGHTS[level];
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (const mode of modes) {
    r -= weights[mode];
    if (r <= 0) return mode;
  }
  return modes[0];
}

export function scheduleSpawn(game, audio, canvas, onSpawn) {
  const cfg = LEVEL_CFG[game.level - 1];
  let spawnTimer = null;
  
  const tick = () => {
    if (!game.active || game.interlude) return;
    
    if (game.words.filter(w => !w.exploding).length < cfg.maxWords) {
      const pool = LEVEL_POOLS[Math.min(game.level - 1, LEVEL_POOLS.length - 1)];
      const existing = new Set(game.words.map(w => w.base));
      const available = pool.filter(b => !existing.has(b) && VERB_MAP[b]);
      
      if (available.length > 0) {
        game.wordsSinceLastBoss++;
        const isBoss = !game.bossActive && game.wordsSinceLastBoss >= 18 && game.level >= 2;
        
        let base, verbData;
        if (isBoss) {
          const bossPool = BOSS_VERBS.filter(b => !existing.has(b) && VERB_MAP[b]);
          base = bossPool.length > 0 ? bossPool[Math.floor(Math.random() * bossPool.length)] : available[Math.floor(Math.random() * available.length)];
          verbData = VERB_MAP[base];
          game.wordsSinceLastBoss = 0;
          game.bossActive = true;
          if (audio) audio.playBossAppear();
        } else {
          base = available[Math.floor(Math.random() * available.length)];
          verbData = VERB_MAP[base];
        }
        
        const mode = isBoss ? 'destroy' : pickMode(game.level);
        const word = createWord(
          game.idCounter++, base, verbData, mode,
          80 + Math.random() * (canvas.width - 160), 0,
          cfg.speed * (0.78 + Math.random() * 0.44),
          isBoss
        );
        
        game.words.push(word);
        if (onSpawn) onSpawn(word);
      }
    }
    
    spawnTimer = setTimeout(tick, cfg.spawnMs);
  };
  
  spawnTimer = setTimeout(tick, cfg.spawnMs);
  return spawnTimer;
}
