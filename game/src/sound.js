// Tiny WebAudio beeps for Bintang Kelas — no assets, never throws.
let ctx = null;
export function beep(freq = 660, ms = 90, type = "sine") {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + ms / 1000);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + ms / 1000);
  } catch { /* sound is optional */ }
}
export const sounds = {
  play: () => beep(740, 80, "triangle"),
  hit: () => beep(180, 140, "square"),
  heal: () => beep(880, 160, "sine"),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 180), i * 140)),
  lose: () => [392, 330, 262].forEach((f, i) => setTimeout(() => beep(f, 220, "triangle"), i * 180)),
};
