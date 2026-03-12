import React, { useState, useEffect, useRef, useCallback } from 'react';
import GameCanvas from './components/GameCanvas.jsx';
import HUD from './components/HUD.jsx';
import InputBar from './components/InputBar.jsx';
import { makeGame } from './game/engine.js';
import { createAudio } from './game/audio.js';
import { LEVEL_CFG, PALETTE, GRAMMAR_TIPS } from './game/verbs.js';

// Menu components (keeping these inline for now)
const GlitchTitle = () => (
  <h1 style={{
    fontSize: 'clamp(42px,7vw,64px)', fontWeight: 900, letterSpacing: 6,
    color: '#ffe44d', textShadow: '0 0 30px #fbbf24,0 0 60px #f59e0b',
    marginBottom: 8, animation: 'glitch 2s ease-in-out infinite',
    userSelect: 'none', transform: 'scaleY(1.1)'
  }}>
    VERB BLITZ
  </h1>
);

const BoltButton = ({ children, onClick, color = '#ffe44d', glow = '#fbbf24' }) => (
  <button onClick={onClick} style={{
    position: 'relative', padding: '14px 32px', fontSize: 16, fontWeight: 900,
    letterSpacing: 3, color: '#06080f', background: `linear-gradient(135deg,${color},${glow})`,
    border: 'none', borderRadius: 8, cursor: 'pointer', fontFamily: "'Courier New', monospace",
    textTransform: 'uppercase', transition: 'all 0.2s', boxShadow: `0 4px 20px ${glow}40, inset 0 1px 0 ${color}`,
    transform: 'translateY(0)', overflow: 'hidden'
  }}
  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)'; e.currentTarget.style.boxShadow = `0 6px 25px ${glow}60, inset 0 1px 0 ${color}`; }}
  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0) scale(1)'; e.currentTarget.style.boxShadow = `0 4px 20px ${glow}40, inset 0 1px 0 ${color}`; }}
  >
    <style>{`@keyframes glitch{0%,92%,100%{transform:translateY(0) scaleY(1.1)}96%{transform:translateY(-2px) scaleY(1)}98%{transform:translateY(2px) scaleY(1.2)}`}</style>
    <span style={{position: 'relative', zIndex: 1}}>{children}</span>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(45deg,transparent 30%,rgba(255,255,255,0.3) 50%,transparent 70%)', transform: 'translateX(-100%)', transition: 'transform 0.6s'}} />
  </button>
);

