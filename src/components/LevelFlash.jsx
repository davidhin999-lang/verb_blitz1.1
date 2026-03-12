// ══════════════════════════════════════════════════════════════════════════════
// ── LevelFlash — "LEVEL UP" / "BOSS INCOMING" overlay ───────────────────────
// ══════════════════════════════════════════════════════════════════════════════
import { PALETTE } from '../game/constants.js';

export default function LevelFlash({ levelFlash, bossFlash, powerFlash, level }) {
  const pal = PALETTE[level - 1];

  return (
    <>
      <style>{`
        @keyframes fadeInOut{0%{opacity:0;transform:scale(0.7)}15%{opacity:1;transform:scale(1.05)}75%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.1)}}
        @keyframes powerPop{0%{opacity:0;transform:scale(0.3)}30%{opacity:1;transform:scale(1.2)}100%{opacity:0;transform:scale(1.5) translateY(-30px)}}
        @keyframes bossWarn{0%,100%{opacity:0.6}50%{opacity:1}}
      `}</style>

      {/* Level up flash with grammar tip */}
      {levelFlash && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 10, animation: 'fadeInOut 3s ease forwards', fontFamily: "'Courier New', monospace" }}>
          <div style={{ textAlign: 'center', maxWidth: 340, padding: '0 16px' }}>
            <div style={{ color: '#fff', fontSize: 10, letterSpacing: 8, opacity: 0.6, marginBottom: 6 }}>LEVEL UP</div>
            <div style={{ color: pal.word, fontSize: 40, fontWeight: 900, letterSpacing: 4, textShadow: `0 0 60px ${pal.glow},0 0 120px ${pal.glow}50` }}>{levelFlash.name}</div>
            {levelFlash.tip && (
              <div style={{ marginTop: 14, background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '10px 14px', textAlign: 'left' }}>
                <div style={{ color: '#fde68a', fontSize: 8, letterSpacing: 4, marginBottom: 5 }}>DID YOU KNOW?</div>
                <div style={{ color: '#fde68a', fontSize: 9, fontWeight: 700, marginBottom: 3 }}>{levelFlash.tip.title}</div>
                {levelFlash.tip.tip.split('\n').map((line, i) => (
                  <div key={i} style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, lineHeight: 1.6 }}>{line}</div>
                ))}
              </div>
            )}
            {level >= 2 && level <= 4 && (
              <div style={{ marginTop: 8, color: 'rgba(255,255,255,0.4)', fontSize: 8, letterSpacing: 3 }}>
                NEW MODE: <span style={{ color: ({ 2: '#c084fc', 3: '#fde68a', 4: '#4ade80' })[level], fontWeight: 700 }}>
                  {({ 2: 'REVERSE', 3: 'SORT', 4: 'FILL-IN' })[level]}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Power-up activation flash */}
      {powerFlash && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 12, animation: 'powerPop 1.5s ease forwards', fontFamily: "'Courier New', monospace" }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 40 }}>{powerFlash.icon}</div>
            <div style={{ color: powerFlash.color, fontSize: 20, fontWeight: 900, letterSpacing: 6, textShadow: `0 0 40px ${powerFlash.color}`, marginTop: 4 }}>{powerFlash.label}</div>
          </div>
        </div>
      )}

      {/* Boss incoming flash */}
      {bossFlash && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 15, background: 'rgba(255,0,0,0.08)', animation: 'bossWarn 0.5s ease infinite', fontFamily: "'Courier New', monospace" }}>
          <div style={{ color: '#ff4444', fontSize: 22, fontWeight: 900, letterSpacing: 6, textShadow: '0 0 40px #ff0000, 0 0 80px #ff000060' }}>
            ⚠ BOSS INCOMING ⚠
          </div>
        </div>
      )}
    </>
  );
}
