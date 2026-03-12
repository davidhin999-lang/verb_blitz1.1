// Audio engine for game sound effects

export function createAudio() {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const masterGain = audioContext.createGain();
  masterGain.connect(audioContext.destination);
  masterGain.gain.value = 0.3;

  const playTone = (freq, duration, type = 'sine', gain = 0.2) => {
    const osc = audioContext.createOscillator();
    const g = audioContext.createGain();
    osc.connect(g);
    g.connect(masterGain);
    osc.frequency.value = freq;
    osc.type = type;
    g.gain.setValueAtTime(gain, audioContext.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + duration);
  };

  const playNoise = (duration, gain = 0.2) => {
    const bufferSize = audioContext.sampleRate * duration;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;
    const whiteNoise = audioContext.createBufferSource();
    whiteNoise.buffer = buffer;
    const g = audioContext.createGain();
    whiteNoise.connect(g);
    g.connect(masterGain);
    g.gain.setValueAtTime(gain, audioContext.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    whiteNoise.start(audioContext.currentTime);
    whiteNoise.stop(audioContext.currentTime + duration);
  };

  const playHit = () => {
    playTone(523.25, 0.1, 'square', 0.15);
    playTone(659.25, 0.08, 'square', 0.1);
    playNoise(0.05, 0.08);
  };

  const playMiss = () => {
    playTone(220, 0.2, 'sawtooth', 0.2);
    playNoise(0.1, 0.15);
  };

  const playLevelUp = () => {
    playTone(261.63, 0.15, 'sine', 0.2);
    setTimeout(() => playTone(329.63, 0.15, 'sine', 0.2), 100);
    setTimeout(() => playTone(392.00, 0.15, 'sine', 0.2), 200);
    setTimeout(() => playTone(523.25, 0.25, 'sine', 0.25), 300);
  };

  const playGameOver = () => {
    playTone(440, 0.2, 'sawtooth', 0.2);
    setTimeout(() => playTone(330, 0.2, 'sawtooth', 0.2), 150);
    setTimeout(() => playTone(220, 0.4, 'sawtooth', 0.25), 300);
    playNoise(0.3, 0.2);
  };

  const playBossAppear = () => {
    playNoise(0.3, 0.25);
    playTone(110, 0.4, 'sawtooth', 0.3);
    setTimeout(() => playTone(55, 0.6, 'sawtooth', 0.35), 100);
  };

  const playBossHit = () => {
    playNoise(0.2, 0.3);
    playTone(130.81, 0.15, 'square', 0.25);
    playTone(65.41, 0.2, 'square', 0.3);
  };

  const playBossDefeat = () => {
    playNoise(0.4, 0.35);
    playTone(523.25, 0.1, 'square', 0.3);
    setTimeout(() => playTone(659.25, 0.1, 'square', 0.3), 50);
    setTimeout(() => playTone(783.99, 0.1, 'square', 0.3), 100);
    setTimeout(() => playTone(1046.50, 0.3, 'square', 0.35), 150);
  };

  const playBossPhase = () => {
    playTone(196.00, 0.2, 'sawtooth', 0.3);
    playNoise(0.15, 0.25);
  };

  const playEMP = () => {
    playNoise(0.4, 0.4);
    playTone(80, 0.3, 'sawtooth', 0.35);
    setTimeout(() => playTone(60, 0.3, 'sawtooth', 0.35), 100);
    setTimeout(() => playTone(40, 0.3, 'sawtooth', 0.35), 200);
  };

  const playSlowmo = () => {
    playTone(880, 0.2, 'sine', 0.2);
    setTimeout(() => playTone(1760, 0.2, 'sine', 0.2), 100);
    setTimeout(() => playTone(3520, 0.2, 'sine', 0.2), 200);
  };

  const playShield = () => {
    playTone(440, 0.1, 'sine', 0.2);
    setTimeout(() => playTone(554.37, 0.1, 'sine', 0.2), 50);
    setTimeout(() => playTone(659.25, 0.1, 'sine', 0.2), 100);
    setTimeout(() => playTone(880, 0.2, 'sine', 0.25), 150);
  };

  const playBeam = () => {
    playNoise(0.05, 0.15);
    playTone(2000, 0.05, 'square', 0.1);
  };

  const playSort = () => {
    playTone(440, 0.08, 'sine', 0.15);
    setTimeout(() => playTone(554.37, 0.08, 'sine', 0.15), 40);
  };

  return {
    playHit,
    playMiss,
    playLevelUp,
    playGameOver,
    playBossAppear,
    playBossHit,
    playBossDefeat,
    playBossPhase,
    playEMP,
    playSlowmo,
    playShield,
    playBeam,
    playSort
  };
}
