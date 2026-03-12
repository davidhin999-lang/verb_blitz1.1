import React, { useRef, useEffect, useCallback } from 'react';
import { updateGame, renderGame, scheduleSpawn } from '../game/engine.js';
import { EntityManager, HitProcessor } from '../game/entities.js';
import { BossSystem } from '../game/boss.js';

const GameCanvas = ({ 
  game, 
  audio, 
  onScoreChange, 
  onLevelChange, 
  onLivesChange, 
  onStreakChange,
  onPowerUpActivate,
  onGameOver,
  onWordSpawn 
}) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const entitiesRef = useRef(null);
  const hitProcessorRef = useRef(null);
  const bossSystemRef = useRef(null);
  const lastTimeRef = useRef(0);

  // Initialize systems
  useEffect(() => {
    console.log('GameCanvas useEffect triggered', { game: !!game, audio: !!audio });
    if (!game || !canvasRef.current) return;

    // Set canvas dimensions
    const canvas = canvasRef.current;
    canvas.width = 900;
    canvas.height = 700;
    console.log('Canvas dimensions set:', { width: canvas.width, height: canvas.height });

    entitiesRef.current = new EntityManager(game);
    hitProcessorRef.current = new HitProcessor(game, entitiesRef.current, audio);
    bossSystemRef.current = new BossSystem(game, entitiesRef.current, audio);
    console.log('Systems initialized');

    // Start spawn system
    const spawnTimer = scheduleSpawn(game, audio, canvas, onWordSpawn);
    console.log('Spawn system started');
    
    return () => {
      if (spawnTimer) clearTimeout(spawnTimer);
    };
  }, [game, audio, onWordSpawn]);

  // Mouse/touch movement handler
  const handleMouseMove = useCallback((e) => {
    if (!game || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    game.shipTargetX = (e.clientX - rect.left) / rect.width;
  }, [game]);

  const handleTouchMove = useCallback((e) => {
    if (!game || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    game.shipTargetX = (touch.clientX - rect.left) / rect.width;
  }, [game]);

  // Game loop
  const gameLoop = useCallback((timestamp) => {
    if (!game || !canvasRef.current) return;
    
    // Debug: log first frame
    if (!game._debugLogged) {
      console.log('Game loop started', { timestamp, gameActive: game.active, wordCount: game.words.length });
      game._debugLogged = true;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dt = timestamp - lastTimeRef.current;
    lastTimeRef.current = timestamp;

    game._lastTs = timestamp;

    // Update game state
    updateGame(game, dt, audio);

    // Update boss system
    const boss = game.words.find(w => w.isBoss && !w.exploding);
    if (boss && bossSystemRef.current) {
      bossSystemRef.current.updateBoss(boss, dt);
    }

    // Check for game over
    if (!game.active && game.lives <= 0) {
      onGameOver && onGameOver();
      return;
    }

    // Render game
    renderGame(ctx, game, canvas);

    // Continue loop
    animationRef.current = requestAnimationFrame(gameLoop);
  }, [game, audio, onGameOver]);

  // Start/stop game loop
  useEffect(() => {
    if (game && game.active) {
      lastTimeRef.current = performance.now();
      animationRef.current = requestAnimationFrame(gameLoop);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [game, gameLoop]);

  // Handle canvas resize
  useEffect(() => {
    const handleResize = () => {
      if (!canvasRef.current) return;
      const canvas = canvasRef.current;
      canvas.width = 900;
      canvas.height = 700;
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Input processing functions (exposed for parent components)
  const processTypingInput = useCallback((input) => {
    if (!hitProcessorRef.current || !game) return false;
    
    const word = entitiesRef.current.findWord(input);
    if (word) {
      const success = hitProcessorRef.current.processHit(word, input);
      if (success) {
        onScoreChange && onScoreChange(game.score);
        onStreakChange && onStreakChange(game.streak);
        
        // Check for power-up activation
        if (game.powerUpReady) {
          onPowerUpActivate && onPowerUpActivate(game.powerUpReady);
          game.powerUpReady = null;
        }
        
        // Check for level progression
        if (game.level > (onLevelChange?.currentLevel || 1)) {
          onLevelChange && onLevelChange(game.level);
        }
        
        // Check for lives change
        onLivesChange && onLivesChange(game.lives);
      }
      return success;
    } else {
      hitProcessorRef.current.processMiss(input);
      onStreakChange && onStreakChange(game.streak);
      return false;
    }
  }, [game, onScoreChange, onStreakChange, onPowerUpActivate, onLevelChange, onLivesChange]);

  const processSortInput = useCallback((key) => {
    if (!hitProcessorRef.current || !game) return false;
    
    const word = entitiesRef.current.findSortWord();
    if (!word) return false;
    
    const expected = word.regular ? 'r' : 'i';
    const actual = key.toLowerCase();
    
    if (actual === expected) {
      const success = hitProcessorRef.current.processHit(word, actual);
      if (success) {
        onScoreChange && onScoreChange(game.score);
        onStreakChange && onStreakChange(game.streak);
        
        if (game.powerUpReady) {
          onPowerUpActivate && onPowerUpActivate(game.powerUpReady);
          game.powerUpReady = null;
        }
        
        if (game.level > (onLevelChange?.currentLevel || 1)) {
          onLevelChange && onLevelChange(game.level);
        }
        
        onLivesChange && onLivesChange(game.lives);
      }
      return success;
    } else {
      hitProcessorRef.current.processMiss(actual);
      onStreakChange && onStreakChange(game.streak);
      return false;
    }
  }, [game, onScoreChange, onStreakChange, onPowerUpActivate, onLevelChange, onLivesChange]);

  // Expose input processing to parent via ref
  React.useImperativeHandle(canvasRef, () => ({
    processTypingInput,
    processSortInput
  }));

  return (
    <canvas
      ref={canvasRef}
      width={900}
      height={700}
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        cursor: 'none'
      }}
    />
  );
};

export default GameCanvas;
