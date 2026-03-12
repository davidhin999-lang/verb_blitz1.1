// ══════════════════════════════════════════════════════════════════════════════
// ── App.jsx — state machine + two-zone layout (canvas | input) ──────────────
// ══════════════════════════════════════════════════════════════════════════════
import { useState, useEffect, useRef, useCallback } from 'react';
import { EventBus } from './phaser/EventBus.js';
import { createAudio } from './game/audio.js';
import { PALETTE } from './game/constants.js';

import PhaserGame from './components/PhaserGame.jsx';
import HUD from './components/HUD.jsx';
import Menu from './components/Menu.jsx';
import LevelFlash from './components/LevelFlash.jsx';
import TouchControls from './components/TouchControls.jsx';
import GameOver from './components/GameOver.jsx';
import RotateScreen from './components/RotateScreen.jsx';

const IS_MOBILE = typeof window !== 'undefined' &&
  (window.innerWidth < 768 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent));

export default function App() {
  const [screen, setScreen] = useState('menu');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(5);
  const [streak, setStreak] = useState(0);
  const [lastHit, setLastHit] = useState(null);
  const [levelFlash, setLevelFlash] = useState(null);
  const [powerFlash, setPowerFlash] = useState(null);
  const [bossFlash, setBossFlash] = useState(false);
  const [gameStats, setGameStats] = useState(null);
  const [selectedStart, setSelectedStart] = useState(1);
  const [startLevel, setStartLevel] = useState(1);
  const [inputVal, setInputVal] = useState('');
  const [isPortrait, setIsPortrait] = useState(
    typeof window !== 'undefined' && window.innerHeight > window.innerWidth
  );

  const audioRef = useRef(null);
  const inputRef = useRef(null);
  const pendingStartRef = useRef(null);
  const levelRef = useRef(level);
  useEffect(() => { levelRef.current = level; }, [level]);

  // ── Orientation ──
  useEffect(() => {
    const h = () => setIsPortrait(window.innerHeight > window.innerWidth);
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);


  // ── EventBus: Phaser → React ──
  useEffect(() => {
    const onScore = (d) => {
      if (d.score != null) setScore(d.score);
      else setScore(p => p + (d.pts || 0));
      if (d.word) {
        setLastHit({ ...d, _ts: Date.now() });
        setTimeout(() => setLastHit(null), 1600);
      }
    };
    const onLife = (d) => { d.lives === -1 ? setLives(p => Math.max(0, p - 1)) : setLives(d.lives); };
    const onLvUp = (d) => {
      setLevel(d.level); setLevelFlash({ name: d.name, tip: d.tip });
      setTimeout(() => setLevelFlash(null), 3000);
      if (audioRef.current) { audioRef.current.setPadVolume(d.level); audioRef.current.playBeat(d.level); audioRef.current.playLevelUp(); }
    };
    const onStreak = (d) => setStreak(d.streak);
    const onPower = (d) => {
      setPowerFlash(d); setTimeout(() => setPowerFlash(null), 1500);
      if (audioRef.current) { if (d.type==='SLOWMO') audioRef.current.playSlowmo(); if (d.type==='EMP') audioRef.current.playEMP(); if (d.type==='SHIELD') audioRef.current.playShield(); }
    };
    const onBossIn = () => { setBossFlash(true); setScreen('boss'); audioRef.current?.playBossAppear(); setTimeout(() => setBossFlash(false), 1500); };
    const onBossDef = () => { setScreen('playing'); audioRef.current?.playBossDefeated(); };
    const onOver = (s) => { setGameStats(s); setScreen('gameover'); audioRef.current?.playMiss(); };
    const onClear = () => setInputVal('');
    const onExplode = () => audioRef.current?.playHit(levelRef.current);
    const onFire = () => audioRef.current?.playBeam();
    const onReady = () => {
      if (pendingStartRef.current !== null) {
        const lv = pendingStartRef.current;
        pendingStartRef.current = null;
        EventBus.emit('start-game', { level: lv });
        setTimeout(() => inputRef.current?.focus(), 150);
      }
    };

    EventBus.on('score-change', onScore);
    EventBus.on('life-change', onLife);
    EventBus.on('level-up', onLvUp);
    EventBus.on('streak-change', onStreak);
    EventBus.on('power-up', onPower);
    EventBus.on('boss-incoming', onBossIn);
    EventBus.on('boss-defeated', onBossDef);
    EventBus.on('game-over', onOver);
    EventBus.on('clear-input', onClear);
    EventBus.on('asteroid-explode', onExplode);
    EventBus.on('ship-fire', onFire);
    EventBus.on('scene-ready', onReady);

    return () => {
      EventBus.off('score-change', onScore);
      EventBus.off('life-change', onLife);
      EventBus.off('level-up', onLvUp);
      EventBus.off('streak-change', onStreak);
      EventBus.off('power-up', onPower);
      EventBus.off('boss-incoming', onBossIn);
      EventBus.off('boss-defeated', onBossDef);
      EventBus.off('game-over', onOver);
      EventBus.off('clear-input', onClear);
      EventBus.off('asteroid-explode', onExplode);
      EventBus.off('ship-fire', onFire);
      EventBus.off('scene-ready', onReady);
    };
  }, []);

  // ── Start game ──
  const handleStart = useCallback((startLv) => {
    try {
      if (audioRef.current) audioRef.current.destroy();
      audioRef.current = createAudio();
      audioRef.current.setPadVolume(startLv);
      audioRef.current.playBeat(startLv);
    } catch (e) { /* audio init may fail before user gesture */ }

    setScore(0); setLevel(startLv); setLives(5); setStreak(0);
    setStartLevel(startLv); setInputVal('');
    setLastHit(null); setLevelFlash(null); setPowerFlash(null); setBossFlash(false); setGameStats(null);

    pendingStartRef.current = startLv;
    setScreen('playing');
  }, []);

  const handleType = useCallback((e) => {
    const val = e.target.value.toLowerCase().replace(/[^a-z]/g, '');
    setInputVal(val);
    EventBus.emit('player-input', { val });
  }, []);

  useEffect(() => {
    if (screen !== 'playing' && screen !== 'boss') return;
    const h = (e) => { const k = e.key.toLowerCase(); if (k === 'r' || k === 'i') EventBus.emit('sort-input', { key: k }); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [screen]);

  useEffect(() => {
    if (screen === 'playing' || screen === 'boss') setTimeout(() => inputRef.current?.focus(), 100);
  }, [screen]);

  useEffect(() => () => { if (audioRef.current) audioRef.current.destroy(); }, []);

  if (isPortrait && IS_MOBILE) return <RotateScreen />;

  const isPlaying = screen === 'playing' || screen === 'boss';
  const pal = PALETTE[(level - 1) % PALETTE.length];

  return (
    <div style={{
      position:'relative', display:'flex', flexDirection:'column', height:'100vh',
      background:'#06080f', overflow:'hidden',
      fontFamily:"'Courier New',monospace", userSelect:'none',
    }}>
      {/* MENU */}
      {screen === 'menu' && <Menu onStart={handleStart} selectedStart={selectedStart} setSelectedStart={setSelectedStart} />}

      {/* GAME OVER */}
      {screen === 'gameover' && (
        <GameOver stats={gameStats} onRetry={() => handleStart(startLevel)} onMenu={() => setScreen('menu')} />
      )}

      {/* PLAYING */}
      {isPlaying && (
        <>
          <div style={{ position:'relative', width:'100%', height:'100vh' }}>
            <PhaserGame />
            <HUD score={score} level={level} lives={lives} streak={streak} lastHit={lastHit} />
            <LevelFlash levelFlash={levelFlash} bossFlash={bossFlash} powerFlash={powerFlash} level={level} />
            {screen === 'boss' && IS_MOBILE && <TouchControls />}

            {/* Gradient fade above input */}
            <div style={{
              position:'absolute', bottom:0, left:0, right:0, height:200,
              background:'linear-gradient(to bottom, transparent, #06080f)',
              pointerEvents:'none', zIndex:9,
            }} />

            {/* Input overlay */}
            <div style={{
              position:'absolute', bottom:24, left:0, right:0, zIndex:10,
              display:'flex', flexDirection:'column', alignItems:'center',
              padding:'0 16px', background:'transparent',
            }}>
              <div style={{
                width:'100%', maxWidth:500, background:'rgba(255,255,255,0.04)',
                border:`1.5px solid ${pal.word}50`, borderRadius:6, padding:'10px 16px',
                display:'flex', alignItems:'center', gap:10, boxShadow:`0 0 22px ${pal.glow}28`,
              }}>
                <span style={{ color:pal.word, opacity:0.45, fontSize:14 }}>▸</span>
                <input ref={inputRef} value={inputVal} onChange={handleType}
                  onKeyDown={e => { if (e.key==='Escape') { setInputVal(''); EventBus.emit('player-input',{val:''}); }}}
                  style={{ background:'transparent', border:'none', outline:'none', color:'#fff',
                    fontSize:IS_MOBILE?20:18, width:'100%', letterSpacing:2, caretColor:pal.word,
                    fontFamily:"'Courier New',monospace" }}
                  placeholder="type the past tense…"
                  autoComplete="off" autoCorrect="off" spellCheck={false} autoCapitalize="none" enterKeyHint="done"
                />
              </div>
              <div style={{ display:'flex', gap:16, marginTop:10, fontSize:10, color:'rgba(255,255,255,0.4)' }}>
                <span>SCORE <b style={{color:'#fff'}}>{score}</b></span>
                <span>LIVES <b style={{color:'#ff6b6b'}}>{'♥'.repeat(Math.max(0,lives))}</b></span>
                <span>LV <b style={{color:pal.word}}>{level}</b></span>
                <span>STREAK <b style={{color:'#fde68a'}}>{streak}</b></span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
