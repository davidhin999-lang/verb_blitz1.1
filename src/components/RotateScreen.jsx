// ══════════════════════════════════════════════════════════════════════════════
// ── RotateScreen — shown when mobile device is in portrait ──────────────────
// ══════════════════════════════════════════════════════════════════════════════

export default function RotateScreen() {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#06080f',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Courier New', monospace", color: '#fff', zIndex: 9999,
      padding: 20, textAlign: 'center',
    }}>
      <div style={{ fontSize: 64, marginBottom: 20, animation: 'rotateIcon 2s ease-in-out infinite' }}>📱</div>
      <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 4, color: '#ffe44d', marginBottom: 12 }}>
        ROTATE YOUR DEVICE
      </div>
      <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', letterSpacing: 2, lineHeight: 1.8 }}>
        Gira tu dispositivo para jugar<br />
        Rotate your device to play
      </div>
      <div style={{
        marginTop: 24, width: 80, height: 50, border: '2px solid #ffe44d40',
        borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ width: 50, height: 30, border: '2px solid #ffe44d', borderRadius: 4 }} />
      </div>
      <div style={{ color: '#ffe44d60', fontSize: 8, letterSpacing: 4, marginTop: 10 }}>LANDSCAPE MODE</div>
      <style>{`@keyframes rotateIcon{0%,100%{transform:rotate(0deg)}50%{transform:rotate(90deg)}}`}</style>
    </div>
  );
}
