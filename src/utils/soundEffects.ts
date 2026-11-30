// Lightweight Web Audio API sound synthesizer — muted by default until user enables sound.
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  delay = 0,
  type: OscillatorType = 'sine',
  volume = 0.08
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const startTime = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, startTime);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export const mirasSounds = {
  stepTick(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.09, 0, 'triangle', 0.06);
  },
  xpEarned(enabled: boolean) {
    if (!enabled) return;
    playTone(587.33, 0.12, 0, 'sine', 0.07);
    playTone(783.99, 0.18, 0.08, 'sine', 0.08);
  },
  challengeComplete(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.14, 0, 'triangle', 0.08);
    playTone(659.25, 0.14, 0.09, 'triangle', 0.08);
    playTone(783.99, 0.16, 0.18, 'triangle', 0.09);
    playTone(1046.5, 0.32, 0.27, 'sine', 0.09);
  },
  badgeUnlock(enabled: boolean) {
    if (!enabled) return;
    playTone(659.25, 0.15, 0, 'sine', 0.07);
    playTone(880, 0.15, 0.1, 'sine', 0.07);
    playTone(1174.66, 0.3, 0.2, 'sine', 0.08);
  },
  levelUp(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.14, 0, 'triangle', 0.08);
    playTone(659.25, 0.14, 0.1, 'triangle', 0.08);
    playTone(783.99, 0.14, 0.2, 'triangle', 0.08);
    playTone(1046.5, 0.22, 0.3, 'triangle', 0.09);
    playTone(1318.5, 0.38, 0.42, 'sine', 0.08);
  },
};
