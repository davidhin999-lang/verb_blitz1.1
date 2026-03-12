// ══════════════════════════════════════════════════════════════════════════════
// ── Menu — Electric canvas menu, GlitchTitle, BoltButton, level selector ────
// ══════════════════════════════════════════════════════════════════════════════
import { useState, useEffect, useRef } from 'react';
import { VERB_PAIRS, LEVEL_CFG, PALETTE } from '../game/constants.js';

function GlitchTitle() {
  const [glitch, setGlitch] = useState(false);
  useEffect(() => {
    const scheduleGlitch = () => {
      const delay = 1800 + Math.random() * 3000;
      return setTimeout(() => {
        setGlitch(true);
        setTimeout(() => setGlitch(false), 120 + Math.random() * 200);
        t = scheduleGlitch();
      }, delay);
    };
    let t = scheduleGlitch();
    return () => clearTimeout(t);
  }, []);
  const bs = {
    fontFamily: "'Courier New',monospace", fontSize: 'clamp(42px,9vw,80px)',
    fontWeight: 900, letterSpacing: '-1px', lineHeight: 1, position: 'relative', display: 'inline-block',
  };
  return (
    <div style={{ position: 'relative', display: 'inline-block', textAlign: 'center' }}>
      <div style={{ ...bs, position: 'absolute', top: 0, left: 0, right: 0, color: '#ffe44d', filter: 'blur(18px)', opacity: 0.5, userSelect: 'none' }}>VERB<br />BLITZ</div>
      <div style={{ ...bs, position: 'absolute', top: 0, left: 0, right: 0, color: '#38bdf8', filter: 'blur(8px)', opacity: 0.35, userSelect: 'none' }}>VERB<br />BLITZ</div>
      {glitch && <div style={{ ...bs, position: 'absolute', top: `${(Math.random() - 0.5) * 6}px`, left: `${2 + Math.random() * 4}px`, color: '#ff4d4d', opacity: 0.7, clipPath: `inset(${Math.random() * 60}% 0 ${Math.random() * 30}% 0)`, userSelect: 'none' }}>VERB<br />BLITZ</div>}
      {glitch && <div style={{ ...bs, position: 'absolute', top: `${(Math.random() - 0.5) * 4}px`, left: `${-2 - Math.random() * 3}px`, color: '#00ffff', opacity: 0.5, clipPath: `inset(${Math.random() * 30}% 0 ${Math.random() * 60}% 0)`, userSelect: 'none' }}>VERB<br />BLITZ</div>}
      <div style={{ ...bs, position: 'relative', background: 'linear-gradient(160deg,#ffffff 0%,#e0f2fe 35%,#ffe44d 65%,#ffffff 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: glitch ? 'brightness(1.8)' : 'brightness(1.05)' }}>
        VERB<br /><span style={{ background: 'linear-gradient(160deg,#ffe44d 0%,#fbbf24 40%,#f97316 70%,#ffe44d 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>BLITZ</span>
      </div>
      <div style={{ position: 'absolute', bottom: -6, left: '5%', right: '5%', height: '2px', background: 'linear-gradient(90deg,transparent,#ffe44d,#7dd3fc,#ffe44d,transparent)', boxShadow: '0 0 12px #ffe44d, 0 0 24px #fbbf2480', animation: 'elUnderline 2s ease-in-out infinite' }} />
    </div>
  );
}

function BoltButton({ onClick, children, color = '#ffe44d', glow = '#fbbf24' }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} onTouchStart={() => setHov(true)} onTouchEnd={() => setHov(false)}
      style={{
        position: 'relative', background: hov ? `${color}18` : 'rgba(255,255,255,0.04)',
        border: `1.5px solid ${hov ? color : color + '60'}`, color: hov ? color : color + 'aa',
        fontSize: 12, letterSpacing: 5, padding: '14px 40px', cursor: 'pointer', borderRadius: 4,
        fontFamily: "'Courier New',monospace",
        boxShadow: hov ? `0 0 40px ${glow}55, 0 0 80px ${glow}20` : `0 0 20px ${glow}20`,
        transition: 'all 0.18s', overflow: 'hidden',
      }}>
      <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
    </button>
  );
}

export { BoltButton };

export default function Menu({ onStart, selectedStart, setSelectedStart }) {
  const menuCanvasRef = useRef(null);

  useEffect(() => {
    const canvas = menuCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    let bolts = [], sparks = [];
    let orbs = [
      { x: 0.18, y: 0.22, phase: 0, speed: 0.008 }, { x: 0.82, y: 0.18, phase: 2.1, speed: 0.011 },
      { x: 0.50, y: 0.70, phase: 4.2, speed: 0.007 }, { x: 0.12, y: 0.78, phase: 1.3, speed: 0.009 },
      { x: 0.88, y: 0.62, phase: 3.5, speed: 0.010 }, { x: 0.35, y: 0.45, phase: 5.1, speed: 0.013 },
    ];
    function resize() {
      canvas.width = canvas.offsetWidth || window.innerWidth;
      canvas.height = canvas.offsetHeight || window.innerHeight;
    }
    resize(); window.addEventListener('resize', resize);
    function makeBolt(x1, y1, x2, y2, jag = 0.38, depth = 0) {
      if (depth > 6) return [[x1, y1], [x2, y2]];
      const d = Math.hypot(x2 - x1, y2 - y1);
      const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * jag * d;
      const my = (y1 + y2) / 2 + (Math.random() - 0.5) * jag * d;
      return [...makeBolt(x1, y1, mx, my, jag * 0.6, depth + 1), ...makeBolt(mx, my, x2, y2, jag * 0.6, depth + 1)];
    }
    function spawnBolt() {
      const W = canvas.width, H = canvas.height;
      const a = orbs[Math.floor(Math.random() * orbs.length)];
      const b = Math.random() > 0.25 ? orbs[Math.floor(Math.random() * orbs.length)] : { x: Math.random(), y: Math.random() };
      if (a === b) return;
      const pts = makeBolt(a.x * W, a.y * H, b.x * W, b.y * H, 0.42);
      const colors = ['#e0f2fe', '#fde68a', '#ffffff', '#a5f3fc'];
      const color = colors[Math.floor(Math.random() * colors.length)];
      bolts.push({ pts, alpha: 1, decay: 0.035 + Math.random() * 0.04, color, width: 0.8 + Math.random() * 1.8 });
      for (let i = 0; i < 10; i++) { const a2 = Math.random() * Math.PI * 2, spd = 1.5 + Math.random() * 5; sparks.push({ x: a.x * W, y: a.y * H, vx: Math.cos(a2) * spd, vy: Math.sin(a2) * spd, life: 20 + Math.random() * 25, maxLife: 45, color }); }
    }
    function draw(ts) {
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = '#06080f'; ctx.fillRect(0, 0, W, H);
      const vign = ctx.createRadialGradient(W / 2, H / 2, H * 0.08, W / 2, H / 2, H * 0.9);
      vign.addColorStop(0, 'rgba(0,5,20,0)'); vign.addColorStop(1, 'rgba(0,0,0,0.92)');
      ctx.fillStyle = vign; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(20,60,140,0.12)'; ctx.lineWidth = 0.4;
      for (let x = 0; x < W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      orbs.forEach(o => {
        o.phase += o.speed; o.x = Math.max(0.06, Math.min(0.94, o.x + Math.sin(o.phase * 1.4) * 0.0007)); o.y = Math.max(0.06, Math.min(0.94, o.y + Math.cos(o.phase * 0.9) * 0.0005));
        const ox = o.x * W, oy = o.y * H, pulse = 0.5 + Math.sin(o.phase * 2.8) * 0.3;
        const r1 = ctx.createRadialGradient(ox, oy, 0, ox, oy, 70 + pulse * 35);
        r1.addColorStop(0, `rgba(120,210,255,${0.15 + pulse * 0.1})`); r1.addColorStop(0.5, 'rgba(40,100,220,0.06)'); r1.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = r1; ctx.fillRect(ox - 150, oy - 150, 300, 300);
        ctx.beginPath(); ctx.arc(ox, oy, 2 + pulse * 1.8, 0, Math.PI * 2); ctx.fillStyle = `rgba(200,240,255,${0.8 + pulse * 0.2})`; ctx.shadowColor = '#7dd3fc'; ctx.shadowBlur = 14 + pulse * 12; ctx.fill(); ctx.shadowBlur = 0;
      });
      if (Math.random() < 0.05) spawnBolt();
      bolts = bolts.filter(b => b.alpha > 0.02);
      bolts.forEach(b => { b.alpha *= (1 - b.decay); ctx.beginPath(); ctx.moveTo(b.pts[0][0], b.pts[0][1]); b.pts.slice(1).forEach(p => ctx.lineTo(p[0], p[1])); ctx.strokeStyle = `rgba(180,230,255,${b.alpha * 0.25})`; ctx.lineWidth = b.width * 3.5; ctx.stroke(); ctx.strokeStyle = `rgba(255,255,255,${b.alpha})`; ctx.lineWidth = b.width * 0.55; ctx.stroke(); });
      sparks = sparks.filter(s => { s.x += s.vx; s.y += s.vy; s.vy += 0.18; s.life--; const a = s.life / s.maxLife; ctx.beginPath(); ctx.arc(s.x, s.y, 1.8 * a, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,245,180,${a * 0.95})`; ctx.fill(); return s.life > 0; });
      const scanY = (ts * 0.045) % H; const sg = ctx.createLinearGradient(0, scanY - 10, 0, scanY + 10); sg.addColorStop(0, 'rgba(120,210,255,0)'); sg.addColorStop(0.5, 'rgba(120,210,255,0.035)'); sg.addColorStop(1, 'rgba(120,210,255,0)'); ctx.fillStyle = sg; ctx.fillRect(0, scanY - 10, W, 20);
      raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}>
      <canvas ref={menuCanvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 0, fontFamily: "'Courier New',monospace", overflowY: 'auto', padding: '10px 0' }}>
        <style>{`
          @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
          @keyframes chargeFlicker{0%,100%{opacity:1}92%{opacity:1}93%{opacity:0.3}94%{opacity:1}96%{opacity:0.6}97%{opacity:1}}
          @keyframes elUnderline{0%,100%{opacity:0.6;transform:scaleX(0.82)}50%{opacity:1;transform:scaleX(1)}}
          @keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
          .lvbtn2{transition:all 0.16s!important;cursor:pointer;}.lvbtn2:hover{transform:scale(1.07) translateY(-2px)!important;}
        `}</style>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 14, animation: 'fadeUp 0.5s ease both' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 10, background: 'rgba(255,228,77,0.08)', border: '1px solid rgba(255,228,77,0.25)', borderRadius: 20, padding: '4px 12px' }}>
            <span style={{ color: '#ffe44d', fontSize: 8, letterSpacing: 3 }}>⚡ A2 ENGLISH</span>
            <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: 7 }}>·</span>
            <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 8, letterSpacing: 2 }}>PAST TENSE</span>
          </div>
          <GlitchTitle />
          <div style={{ marginTop: 14, color: 'rgba(255,255,255,0.3)', fontSize: 10, letterSpacing: 3, animation: 'chargeFlicker 4s ease-in-out infinite' }}>
            PILOT YOUR SHIP · DESTROY VERB ASTEROIDS
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 10, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(125,211,252,0.08)', border: '1px solid rgba(125,211,252,0.2)', borderRadius: 4, padding: '3px 8px' }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#7dd3fc', boxShadow: '0 0 8px #38bdf8' }} />
              <span style={{ color: '#7dd3fc', fontSize: 8, letterSpacing: 1 }}>REGULAR → +ed</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(253,230,138,0.08)', border: '1px solid rgba(253,230,138,0.2)', borderRadius: 4, padding: '3px 8px' }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#fde68a', boxShadow: '0 0 8px #fbbf24' }} />
              <span style={{ color: '#fde68a', fontSize: 8, letterSpacing: 1 }}>IRREGULAR → memorize!</span>
            </div>
          </div>
        </div>

        {/* Level selector */}
        <div style={{ textAlign: 'center', marginBottom: 16, animation: 'fadeUp 0.7s ease both', animationDelay: '0.1s', opacity: 0, animationFillMode: 'forwards' }}>
          <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: 7, letterSpacing: 5, marginBottom: 8 }}>SELECT STARTING LEVEL</div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            {LEVEL_CFG.map((l, i) => {
              const p = PALETTE[i], sel = selectedStart === i + 1;
              return (
                <button key={i} className="lvbtn2" onClick={() => setSelectedStart(i + 1)} style={{
                  position: 'relative', background: sel ? `linear-gradient(135deg,${p.word}18,${p.glow}10)` : 'rgba(255,255,255,0.025)',
                  border: `1.5px solid ${sel ? p.word : p.word + '25'}`, color: sel ? p.word : p.word + '55',
                  padding: '8px 12px', borderRadius: 6, minWidth: 68, fontFamily: "'Courier New',monospace",
                  boxShadow: sel ? `0 0 22px ${p.glow}35` : 'none', overflow: 'hidden',
                }}>
                  {sel && <>
                    <div style={{ position: 'absolute', top: 0, left: 0, width: 8, height: 2, background: p.word }} />
                    <div style={{ position: 'absolute', top: 0, left: 0, width: 2, height: 8, background: p.word }} />
                    <div style={{ position: 'absolute', bottom: 0, right: 0, width: 8, height: 2, background: p.word }} />
                    <div style={{ position: 'absolute', bottom: 0, right: 0, width: 2, height: 8, background: p.word }} />
                  </>}
                  <div style={{ fontSize: 18, fontWeight: 900, marginBottom: 1, lineHeight: 1 }}>{i + 1}</div>
                  <div style={{ fontSize: 7, letterSpacing: 2, marginBottom: 3 }}>{l.name}</div>
                  <div style={{ fontSize: 6, opacity: sel ? 0.7 : 0.4, lineHeight: 1.5 }}>{l.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Start button */}
        <div style={{ animation: 'fadeUp 0.9s ease both', animationDelay: '0.2s', opacity: 0, animationFillMode: 'forwards', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <BoltButton onClick={() => onStart(selectedStart)}>⚡ PLAY FROM LV {selectedStart}</BoltButton>
          <div style={{ color: 'rgba(255,255,255,0.15)', fontSize: 7, letterSpacing: 3 }}>AUTO-SCALES AFTER EACH LEVEL</div>
        </div>

        {/* Bottom verb marquee */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '8px 0', borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.5)', overflow: 'hidden', display: 'flex' }}>
          <div style={{ display: 'flex', gap: 28, animation: 'marquee 22s linear infinite', whiteSpace: 'nowrap', willChange: 'transform' }}>
            {[...VERB_PAIRS, ...VERB_PAIRS].map((v, i) => (
              <span key={i} style={{ fontSize: 9, letterSpacing: 2, color: v.regular ? 'rgba(125,211,252,0.35)' : 'rgba(253,230,138,0.35)' }}>
                {v.base} → {v.past}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
