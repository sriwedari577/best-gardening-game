// Tiny sounds, generated with the Web Audio oscillator — no audio files, no
// network. Each action gets its own short pattern: a soft plop for planting, a
// splash arpeggio for watering, a bright chime for harvesting, a low bell for
// the end of the day. Silent when audio is unavailable or not yet unlocked.

let context = null;
let muted = false;

function audioContext() {
  if (context) return context;
  try {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  } catch {
    return null;
  }
  return context;
}

export function unlockSounds() {
  const ctx = audioContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function toggleMuted() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function playTone(freq, start, duration, type, volume) {
  if (muted) return;
  const ctx = audioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + duration + 0.02);
  } catch {
    // Sound is decoration: never let it break the game.
  }
}

export function soundPlant() {
  playTone(220, 0, 0.12, 'sine', 0.18);
  playTone(330, 0.06, 0.12, 'sine', 0.14);
}

export function soundWater() {
  playTone(520, 0, 0.09, 'triangle', 0.12);
  playTone(660, 0.07, 0.09, 'triangle', 0.12);
  playTone(880, 0.14, 0.12, 'triangle', 0.1);
}

export function soundHarvest() {
  playTone(660, 0, 0.1, 'sine', 0.16);
  playTone(880, 0.08, 0.1, 'sine', 0.16);
  playTone(1320, 0.16, 0.16, 'sine', 0.14);
}

export function soundCoin() {
  playTone(990, 0, 0.08, 'square', 0.06);
  playTone(1320, 0.07, 0.14, 'square', 0.06);
}

export function soundDayEnd() {
  playTone(392, 0, 0.25, 'sine', 0.15);
  playTone(294, 0.18, 0.3, 'sine', 0.13);
}

export function soundError() {
  playTone(160, 0, 0.15, 'sawtooth', 0.07);
}
