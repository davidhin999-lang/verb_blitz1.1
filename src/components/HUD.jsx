import React from 'react';
import { PALETTE, LEVEL_CFG, POWER_UPS, MODE_UNLOCK } from '../game/verbs.js';

const HUD = ({ 
  game, 
  lastHit, 
  powerFlash, 
  levelFlash 
}) => {
  if (!game) return null;

  const pal = PALETTE[game.level - 1] || PALETTE[0];
  const lvCfg = LEVEL_CFG[game.level - 1];
  const prevThr = LEVEL_CFG[game.level - 2]?.nextScore || 0;
  const pct = game.level < 5 ? Math.min(((game.score - prevThr) / ((lvCfg.nextScore || 1) - prevThr)) * 100, 100) : 100;

  return (
    <>
      <style>{`
        @keyframes streakPulse{0%,100%{opacity:0.8;transform:scale(1)}50%{opacity:1;transform:scale(1.05)}}
        @keyframes hitFadeUp{0%{opacity:0;transform:translateY(10px)}15%{opacity:1;transform:translateY(0)}80%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}
        @keyframes streakBounce{0%{transform:scale(0.5) translateY(5px);opacity:0}60%{transform:scale(1.15) translateY(-2px);opacity:1}100%{transform:scale(1) translateY(0);opacity:1}}
        @keyframes powerPop{0%{opacity:0;transform:scale(0.3)}30%{opacity:1;transform:scale(1.2)}100%{opacity:0;transform:scale(1.5) translateY(-30px)}}
      `}</style>

      {/* Top HUD bar */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        padding: '12px 18px',
        background: 'linear-gradient(to bottom, rgba(0,0,0,0.65), transparent)',
        pointerEvents: 'none',
        zIndex: 5
      }}>
        {/* Left: Score + Streak */}
        <div>
          <div style={{color: pal.word, fontSize: 8, letterSpacing: 4, opacity: 0.5, marginBottom: 2}}>SCORE</div>
          <div style={{color: '#fff', fontSize: 26, fontWeight: 900, lineHeight: 1, textShadow: `0 0 20px ${pal.glow}`}}>{game.score}</div>
          {game.streak >= 2 && (
            <div style={{marginTop: 3, display: 'flex', alignItems: 'center', gap: 5}}>
              <span style={{color: '#fde68a', fontSize: 9, letterSpacing: 2, textShadow: '0 0 10px #fbbf24', animation: 'streakPulse 0.6s ease infinite'}}>
                {game.streak} STREAK
              </span>
              {game.streak >= 3 && <span style={{color: '#ff6b6b', fontSize: 8, fontWeight: 900}}>
                x{(Math.min(1 + Math.floor(game.streak / 3) * 0.5, 4)).toFixed(1)}
              </span>}
            </div>
          )}
          {/* Power-up progress */}
          <div style={{marginTop: 4, display: 'flex', gap: 6}}>
            {[{s: 3, p: POWER_UPS.SLOWMO}, {s: 5, p: POWER_UPS.EMP}, {s: 8, p: POWER_UPS.SHIELD}].map((pu, i) => (
              <div key={i} style={{
                fontSize: 7, letterSpacing: 1, padding: '2px 5px', borderRadius: 3,
                background: game.streak >= pu.s ? pu.p.color + '20' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${game.streak >= pu.s ? pu.p.color + '60' : 'rgba(255,255,255,0.06)'}`,
                color: game.streak >= pu.s ? pu.p.color : 'rgba(255,255,255,0.15)',
                transition: 'all 0.3s',
              }}>
                {pu.p.icon} {pu.s}
              </div>
            ))}
          </div>
        </div>

        {/* Center: Level + modes */}
        <div style={{textAlign: 'center'}}>
          <div style={{color: pal.word, fontSize: 8, letterSpacing: 4, opacity: 0.5, marginBottom: 2}}>LEVEL {game.level}</div>
          <div style={{color: pal.word, fontSize: 15, letterSpacing: 3, textShadow: `0 0 14px ${pal.glow}`}}>{lvCfg.name}</div>
          <div style={{width: 100, height: 3, background: 'rgba(255,255,255,0.08)', borderRadius: 2, marginTop: 4, overflow: 'hidden'}}>
            <div style={{width: `${pct}%`, height: '100%', background: pal.word, borderRadius: 2, boxShadow: `0 0 8px ${pal.glow}`, transition: 'width 0.4s ease'}}/>
          </div>
          {/* Active modes */}
          <div style={{display: 'flex', gap: 4, justifyContent: 'center', marginTop: 5}}>
            {MODE_UNLOCK[game.level].map(m => (
              <span key={m} style={{fontSize: 6, letterSpacing: 1, padding: '1px 4px', borderRadius: 2,
                background: ({destroy: '#7dd3fc', reverse: '#c084fc', sort: '#fde68a', sentence: '#4ade80'})[m] + '15',
                color: ({destroy: '#7dd3fc', reverse: '#c084fc', sort: '#fde68a', sentence: '#4ade80'})[m] + '99',
                border: `1px solid ${({destroy: '#7dd3fc', reverse: '#c084fc', sort: '#fde68a', sentence: '#4ade80'})[m]}25`,
              }}>{m.toUpperCase()}</span>
            ))}
          </div>
        </div>

        {/* Right: Shield/Lives */}
        <div style={{textAlign: 'right'}}>
          <div style={{color: pal.word, fontSize: 8, letterSpacing: 4, opacity: 0.5, marginBottom: 2}}>SHIELD</div>
          <div style={{fontSize: 16}}>
            {'♥'.repeat(game.lives).split('').map((h, i) => <span key={i} style={{color: '#ff6b6b', textShadow: '0 0 10px #ff4444', marginLeft: i > 0 ? 2 : 0}}>{h}</span>)}
            {'♡'.repeat(Math.max(0, 5 - game.lives)).split('').map((h, i) => <span key={`e${i}`} style={{color: '#2a2a2a', marginLeft: 2}}>{h}</span>)}
          </div>
          <div style={{fontSize: 7, color: 'rgba(255,255,255,0.2)', letterSpacing: 2, marginTop: 3}}>
            MOVE: MOUSE / ARROWS
          </div>
        </div>
      </div>

      {/* Hit feedback */}
      {lastHit && (
        <div key={lastHit.pts + '-' + Date.now()} style={{position: 'absolute', left: 18, bottom: 100, animation: 'hitFadeUp 1.6s ease forwards', pointerEvents: 'none'}}>
          <div>
            <span style={{color: lastHit.regular ? pal.word : '#fde68a', fontSize: 11, letterSpacing: 2, textShadow: `0 0 12px ${lastHit.regular ? pal.glow : '#fbbf24'}`}}>
              {lastHit.base} → {lastHit.past}
            </span>
            <span style={{color: '#ffffff40', fontSize: 8, marginLeft: 6}}>{lastHit.mode}</span>
            <span style={{color: '#4ade80', fontSize: 10, marginLeft: 6, fontWeight: 900}}>+{lastHit.pts}</span>
            {lastHit.combo > 1 && <span style={{color: '#fde68a', fontSize: 8, marginLeft: 3}}>x{lastHit.combo.toFixed(1)}</span>}
          </div>
          {lastHit.streakLabel && (
            <div style={{color: '#fde68a', fontSize: 13, fontWeight: 900, letterSpacing: 3, marginTop: 2, textShadow: '0 0 16px #fbbf24', animation: 'streakBounce 0.4s ease'}}>
              {lastHit.streakLabel}
            </div>
          )}
        </div>
      )}

      {/* Legend */}
      <div style={{position: 'absolute', right: 16, bottom: 100, textAlign: 'right', pointerEvents: 'none'}}>
        <div style={{fontSize: 7, letterSpacing: 1, color: pal.word + '55', marginBottom: 2}}><span style={{color: pal.word + '77'}}>■</span> regular → +ed</div>
        <div style={{fontSize: 7, letterSpacing: 1, color: '#fde68a77', marginBottom: 2}}><span style={{color: '#fde68a88'}}>■</span> irregular → memorize</div>
        <div style={{fontSize: 7, letterSpacing: 1, color: '#ff6b6b66'}}><span style={{color: '#ff6b6b77'}}>★</span> boss → 3x pts</div>
      </div>

      {/* Power-up activation flash */}
      {powerFlash && (
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 12, animation: 'powerPop 1.5s ease forwards'}}>
          <div style={{textAlign: 'center'}}>
            <div style={{fontSize: 48}}>{powerFlash.icon}</div>
            <div style={{color: powerFlash.color, fontSize: 24, fontWeight: 900, letterSpacing: 6, textShadow: `0 0 40px ${powerFlash.color}`, marginTop: 4}}>{powerFlash.label}</div>
          </div>
        </div>
      )}

      {/* Level up flash with grammar tip */}
      {levelFlash && (
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 10, animation: 'fadeInOut 3s ease forwards'}}>
          <style>{`@keyframes fadeInOut{0%{opacity:0;transform:scale(0.7)}15%{opacity:1;transform:scale(1.05)}75%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.1)}}`}</style>
          <div style={{textAlign: 'center', maxWidth: 380}}>
            <div style={{color: '#fff', fontSize: 11, letterSpacing: 8, opacity: 0.6, marginBottom: 6}}>LEVEL UP</div>
            <div style={{color: pal.word, fontSize: 48, fontWeight: 900, letterSpacing: 4, textShadow: `0 0 60px ${pal.glow},0 0 120px ${pal.glow}50`}}>{levelFlash.name}</div>
            {levelFlash.tip && (
              <div style={{marginTop: 16, background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '12px 18px', textAlign: 'left'}}>
                <div style={{color: '#fde68a', fontSize: 9, letterSpacing: 4, marginBottom: 6}}>DID YOU KNOW?</div>
                <div style={{color: '#fde68a', fontSize: 10, fontWeight: 700, marginBottom: 4}}>{levelFlash.tip.title}</div>
                {levelFlash.tip.tip.split('\n').map((line, i) => (
                  <div key={i} style={{color: 'rgba(255,255,255,0.6)', fontSize: 11, lineHeight: 1.6}}>{line}</div>
                ))}
              </div>
            )}
            {/* New modes unlocked */}
            {game.level >= 2 && game.level <= 4 && (
              <div style={{marginTop: 10, color: 'rgba(255,255,255,0.4)', fontSize: 9, letterSpacing: 3}}>
                NEW MODE: <span style={{color: ({2: '#c084fc', 3: '#fde68a', 4: '#4ade80'})[game.level], fontWeight: 700}}>
                  {({2: 'REVERSE', 3: 'SORT', 4: 'FILL-IN'})[game.level]}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default HUD;
