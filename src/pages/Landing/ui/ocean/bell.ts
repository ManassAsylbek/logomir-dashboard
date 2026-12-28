/** A soft ship's bell, made on the spot: no sound file to load. */
export function ringBell() {
  const Audio = window.AudioContext;

  if (!Audio) return;
  const ctx = new Audio();
  const now = ctx.currentTime;

  // A few partials of a small bell, the higher ones fade sooner.
  [
    { f: 880, gain: 0.16, t: 1.8 },
    { f: 1320, gain: 0.08, t: 1.2 },
    { f: 2420, gain: 0.05, t: 0.7 },
  ].forEach(({ f, gain, t }) => {
    [0, 0.32].forEach((delay) => {
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();

      osc.frequency.value = f;
      vol.gain.setValueAtTime(0.0001, now + delay);
      vol.gain.exponentialRampToValueAtTime(gain, now + delay + 0.01);
      vol.gain.exponentialRampToValueAtTime(0.0001, now + delay + t);
      osc.connect(vol).connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + t);
    });
  });
  window.setTimeout(() => void ctx.close(), 2600);
}
