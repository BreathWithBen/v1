export function playInhale() {
  const ctx =
    new (window.AudioContext ||
      window.webkitAudioContext)();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.value = 500;

  gain.gain.setValueAtTime(
    0.001,
    ctx.currentTime
  );

  gain.gain.exponentialRampToValueAtTime(
    0.05,
    ctx.currentTime + 0.3
  );

  gain.gain.exponentialRampToValueAtTime(
    0.001,
    ctx.currentTime + 1
  );

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + 1);
}

export function playExhale() {
  const ctx =
    new (window.AudioContext ||
      window.webkitAudioContext)();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.value = 220;

  gain.gain.setValueAtTime(
    0.001,
    ctx.currentTime
  );

  gain.gain.exponentialRampToValueAtTime(
    0.04,
    ctx.currentTime + 0.2
  );

  gain.gain.exponentialRampToValueAtTime(
    0.001,
    ctx.currentTime + 1
  );

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + 1);
}