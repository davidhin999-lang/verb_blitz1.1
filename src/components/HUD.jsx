// ══════════════════════════════════════════════════════════════════════════════
// ── HUD — React overlay: score, lives, streak, power-up indicators ──────────
// ══════════════════════════════════════════════════════════════════════════════
import { PALETTE, LEVEL_CFG, MODE_UNLOCK, POWER_UPS } from '../game/constants.js';

export default function HUD({ score, level, lives, streak, lastHit }) {
  const pal = PALETTE[level - 1];
  const lvCfg = LEVEL_CFG[level - 1];
  const prevThr = LEVEL_CFG[level - 2]?.nextScore || 0;
  const pct = level < 5
    ? Math.min(((score - prevThr) / ((lvCfg.nextScore || 1) - prevThr)) * 100, 100)
    : 100;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', fontFamily: "'Courier New', monospace" }}>
      <style>{`
        @keyframes streakPulse{0%,100%{opacity:0.8;transform:scale(1)}50%{opacity:1;transform:scale(1.05)}}
        @keyframes hitFadeUp{0%{opacity:0;transform:translateY(10px)}15%{opacity:1;transform:translateY(0)}80%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}
        @keyframes streakBounce{0%{transform:scale(0.5) translateY(5px);opacity:0}60%{transform:scale(1.15) translateY(-2px);opacity:1}100%{transform:scale(1) translateY(0);opacity:1}}
      `}</style>

      {/* Top bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '8px 14px', background: 'linear-gradient(to bottom,rgba(0,0,0,0.65),transparent)' }}>
        {/* Left: Score + Streak */}
        <div>
          <div style={{ color: pal.word, fontSize: 7, letterSpacing: 3, opacity: 0.5 }}>SCORE</div>
          <div style={{ color: '#fff', fontSize: 22, fontWeight: 900, lineHeight: 1, textShadow: `0 0 20px ${pal.glow}` }}>{score}</div>
          {streak >= 2 && (
            <div style={{ marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ color: '#fde68a', fontSize: 8, letterSpacing: 2, textShadow: '0 0 10px #fbbf24', animation: 'streakPulse 0.6s ease infinite' }}>
                {streak} STREAK
              </span>
              {streak >= 3 && <span style={{ color: '#ff6b6b', fontSize: 7, fontWeight: 900 }}>
                x{(Math.min(1 + Math.floor(streak / 3) * 0.5, 4)).toFixed(1)}
              </span>}
            </div>
          )}
          {/* Power-up progress */}
          <div style={{ marginTop: 3, display: 'flex', gap: 4 }}>
            {[{ s: 3, p: POWER_UPS.SLOWMO }, { s: 5, p: POWER_UPS.EMP }, { s: 8, p: POWER_UPS.SHIELD }].map((pu, i) => (
              <div key={i} style={{
                fontSize: 6, letterSpacing: 1, padding: '1px 4px', borderRadius: 3,
                background: streak >= pu.s ? pu.p.color + '20' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${streak >= pu.s ? pu.p.color + '60' : 'rgba(255,255,255,0.06)'}`,
                color: streak >= pu.s ? pu.p.color : 'rgba(255,255,255,0.15)',
                transition: 'all 0.3s',
              }}>
                {pu.p.icon} {pu.s}
              </div>
            ))}
          </div>
        </div>

        {/* Center: Level */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: pal.word, fontSize: 7, letterSpacing: 3, opacity: 0.5 }}>LEVEL {level}</div>
          <div style={{ color: pal.word, fontSize: 13, letterSpacing: 3, textShadow: `0 0 14px ${pal.glow}` }}>{lvCfg.name}</div>
          <div style={{ width: 80, height: 2, background: 'rgba(255,255,255,0.08)', borderRadius: 2, marginTop: 3, overflow: 'hidden' }}>
            <div style={{ width: `${pct}%`, height: '100%', background: pal.word, borderRadius: 2, boxShadow: `0 0 8px ${pal.glow}`, transition: 'width 0.4s ease' }} />
          </div>
          <div style={{ display: 'flex', gap: 3, justifyContent: 'center', marginTop: 4 }}>
            {MODE_UNLOCK[level].map(m => (
              <span key={m} style={{
                fontSize: 5, letterSpacing: 1, padding: '1px 3px', borderRadius: 2,
                background: ({ destroy: '#7dd3fc', reverse: '#c084fc', sort: '#fde68a', sentence: '#4ade80' })[m] + '15',
                color: ({ destroy: '#7dd3fc', reverse: '#c084fc', sort: '#fde68a', sentence: '#4ade80' })[m] + '99',
              }}>{m.toUpperCase()}</span>
            ))}
          </div>
        </div>

        {/* Right: Lives */}
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: pal.word, fontSize: 7, letterSpacing: 3, opacity: 0.5 }}>SHIELD</div>
          <div style={{ fontSize: 14 }}>
            {'♥'.repeat(lives).split('').map((h, i) => <span key={i} style={{ color: '#ff6b6b', textShadow: '0 0 10px #ff4444', marginLeft: i > 0 ? 1 : 0 }}>{h}</span>)}
            {'♡'.repeat(Math.max(0, 5 - lives)).split('').map((h, i) => <span key={`e${i}`} style={{ color: '#2a2a2a', marginLeft: 1 }}>{h}</span>)}
          </div>
        </div>
      </div>

      {/* Hit feedback */}
      {lastHit && (
        <div key={lastHit._ts} style={{ position: 'absolute', left: 14, bottom: 10, animation: 'hitFadeUp 1.6s ease forwards' }}>
          <div>
            <span style={{ color: lastHit.regular ? pal.word : '#fde68a', fontSize: 10, letterSpacing: 2, textShadow: `0 0 12px ${lastHit.regular ? pal.glow : '#fbbf24'}` }}>
              {lastHit.word} → {lastHit.past}
            </span>
            <span style={{ color: '#4ade80', fontSize: 9, marginLeft: 5, fontWeight: 900 }}>+{lastHit.pts}</span>
            {lastHit.combo > 1 && <span style={{ color: '#fde68a', fontSize: 7, marginLeft: 3 }}>x{lastHit.combo.toFixed(1)}</span>}
          </div>
          {lastHit.streakLabel && (
            <div style={{ color: '#fde68a', fontSize: 11, fontWeight: 900, letterSpacing: 3, marginTop: 1, textShadow: '0 0 16px #fbbf24', animation: 'streakBounce 0.4s ease' }}>
              {lastHit.streakLabel}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
