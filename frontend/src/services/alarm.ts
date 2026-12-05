// Emergency SOS siren generated with the Web Audio API (no audio file needed).
let ctx: AudioContext | null = null;

const getCtx = (): AudioContext | null => {
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (AC) ctx = new AC();
  }
  return ctx;
};

const unlock = () => {
  const c = getCtx();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
};

if (typeof window !== 'undefined') {
  ['click', 'keydown', 'touchstart'].forEach((ev) =>
    window.addEventListener(ev, unlock, { passive: true })
  );
}

/** Plays a two-tone siren for a few seconds, then stops by itself. */
export const playSosAlarm = (seconds = 6): void => {
  try {
    const c = getCtx();
    if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => {});

    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'square';
    osc.connect(gain);
    gain.connect(c.destination);

    const now = c.currentTime;
    const step = 0.45;
    for (let t = 0; t < seconds; t += step) {
      osc.frequency.setValueAtTime(Math.floor(t / step) % 2 === 0 ? 880 : 660, now + t);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.25, now + 0.05);
    gain.gain.setValueAtTime(0.25, now + seconds - 0.15);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);

    osc.start(now);
    osc.stop(now + seconds);
  } catch {
    // Sound is a best-effort extra
  }
};