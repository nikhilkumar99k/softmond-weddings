/** Two small sounds made in the browser. They only play after the guest's own tap; browsers keep them silent otherwise. */
function play(build: (a: AudioContext, out: GainNode) => number) {
  try {
    const a = new AudioContext();
    if (a.state !== "running" && !navigator.userActivation?.hasBeenActive) return void a.close();
    const out = a.createGain();
    out.gain.value = 0.32;
    out.connect(a.destination);
    setTimeout(() => void a.close(), build(a, out) * 1000 + 200);
  } catch {
    /* no audio on this device */
  }
}

/** a brass temple bell: a few uneven partials that ring out */
export const ringBell = () =>
  play((a, out) => {
    [[392, 1, 4], [787, 0.6, 3], [1180, 0.45, 2.2], [1653, 0.3, 1.5], [2390, 0.2, 0.9]].forEach(([f, v, d]) => {
      const o = a.createOscillator();
      const g = a.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0, a.currentTime);
      g.gain.linearRampToValueAtTime(v * 0.45, a.currentTime + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, a.currentTime + d);
      o.connect(g).connect(out);
      o.start();
      o.stop(a.currentTime + d);
    });
    return 4;
  });

/** a friendly double beep */
export const beepHorn = () =>
  play((a, out) => {
    [0, 0.24].forEach((at) =>
      [349, 440].forEach((f) => {
        const o = a.createOscillator();
        const g = a.createGain();
        const lp = a.createBiquadFilter();
        lp.frequency.value = 1500;
        o.type = "sawtooth";
        o.frequency.value = f;
        g.gain.setValueAtTime(0, a.currentTime + at);
        g.gain.linearRampToValueAtTime(0.2, a.currentTime + at + 0.02);
        g.gain.setValueAtTime(0.2, a.currentTime + at + 0.13);
        g.gain.linearRampToValueAtTime(0, a.currentTime + at + 0.18);
        o.connect(lp).connect(g).connect(out);
        o.start(a.currentTime + at);
        o.stop(a.currentTime + at + 0.2);
      }),
    );
    return 0.6;
  });
