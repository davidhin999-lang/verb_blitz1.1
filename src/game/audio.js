// ══════════════════════════════════════════════════════════════════════════════
// ── Audio Engine — Web Audio API (no Phaser.Sound) ──────────────────────────
// ══════════════════════════════════════════════════════════════════════════════

export function createAudio() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const master = ctx.createGain();
  master.gain.value = 0.28;
  master.connect(ctx.destination);

  // Reverb
  const reverbNode = ctx.createConvolver();
  const reverbGain = ctx.createGain();
  reverbGain.gain.value = 0.28;
  const iLen = ctx.sampleRate * 2.5;
  const impulse = ctx.createBuffer(2, iLen, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const ch = impulse.getChannelData(c);
    for (let i = 0; i < iLen; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / iLen, 1.8);
  }
  reverbNode.buffer = impulse;
  reverbNode.connect(reverbGain);
  reverbGain.connect(master);

  // Ambient pads
  const pads = [110, 131, 165, 220].map(freq => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.value = 0.04;
    osc.connect(g);
    g.connect(reverbNode);
    osc.start();
    return { osc, gain: g };
  });

  // Beat machine
  let beatTimer = null, beatStep = 0;
  let currentBpm = 75, beatStartTime = 0, beatIntervalMs = 800;

  function playBeat(level) {
    if (beatTimer) clearInterval(beatTimer);
    beatStep = 0;
    currentBpm = [72, 92, 112, 138, 172][level - 1] || 72;
    beatIntervalMs = (60000 / currentBpm) / 2;
    beatStartTime = ctx.currentTime;
    beatTimer = setInterval(() => {
      const s = beatStep % 16;
      beatStep++;
      const now = ctx.currentTime;

      // Kick
      if ([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0][s]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(160, now);
        o.frequency.exponentialRampToValueAtTime(35, now + 0.14);
        g.gain.setValueAtTime(level >= 4 ? 0.85 : 0.5, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        o.connect(g); g.connect(master); o.start(); o.stop(now + 0.25);
      }

      // Snare
      if ([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0][s] && level >= 2) {
        const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
        o.type = 'sawtooth'; o.frequency.value = 220;
        f.type = 'bandpass'; f.frequency.value = 2000; f.Q.value = 1.5;
        g.gain.setValueAtTime(level >= 4 ? 0.38 : 0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        o.connect(f); f.connect(g); g.connect(master); o.start(); o.stop(now + 0.12);
      }

      // Hi-hat
      const hhPat = level >= 4
        ? [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
        : [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
      if (hhPat[s] && level >= 2) {
        const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
        o.type = 'square'; o.frequency.value = 7000 + Math.random() * 3000;
        f.type = 'highpass'; f.frequency.value = 5500;
        g.gain.setValueAtTime(level >= 5 ? 0.2 : 0.1, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + (level >= 4 ? 0.04 : 0.07));
        o.connect(f); f.connect(g); g.connect(master); o.start(); o.stop(now + 0.07);
      }

      // Melody
      if (level >= 3) {
        const n = [0, 0, 0, 2, 0, 0, 1, 0, 0, 3, 0, 0, 0, 1, 0, 4][s];
        if (n > 0) {
          const freqs = [0, 440, 523, 587, 659];
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = level >= 5 ? 'sawtooth' : 'triangle';
          o.frequency.value = freqs[n] * (level >= 4 ? 2 : 1);
          g.gain.setValueAtTime(0.13, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
          o.connect(g); g.connect(reverbNode); g.connect(master); o.start(); o.stop(now + 0.2);
        }
      }

      // Bass
      if (level >= 2 && [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0][s]) {
        const bassF = [55, 55, 65, 55, 49, 55, 58, 55];
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sawtooth'; o.frequency.value = bassF[s % bassF.length];
        g.gain.setValueAtTime(level >= 4 ? 0.3 : 0.18, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        o.connect(g); g.connect(master); o.start(); o.stop(now + 0.22);
      }
    }, beatIntervalMs);
  }

  function getBeatPhase() {
    const elapsed = ctx.currentTime - beatStartTime;
    const beatDur = 60 / currentBpm;
    return (elapsed % beatDur) / beatDur;
  }

  function getBpm() { return currentBpm; }

  function setPadVolume(level) {
    const vol = [0.06, 0.05, 0.04, 0.03, 0.015][level - 1] || 0.06;
    pads.forEach(p => p.gain.gain.setTargetAtTime(vol, ctx.currentTime, 0.8));
  }

  function playHit(level) {
    const rootFreqs = [220, 261, 329, 392, 523];
    const f = rootFreqs[Math.floor(Math.random() * rootFreqs.length)];
    const now = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = level >= 4 ? 'sawtooth' : 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.4, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    o.connect(g); g.connect(reverbNode); g.connect(master); o.start(); o.stop(now + 0.35);
    const o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o2.type = 'sine'; o2.frequency.value = f * 1.5;
    g2.gain.setValueAtTime(0.18, now); g2.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    o2.connect(g2); g2.connect(master); o2.start(); o2.stop(now + 0.25);
    const o3 = ctx.createOscillator(), g3 = ctx.createGain();
    o3.type = 'sine'; o3.frequency.value = f * 2;
    g3.gain.setValueAtTime(0.1, now + 0.05); g3.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    o3.connect(g3); g3.connect(reverbNode); o3.start(now + 0.05); o3.stop(now + 0.3);
  }

  function playMiss() {
    const now = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.value = 88; f.type = 'lowpass'; f.frequency.value = 280;
    g.gain.setValueAtTime(0.5, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    o.connect(f); f.connect(g); g.connect(master); o.start(); o.stop(now + 0.5);
  }

  function playLevelUp() {
    [261, 329, 392, 523, 659].forEach((f, i) => {
      const t = ctx.currentTime + i * 0.11;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.38, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      o.connect(g); g.connect(reverbNode); g.connect(master); o.start(t); o.stop(t + 0.28);
    });
  }

  function playEMP() {
    [200, 400, 800, 1600].forEach((f, i) => {
      const t = ctx.currentTime + i * 0.04;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.2, t + 0.25);
      g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g); g.connect(reverbNode); g.connect(master); o.start(t); o.stop(t + 0.3);
    });
  }

  function playSlowmo() {
    const now = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(880, now);
    o.frequency.exponentialRampToValueAtTime(220, now + 0.6);
    g.gain.setValueAtTime(0.2, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    o.connect(g); g.connect(reverbNode); g.connect(master); o.start(); o.stop(now + 0.8);
  }

  function playShield() {
    [523, 659, 784].forEach((f, i) => {
      const t = ctx.currentTime + i * 0.08;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g); g.connect(reverbNode); g.connect(master); o.start(t); o.stop(t + 0.3);
    });
  }

  function playBeam() {
    const now = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(2000, now);
    o.frequency.exponentialRampToValueAtTime(800, now + 0.12);
    f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 2;
    g.gain.setValueAtTime(0.15, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    o.connect(f); f.connect(g); g.connect(master); o.start(); o.stop(now + 0.15);
  }

  function playSort(correct) {
    const now = ctx.currentTime;
    const freq = correct ? 660 : 150;
    const type = correct ? 'triangle' : 'sawtooth';
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.3, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    o.connect(g); g.connect(master); o.start(); o.stop(now + 0.2);
  }

  function playBossAppear() {
    [110, 165, 220, 330, 440].forEach((f, i) => {
      const t = ctx.currentTime + i * 0.06;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.value = f;
      g.gain.setValueAtTime(0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.15);
    });
  }

  function playBossHit() {
    const now = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(600, now);
    o.frequency.exponentialRampToValueAtTime(80, now + 0.2);
    g.gain.setValueAtTime(0.35, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    o.connect(g); g.connect(master); o.start(); o.stop(now + 0.25);
    const o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o2.type = 'square';
    o2.frequency.setValueAtTime(300, now);
    o2.frequency.exponentialRampToValueAtTime(50, now + 0.15);
    g2.gain.setValueAtTime(0.15, now); g2.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    o2.connect(g2); g2.connect(master); o2.start(); o2.stop(now + 0.18);
  }

  function playBossIntro() {
    [82, 98, 110, 131, 165].forEach((f, i) => {
      const t = ctx.currentTime + i * 0.12;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.value = f;
      g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.connect(g); g.connect(reverbNode); g.connect(master); o.start(t); o.stop(t + 0.35);
    });
  }

  function playBossDefeated() {
    [523, 587, 659, 784, 880, 988, 1047].forEach((f, i) => {
      const t = ctx.currentTime + i * 0.09;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      o.connect(g); g.connect(reverbNode); g.connect(master); o.start(t); o.stop(t + 0.4);
    });
  }

  function destroy() {
    if (beatTimer) clearInterval(beatTimer);
    try { ctx.close(); } catch (e) { /* ignore */ }
  }

  return {
    ctx, playBeat, setPadVolume, getBeatPhase, getBpm,
    playHit, playMiss, playLevelUp,
    playEMP, playSlowmo, playShield, playBeam, playSort,
    playBossAppear, playBossHit, playBossIntro, playBossDefeated,
    destroy,
  };
}
