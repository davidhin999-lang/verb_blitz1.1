// ══════════════════════════════════════════════════════════════════════════════
// ── GameOver — stats screen with verb accuracy bars ─────────────────────────
// ══════════════════════════════════════════════════════════════════════════════
import { PALETTE } from '../game/constants.js';
import { BoltButton } from './Menu.jsx';

export default function GameOver({ stats, onRetry, onMenu }) {
  if (!stats) return null;
  const { score, level, bestStreak, hits, misses, regCorrect, regTotal, irrCorrect, irrTotal, bossesDefeated, wordsTyped } = stats;
  const regPct = regTotal > 0 ? Math.round(regCorrect / regTotal * 100) : 0;
  const irrPct = irrTotal > 0 ? Math.round(irrCorrect / irrTotal * 100) : 0;
  const weakType = regPct < irrPct ? 'regular' : irrPct < regPct ? 'irregular' : null;
  const pal = PALETTE[(level || 1) - 1];

  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(10px)', overflowY: 'auto', padding: '24px 16px', fontFamily: "'Courier New', monospace" }}>
      <style>{`@keyframes goFadeIn{from{opacity:0;transform:translateY(15px)}to{opacity:1;transform:translateY(0)}}`}</style>

      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: 14, animation: 'goFadeIn 0.5s ease both' }}>
        <div style={{ color: '#ff6b6b', fontSize: 'clamp(24px,5vw,40px)', fontWeight: 900, letterSpacing: 4, textShadow: '0 0 50px #ff6b6b80' }}>GAME OVER</div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 16, textAlign: 'center', flexWrap: 'wrap', justifyContent: 'center', marginBottom: 14, animation: 'goFadeIn 0.6s ease both', animationDelay: '0.1s', opacity: 0, animationFillMode: 'forwards' }}>
        <div style={{ minWidth: 60 }}>
          <div style={{ color: 'rgba(125,211,252,0.5)', fontSize: 7, letterSpacing: 3 }}>FINAL SCORE</div>
          <div style={{ color: '#fff', fontSize: 26, fontWeight: 900, textShadow: '0 0 20px #7dd3fc' }}>{score}</div>
        </div>
        <div style={{ minWidth: 60 }}>
          <div style={{ color: 'rgba(125,211,252,0.5)', fontSize: 7, letterSpacing: 3 }}>LEVEL</div>
          <div style={{ color: pal.word, fontSize: 26, fontWeight: 900, textShadow: `0 0 20px ${pal.glow}` }}>LV {level}</div>
        </div>
        <div style={{ minWidth: 60 }}>
          <div style={{ color: 'rgba(253,230,138,0.5)', fontSize: 7, letterSpacing: 3 }}>BEST STREAK</div>
          <div style={{ color: '#fde68a', fontSize: 26, fontWeight: 900, textShadow: '0 0 20px #fbbf24' }}>{bestStreak || 0}</div>
        </div>
      </div>

      {/* Accuracy bars */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, animation: 'goFadeIn 0.7s ease both', animationDelay: '0.2s', opacity: 0, animationFillMode: 'forwards', flexWrap: 'wrap', justifyContent: 'center' }}>
        <div style={{ background: 'rgba(125,211,252,0.06)', border: `1px solid ${weakType === 'regular' ? 'rgba(251,191,36,0.3)' : 'rgba(125,211,252,0.15)'}`, borderRadius: 8, padding: '8px 14px', minWidth: 120, textAlign: 'center' }}>
          <div style={{ color: '#7dd3fc', fontSize: 7, letterSpacing: 3, marginBottom: 4 }}>REGULAR VERBS</div>
          <div style={{ color: '#fff', fontSize: 18, fontWeight: 900 }}>{regCorrect}/{regTotal}</div>
          <div style={{ width: '100%', height: 3, background: 'rgba(255,255,255,0.08)', borderRadius: 2, marginTop: 4, overflow: 'hidden' }}>
            <div style={{ width: `${regPct}%`, height: '100%', background: '#7dd3fc', borderRadius: 2, boxShadow: '0 0 8px #38bdf8', transition: 'width 0.6s ease' }} />
          </div>
          <div style={{ color: weakType === 'regular' ? '#fbbf24' : 'rgba(255,255,255,0.3)', fontSize: 8, marginTop: 3 }}>{regPct}% correct</div>
        </div>
        <div style={{ background: 'rgba(253,230,138,0.06)', border: `1px solid ${weakType === 'irregular' ? 'rgba(251,191,36,0.3)' : 'rgba(253,230,138,0.15)'}`, borderRadius: 8, padding: '8px 14px', minWidth: 120, textAlign: 'center' }}>
          <div style={{ color: '#fde68a', fontSize: 7, letterSpacing: 3, marginBottom: 4 }}>IRREGULAR VERBS</div>
          <div style={{ color: '#fff', fontSize: 18, fontWeight: 900 }}>{irrCorrect}/{irrTotal}</div>
          <div style={{ width: '100%', height: 3, background: 'rgba(255,255,255,0.08)', borderRadius: 2, marginTop: 4, overflow: 'hidden' }}>
            <div style={{ width: `${irrPct}%`, height: '100%', background: '#fde68a', borderRadius: 2, boxShadow: '0 0 8px #fbbf24', transition: 'width 0.6s ease' }} />
          </div>
          <div style={{ color: weakType === 'irregular' ? '#fbbf24' : 'rgba(255,255,255,0.3)', fontSize: 8, marginTop: 3 }}>{irrPct}% correct</div>
        </div>
      </div>

      {/* Extra stats */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 12, animation: 'goFadeIn 0.75s ease both', animationDelay: '0.25s', opacity: 0, animationFillMode: 'forwards', color: 'rgba(255,255,255,0.4)', fontSize: 8, letterSpacing: 2 }}>
        <span>BOSSES: <b style={{ color: '#c084fc' }}>{bossesDefeated || 0}</b></span>
        <span>WORDS: <b style={{ color: '#4ade80' }}>{wordsTyped || 0}</b></span>
      </div>

      {/* Verb Review */}
      <div style={{ width: '100%', maxWidth: 480, animation: 'goFadeIn 0.8s ease both', animationDelay: '0.3s', opacity: 0, animationFillMode: 'forwards' }}>
        {misses && misses.length > 0 && (
          <div style={{ marginBottom: 10 }}>
            <div style={{ color: '#ff6b6b', fontSize: 8, letterSpacing: 4, marginBottom: 6, textAlign: 'center' }}>❌ STUDY THESE</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, justifyContent: 'center' }}>
              {[...new Map(misses.map(m => [m.base, m])).values()].map((m, i) => (
                <div key={i} style={{ background: 'rgba(255,107,107,0.08)', border: '1px solid rgba(255,107,107,0.25)', borderRadius: 5, padding: '4px 10px', textAlign: 'center' }}>
                  <div style={{ color: m.regular ? '#7dd3fc' : '#fde68a', fontSize: 10, fontWeight: 700 }}>{m.base}</div>
                  <div style={{ color: '#ff6b6b', fontSize: 9, fontWeight: 900 }}>→ {m.past}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        {hits && hits.length > 0 && (
          <div style={{ marginBottom: 10 }}>
            <div style={{ color: '#4ade80', fontSize: 8, letterSpacing: 4, marginBottom: 6, textAlign: 'center' }}>✓ WELL DONE</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, justifyContent: 'center' }}>
              {[...new Map(hits.map(h => [h.base, h])).values()].map((h, i) => (
                <div key={i} style={{ background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.12)', borderRadius: 4, padding: '3px 6px' }}>
                  <span style={{ color: h.regular ? '#7dd3fc' : '#fde68a', fontSize: 9 }}>{h.base}</span>
                  <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: 9, margin: '0 3px' }}>→</span>
                  <span style={{ color: '#4ade80', fontSize: 9, fontWeight: 700 }}>{h.past}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, marginTop: 10, animation: 'goFadeIn 0.9s ease both', animationDelay: '0.4s', opacity: 0, animationFillMode: 'forwards' }}>
        <BoltButton onClick={onRetry}>↺ RETRY</BoltButton>
        <button onClick={onMenu} style={{ background: 'transparent', border: '1.5px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.35)', fontSize: 10, letterSpacing: 4, padding: '10px 22px', cursor: 'pointer', borderRadius: 4, fontFamily: "'Courier New',monospace", transition: 'all 0.2s' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.35)'; }}>
          ← MENU
        </button>
      </div>
    </div>
  );
}