function VerbBlitzRefactored() {
  // Game state
  const [game, setGame] = useState(null);
  const [screen, setScreen] = useState('menu');
  const [selectedStart, setSelectedStart] = useState(1);
  const [inputVal, setInputVal] = useState('');
  const [lastHit, setLastHit] = useState(null);
  const [powerFlash, setPowerFlash] = useState(null);
  const [levelFlash, setLevelFlash] = useState(null);

  // Refs
  const gameRef = useRef(null);
  const audioRef = useRef(null);
  const canvasRef = useRef(null);
  const spawnTimerRef = useRef(null);
  const menuCanvasRef = useRef(null);

  // Initialize audio and menu
  useEffect(() => {
    // Initialize audio on first user interaction
    const initAudio = () => {
      if (!audioRef.current) {
        audioRef.current = createAudio();
      }
    };

    // Add click listener to initialize audio
    document.addEventListener('click', initAudio, { once: true });
    document.addEventListener('keydown', initAudio, { once: true });
    
    return () => {
      document.removeEventListener('click', initAudio);
      document.removeEventListener('keydown', initAudio);
    };
  }, []);

  // Menu background animation
  useEffect(() => {
    const canvas = menuCanvasRef.current;
    if (canvas && screen === 'menu') {
      const ctx = canvas.getContext('2d');
      canvas.width = 900;
      canvas.height = 700;
      const stars = Array.from({length: 120}, () => ({
        x: Math.random() * 900,
        y: Math.random() * 700,
        r: Math.random() * 1.5 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.15 + 0.05
      }));
      let animId;
      const draw = () => {
        ctx.fillStyle = '#06080f';
        ctx.fillRect(0, 0, 900, 700);
        stars.forEach(s => {
          s.phase += s.speed * 0.02;
          s.y += s.speed * 0.05;
          if (s.y > 700) { s.y = -10; s.x = Math.random() * 900; }
          const alpha = 0.4 + Math.sin(s.phase) * 0.3;
          ctx.fillStyle = `rgba(255,228,77,${alpha})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        });
        animId = requestAnimationFrame(draw);
      };
      draw();
      return () => cancelAnimationFrame(animId);
    }
  }, [screen]);

  // Start game
  const startGame = useCallback((level = 1) => {
    console.log('Starting game at level', level);
    const newGame = makeGame(level);
    newGame.startLevel = level;
    gameRef.current = newGame;
    setGame(newGame);
    setScreen('playing');
    setInputVal('');
    setLastHit(null);
    setPowerFlash(null);
    setLevelFlash(null);
    
    // Debug: log game state
    console.log('Game initialized:', newGame);
  }, []);

  // Handle game over
  const handleGameOver = useCallback(() => {
    if (audioRef.current) audioRef.current.playGameOver();
    setScreen('gameover');
  }, []);

  // Handle score change
  const handleScoreChange = useCallback((newScore) => {
    // Score is updated in game object directly
  }, []);

  // Handle level change
  const handleLevelChange = useCallback((newLevel) => {
    if (audioRef.current) audioRef.current.playLevelUp();
    const cfg = LEVEL_CFG[newLevel - 1];
    const tip = GRAMMAR_TIPS[Math.floor(Math.random() * GRAMMAR_TIPS.length)];
    setLevelFlash({ name: cfg.name, tip });
    setTimeout(() => setLevelFlash(null), 3000);
  }, []);

  // Handle lives change
  const handleLivesChange = useCallback((newLives) => {
    // Lives are updated in game object directly
  }, []);

  // Handle streak change
  const handleStreakChange = useCallback((newStreak) => {
    // Streak is updated in game object directly
  }, []);

  // Handle power-up activation
  const handlePowerUpActivate = useCallback((powerUp) => {
    setPowerFlash(powerUp);
    setTimeout(() => setPowerFlash(null), 1500);
  }, []);

  // Handle word spawn
  const handleWordSpawn = useCallback((word) => {
    // Word spawn logic handled by engine
  }, []);

  // Input handlers
  const handleType = useCallback((e) => {
    const val = e.target.value.toLowerCase().replace(/[^a-z]/g, '');
    setInputVal(val);
    if (gameRef.current) {
      gameRef.current.currentInput = val;
      
      // Process typing input through canvas
      if (canvasRef.current && canvasRef.current.processTypingInput) {
        const success = canvasRef.current.processTypingInput(val);
        if (success) {
          setInputVal('');
          if (gameRef.current) gameRef.current.currentInput = '';
        }
      }
    }
  }, []);

  const handleSortKey = useCallback((key) => {
    // Process sort key through canvas
    if (canvasRef.current && canvasRef.current.processSortInput) {
      canvasRef.current.processSortInput(key);
    }
  }, []);

  const handleClear = useCallback(() => {
    setInputVal('');
    if (gameRef.current) gameRef.current.currentInput = '';
  }, []);

  // Keyboard handler for arrow keys and sort keys
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!gameRef.current || screen !== 'playing') return;
      
      // Arrow keys for ship movement
      if (e.key === 'ArrowLeft') {
        gameRef.current.shipTargetX = Math.max(0.1, gameRef.current.shipTargetX - 0.08);
      } else if (e.key === 'ArrowRight') {
        gameRef.current.shipTargetX = Math.min(0.9, gameRef.current.shipTargetX + 0.08);
      }
      
      // Sort keys (R/I)
      if ((e.key === 'r' || e.key === 'R' || e.key === 'i' || e.key === 'I') && !inputVal) {
        e.preventDefault();
        handleSortKey(e.key.toLowerCase());
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [screen, inputVal, handleSortKey]);

  // Game stats for game over screen
  const gameStats = game ? {
    hits: game.hits,
    misses: game.misses,
    regCorrect: game.regCorrect,
    regTotal: game.regTotal,
    irrCorrect: game.irrCorrect,
    irrTotal: game.irrTotal
  } : {};

  return (
    <div style={{width: '100%', height: '100vh', background: '#06080f', position: 'relative', overflow: 'hidden', fontFamily: "'Courier New', monospace", userSelect: 'none'}}>

      {/* Menu canvas background */}
      <canvas ref={menuCanvasRef} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: screen === 'menu' ? 1 : 0, pointerEvents: screen === 'menu' ? 'auto' : 'none'}} />

      {/* Game canvas */}
      {screen === 'playing' && game && (
        <GameCanvas
          ref={canvasRef}
          game={game}
          audio={audioRef.current}
          onScoreChange={handleScoreChange}
          onLevelChange={handleLevelChange}
          onLivesChange={handleLivesChange}
          onStreakChange={handleStreakChange}
          onPowerUpActivate={handlePowerUpActivate}
          onGameOver={handleGameOver}
          onWordSpawn={handleWordSpawn}
        />
      )}

      {/* HUD */}
      {screen === 'playing' && game && (
        <HUD
          game={game}
          lastHit={lastHit}
          powerFlash={powerFlash}
          levelFlash={levelFlash}
        />
      )}

      {/* Input bar */}
      {screen === 'playing' && game && (
        <InputBar
          value={inputVal}
          onChange={handleType}
          onClear={handleClear}
          onSortKey={handleSortKey}
          palette={PALETTE[game.level - 1]}
          placeholder="type the answer…"
          showSortHint={game.level >= 3}
        />
      )}

      {/* Menu UI */}
      {screen === 'menu' && (
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 0}}>
          <style>{`
            @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
            @keyframes fadeUp2{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
            @keyframes chargeFlicker{0%,100%{opacity:1}92%{opacity:1}93%{opacity:0.3}94%{opacity:1}96%{opacity:0.6}97%{opacity:1}}
            @keyframes pulseRing{0%{transform:scale(0.96);opacity:0.6}50%{transform:scale(1.02);opacity:1}100%{transform:scale(0.96);opacity:0.6}}
            @keyframes arcLine{0%{stroke-dashoffset:1000}100%{stroke-dashoffset:0}}
            @keyframes elUnderline{0%,100%{opacity:0.6;transform:scaleX(0.82)}50%{opacity:1;transform:scaleX(1)}}
            @keyframes sparkPop{0%{transform:translate(-50%,-50%) scale(0);opacity:1}100%{transform:translate(-50%,-50%) scale(3.5);opacity:0}}
            .lvbtn2{transition:all 0.16s!important;}
            .lvbtn2:hover{transform:scale(1.07) translateY(-2px)!important;}
          `}</style>

          {/* Header */}
          <div style={{position: 'relative', textAlign: 'center', marginBottom: 18, animation: 'fadeUp 0.5s ease both'}}>
            <div style={{display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 14,
              background: 'rgba(255,228,77,0.08)', border: '1px solid rgba(255,228,77,0.25)',
              borderRadius: 20, padding: '5px 14px',
            }}>
              <span style={{color: '#ffe44d', fontSize: 9, letterSpacing: 4}}>⚡ A2 ENGLISH</span>
              <span style={{color: 'rgba(255,255,255,0.2)', fontSize: 8}}>·</span>
              <span style={{color: 'rgba(255,255,255,0.35)', fontSize: 9, letterSpacing: 3}}>PAST TENSE</span>
            </div>
            <GlitchTitle />
            <div style={{marginTop: 18, color: 'rgba(255,255,255,0.3)', fontSize: 11, letterSpacing: 4,
              animation: 'chargeFlicker 4s ease-in-out infinite'}}>
              PILOT YOUR SHIP · DESTROY VERB ASTEROIDS
            </div>
            <div style={{display: 'flex', justifyContent: 'center', gap: 20, marginTop: 14}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 6,
                background: 'rgba(125,211,252,0.08)', border: '1px solid rgba(125,211,252,0.2)',
                borderRadius: 4, padding: '4px 10px'}}>
                <div style={{width: 6, height: 6, borderRadius: '50%', background: '#7dd3fc', boxShadow: '0 0 8px #38bdf8'}}/>
                <span style={{color: '#7dd3fc', fontSize: 9, letterSpacing: 2}}>REGULAR → +ed</span>
              </div>
              <div style={{display: 'flex', alignItems: 'center', gap: 6,
                background: 'rgba(253,230,138,0.08)', border: '1px solid rgba(253,230,138,0.2)',
                borderRadius: 4, padding: '4px 10px'}}>
                <div style={{width: 6, height: 6, borderRadius: '50%', background: '#fde68a', boxShadow: '0 0 8px #fbbf24'}}/>
                <span style={{color: '#fde68a', fontSize: 9, letterSpacing: 2}}>IRREGULAR → memorize!</span>
              </div>
            </div>
          </div>

          {/* Level selector */}
          <div style={{position: 'relative', textAlign: 'center', marginBottom: 22, animation: 'fadeUp 0.7s ease both', animationDelay: '0.1s', opacity: 0, animationFillMode: 'forwards'}}>
            <div style={{color: 'rgba(255,255,255,0.2)', fontSize: 8, letterSpacing: 6, marginBottom: 12}}>
              SELECT STARTING LEVEL
            </div>
            <div style={{display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap'}}>
              {LEVEL_CFG.map((l, i) => {
                const p = PALETTE[i], sel = selectedStart === i + 1;
                return (
                  <button key={i} className="lvbtn2" onClick={() => setSelectedStart(i + 1)} style={{
                    position: 'relative',
                    background: sel ? `linear-gradient(135deg,${p.word}18,${p.glow}10)` : 'rgba(255,255,255,0.025)',
                    border: `1.5px solid ${sel ? p.word : p.word + '25'}`,
                    color: sel ? p.word : p.word + '55',
                    padding: '11px 15px', borderRadius: 6, minWidth: 80,
                    fontFamily: "'Courier New', monospace",
                    boxShadow: sel ? `0 0 22px ${p.glow}35, inset 0 1px 0 ${p.word}20` : 'none',
                    overflow: 'hidden',
                  }}>
                    {sel && <>
                      <div style={{position: 'absolute', top: 0, left: 0, width: 10, height: 2, background: p.word, boxShadow: `0 0 6px ${p.glow}`}}/>
                      <div style={{position: 'absolute', top: 0, left: 0, width: 2, height: 10, background: p.word, boxShadow: `0 0 6px ${p.glow}`}}/>
                      <div style={{position: 'absolute', bottom: 0, right: 0, width: 10, height: 2, background: p.word, boxShadow: `0 0 6px ${p.glow}`}}/>
                      <div style={{position: 'absolute', bottom: 0, right: 0, width: 2, height: 10, background: p.word, boxShadow: `0 0 6px ${p.glow}`}}/>
                    </>}
                    <div style={{fontSize: 22, fontWeight: 900, marginBottom: 2, lineHeight: 1}}>{i + 1}</div>
                    <div style={{fontSize: 8, letterSpacing: 2, marginBottom: 5}}>{l.name}</div>
                    <div style={{fontSize: 7, opacity: sel ? 0.7 : 0.4, lineHeight: 1.6}}>{l.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Start button */}
          <div style={{animation: 'fadeUp 0.9s ease both', animationDelay: '0.2s', opacity: 0, animationFillMode: 'forwards', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
            <BoltButton onClick={() => startGame(selectedStart)} color='#ffe44d' glow='#fbbf24'>
              ⚡  PLAY FROM LV {selectedStart}
            </BoltButton>
            <div style={{color: 'rgba(255,255,255,0.15)', fontSize: 8, letterSpacing: 3}}>
              AUTO-SCALES AFTER EACH LEVEL
            </div>
          </div>

          {/* Verb marquee */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            padding: '10px 0',
            borderTop: '1px solid rgba(255,255,255,0.05)',
            background: 'rgba(0,0,0,0.5)',
            overflow: 'hidden',
            display: 'flex', gap: 0,
          }}>
            <div style={{display: 'flex', gap: 32, animation: 'marquee 22s linear infinite', whiteSpace: 'nowrap', willChange: 'transform'}}>
              <style>{`@keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
              {[...Array(20)].map((_, i) => (
                <span key={i} style={{fontSize: 10, letterSpacing: 2, color: 'rgba(255,228,77,0.35)'}}>
                  VERB BLITZ •
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Game over screen (simplified for now) */}
      {screen === 'gameover' && game && (
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(10px)', overflowY: 'auto', padding: '30px 20px'}}>
          <style>{`@keyframes goFadeIn{from{opacity:0;transform:translateY(15px)}to{opacity:1;transform:translateY(0)}}`}</style>
          <div style={{textAlign: 'center', marginBottom: 18, animation: 'goFadeIn 0.5s ease both'}}>
            <div style={{color: '#ff6b6b', fontSize: 'clamp(28px,5vw,44px)', fontWeight: 900, letterSpacing: 4, textShadow: '0 0 50px #ff6b6b80'}}>GAME OVER</div>
          </div>
          <div style={{display: 'flex', gap: 20, textAlign: 'center', flexWrap: 'wrap', justifyContent: 'center', marginBottom: 18, animation: 'goFadeIn 0.6s ease both', animationDelay: '0.1s', opacity: 0, animationFillMode: 'forwards'}}>
            <div style={{minWidth: 70}}>
              <div style={{color: 'rgba(125,211,252,0.5)', fontSize: 8, letterSpacing: 3}}>SCORE</div>
              <div style={{color: '#fff', fontSize: 30, fontWeight: 900, textShadow: '0 0 20px #7dd3fc'}}>{game.score}</div>
            </div>
            <div style={{minWidth: 70}}>
              <div style={{color: 'rgba(125,211,252,0.5)', fontSize: 8, letterSpacing: 3}}>LEVEL</div>
              <div style={{color: PALETTE[game.level - 1].word, fontSize: 30, fontWeight: 900, textShadow: `0 0 20px ${PALETTE[game.level - 1].glow}`}}>LV {game.level}</div>
            </div>
            <div style={{minWidth: 70}}>
              <div style={{color: 'rgba(253,230,138,0.5)', fontSize: 8, letterSpacing: 3}}>BEST STREAK</div>
              <div style={{color: '#fde68a', fontSize: 30, fontWeight: 900, textShadow: '0 0 20px #fbbf24'}}>{game.bestStreak}</div>
            </div>
          </div>
          <div style={{display: 'flex', gap: 10, marginTop: 12, animation: 'goFadeIn 0.9s ease both', animationDelay: '0.4s', opacity: 0, animationFillMode: 'forwards'}}>
            <BoltButton onClick={() => startGame(game.startLevel)} color='#ffe44d' glow='#fbbf24'>
              ↺  RETRY LV {game.startLevel}
            </BoltButton>
            <button onClick={() => setScreen('menu')} style={{background: 'transparent', border: '1.5px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.35)', fontSize: 11, letterSpacing: 4, padding: '12px 28px', cursor: 'pointer', borderRadius: 4, fontFamily: "'Courier New', monospace", transition: 'all 0.2s'}}
              onMouseEnter={e => {e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = '#fff';}}
              onMouseLeave={e => {e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.35)';}}>
              ← MENU
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default VerbBlitzRefactored;
