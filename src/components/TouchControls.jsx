// ══════════════════════════════════════════════════════════════════════════════
// ── TouchControls — [←][→] buttons for boss phase on mobile ─────────────────
// ══════════════════════════════════════════════════════════════════════════════
import { EventBus } from '../phaser/EventBus.js';

export default function TouchControls() {
  return (
    <div style={{
      position: 'absolute', bottom: 8, left: 0, right: 0,
      display: 'flex', justifyContent: 'space-between',
      padding: '0 20px', pointerEvents: 'all', zIndex: 20,
    }}>
      <button
        onTouchStart={(e) => { e.preventDefault(); EventBus.emit('touch-left', { active: true }); }}
        onTouchEnd={() => EventBus.emit('touch-left', { active: false })}
        onMouseDown={() => EventBus.emit('touch-left', { active: true })}
        onMouseUp={() => EventBus.emit('touch-left', { active: false })}
        style={{
          width: 64, height: 64, borderRadius: 32,
          background: 'rgba(255,255,255,0.08)',
          border: '2px solid rgba(255,255,255,0.2)',
          color: '#fff', fontSize: 24, fontWeight: 900,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', WebkitTapHighlightColor: 'transparent',
          fontFamily: "'Courier New', monospace",
        }}
      >←</button>
      <button
        onTouchStart={(e) => { e.preventDefault(); EventBus.emit('touch-right', { active: true }); }}
        onTouchEnd={() => EventBus.emit('touch-right', { active: false })}
        onMouseDown={() => EventBus.emit('touch-right', { active: true })}
        onMouseUp={() => EventBus.emit('touch-right', { active: false })}
        style={{
          width: 64, height: 64, borderRadius: 32,
          background: 'rgba(255,255,255,0.08)',
          border: '2px solid rgba(255,255,255,0.2)',
          color: '#fff', fontSize: 24, fontWeight: 900,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', WebkitTapHighlightColor: 'transparent',
          fontFamily: "'Courier New', monospace",
        }}
      >→</button>
    </div>
  );
}
