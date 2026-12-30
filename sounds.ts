let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  delay = 0,
  endFreq?: number
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playMoveSound(kind: 'move' | 'capture' | 'castle' | 'check' | 'gameover' | 'promote') {
  try {
    switch (kind) {
      case 'move':
        playTone(210, 0.055, 'triangle', 0.14, 0, 125);
        playTone(620, 0.025, 'sine', 0.04, 0, 320);
        break;
      case 'capture':
        playTone(160, 0.09, 'triangle', 0.22, 0, 68);
        playTone(440, 0.045, 'square', 0.05, 0, 160);
        break;
      case 'castle':
        playTone(200, 0.055, 'triangle', 0.12, 0, 130);
        playTone(240, 0.06, 'triangle', 0.14, 0.09, 145);
        break;
      case 'check':
        playTone(520, 0.09, 'sine', 0.13, 0, 480);
        playTone(760, 0.11, 'sine', 0.1, 0.06, 700);
        break;
      case 'promote':
        playTone(440, 0.08, 'triangle', 0.1, 0);
        playTone(554, 0.08, 'triangle', 0.1, 0.06);
        playTone(659, 0.12, 'triangle', 0.12, 0.12);
        break;
      case 'gameover':
        playTone(392, 0.14, 'triangle', 0.12, 0);
        playTone(494, 0.14, 'triangle', 0.12, 0.09);
        playTone(587, 0.26, 'triangle', 0.14, 0.18);
        break;
    }
  } catch {
    // Ignore audio errors on locked autoplay contexts
  }
}
