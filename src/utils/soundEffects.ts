// Web Audio API Sound Synthesizer (Zero external audio files)

let audioCtx: AudioContext | null = null;
let isMuted = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

export async function unlockAudioContext(): Promise<void> {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    // Play a silent 1-sample buffer to fully unlock iOS Safari & mobile Chrome audio
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Ignore autoplay lock errors silently
  }
}

export function setSoundMuted(muted: boolean): void {
  isMuted = muted;
}

export function getSoundMuted(): boolean {
  return isMuted;
}

/**
 * Sparkle / Chime sound when student answers correctly (0.45 - 0.58s)
 */
export async function playCorrectSound(): Promise<void> {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return;
    }
  }

  const now = ctx.currentTime;
  // Bright ascending crystal chime (C6 -> E6 -> G6 -> C7)
  const notes = [
    { freq: 1046.5, start: 0, dur: 0.22, gain: 0.14 },
    { freq: 1318.5, start: 0.08, dur: 0.24, gain: 0.15 },
    { freq: 1567.98, start: 0.16, dur: 0.28, gain: 0.15 },
    { freq: 2093.0, start: 0.25, dur: 0.32, gain: 0.16 },
  ];

  notes.forEach(({ freq, start, dur, gain }) => {
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const amp = ctx.createGain();
    const harmonicAmp = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + start);

    // Subtle bell overtone
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now + start);

    amp.gain.setValueAtTime(0.0001, now + start);
    amp.gain.exponentialRampToValueAtTime(gain, now + start + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);

    harmonicAmp.gain.setValueAtTime(0.0001, now + start);
    harmonicAmp.gain.exponentialRampToValueAtTime(gain * 0.2, now + start + 0.01);
    harmonicAmp.gain.exponentialRampToValueAtTime(0.0001, now + start + dur * 0.65);

    osc.connect(amp);
    harmonic.connect(harmonicAmp);
    amp.connect(ctx.destination);
    harmonicAmp.connect(ctx.destination);

    osc.start(now + start);
    harmonic.start(now + start);
    osc.stop(now + start + dur + 0.02);
    harmonic.stop(now + start + dur + 0.02);
  });
}

/**
 * Gentle, soft low tone when student answers incorrectly (~0.25s)
 */
export async function playWrongSound(): Promise<void> {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return;
    }
  }

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(170, now + 0.22);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(520, now);

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(0.16, now + 0.025);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

  osc.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.26);
}

/**
 * Subtle tactile pop for UI progression
 */
export async function playTapSound(): Promise<void> {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return;
    }
  }

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(660, now + 0.05);

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(0.05, now + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.07);
}
