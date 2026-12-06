// 20s, 120 BPM soundtrack on the video's beat grid (beat = 0.5s, bar = 2s).
// Chords per bar: Am F C G | Am F C G | F C. Effects are tuned to the key.
import fs from 'fs';
const SR = 44100, DUR = 20, N = SR * DUR, BEAT = 0.5;
const L = new Float32Array(N), R = new Float32Array(N);
const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

function add(t0, len, fn, gain = 1, pan = 0) {
  const s0 = Math.floor(t0 * SR), n = Math.floor(len * SR);
  const gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < n && s0 + i < N; i++) { const v = fn(i / SR); L[s0 + i] += v * gl; R[s0 + i] += v * gr; }
}
const tri = (ph) => 2 * Math.abs(2 * (ph - Math.floor(ph + 0.5))) - 1;

const CH = { Am: [57, 60, 64], F: [53, 57, 60], C: [55, 60, 64], G: [55, 59, 62] };
const ROOT = { Am: 45, F: 41, C: 48, G: 43 };
const bars = ['Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'G', 'F', 'C'];
// Section dynamics: sparse hook (0-3s), full groove 3-16s, softer trust bar, resolve at 18s.
const drumsOn = (t) => t >= 3.0 && t < 18.0;

bars.forEach((ch, b) => {
  const t0 = b * 2;
  // Pad: soft detuned triangles with slow attack
  CH[ch].forEach((m, k) => {
    for (const det of [-0.08, 0.08]) {
      const f = midi(m + det * 0.1) * (1 + det * 0.004);
      add(t0, 2.05, (t) => tri(f * t) * Math.min(1, t / 0.25) * Math.min(1, (2.05 - t) / 0.1), 0.035, det * 6 * (k - 1) / 1);
    }
  });
  // Bass: on beats 1 and the "and" of 2, 3 (from 3s on)
  for (const off of [0, 0.75, 1.0, 1.5]) {
    const t = t0 + off; if (t < 3.0 || t >= 19.5) continue;
    const f = midi(ROOT[ch]);
    add(t, 0.45, (x) => (Math.sin(2 * Math.PI * f * x) + 0.3 * Math.sin(4 * Math.PI * f * x)) * Math.exp(-x * 5) * Math.min(1, x / 0.005), 0.22);
  }
  // Pluck arpeggio in 8ths (whole track, quieter in the hook)
  const arp = [...CH[ch], CH[ch][1] + 12];
  for (let i = 0; i < 4 * 2 * 2; i++) {
    const t = t0 + i * BEAT / 2; if (t >= 19.0) continue;
    const m = arp[[0, 1, 2, 3, 2, 1, 2, 3][i % 8]] + 12, f = midi(m);
    const g = t < 3 ? 0.05 : t >= 16 && t < 18 ? 0.04 : 0.06;
    add(t, 0.35, (x) => tri(f * x) * Math.exp(-x * 11) * Math.min(1, x / 0.003), g, (i % 2 ? 0.35 : -0.35));
  }
});

// Drums
for (let b = 0; b < DUR / BEAT; b++) {
  const t = b * BEAT; if (!drumsOn(t)) continue;
  add(t, 0.3, (x) => Math.sin(2 * Math.PI * (50 + 90 * Math.exp(-x * 30)) * x) * Math.exp(-x * 9), 0.45);
  if (b % 2 === 1) { // clap/snare on 2 and 4, filtered noise
    let lp = 0; add(t, 0.2, (x) => { lp += 0.35 * (rnd() - lp); return lp * Math.exp(-x * 22); }, 0.16, 0.1);
  }
  for (const h of [0.25]) { // offbeat hats
    let prev = 0; add(t + h, 0.05, (x) => { const n = rnd(); const v = n - prev; prev = n; return v * Math.exp(-x * 70); }, 0.035, 0.4);
  }
}

// Riser into the reveal (2.0 -> 3.0) and soft whooshes on the big cuts
function whoosh(t0, len, gain, rising) {
  let lp = 0;
  add(t0, len, (x) => { const p = x / len; const a = rising ? p * p : Math.sin(Math.PI * p);
    const c = rising ? 0.02 + 0.3 * p : 0.08; lp += c * (rnd() - lp); return lp * a; }, gain);
}
whoosh(2.0, 1.0, 0.5, true);
for (const t of [6.25, 12.75, 15.75, 17.75]) whoosh(t, 0.5, 0.35, false);

// Typing ticks on 16ths (7.0-7.75), button press at 8.0
for (let i = 0; i < 6; i++) add(7.0 + i * 0.125, 0.03, (x) => Math.sin(2 * Math.PI * midi(88) * x) * Math.exp(-x * 160), 0.05, 0.2);
add(8.0, 0.25, (x) => tri(midi(76) * x) * Math.exp(-x * 18), 0.08);
// Savings "ding" when counters land (10.75 and 14.0), in A minor / C
for (const [t, notes] of [[10.75, [81, 88]], [14.0, [84, 91]]]) notes.forEach((m, k) =>
  add(t + k * 0.06, 1.0, (x) => (Math.sin(2 * Math.PI * midi(m) * x) + 0.2 * Math.sin(6 * Math.PI * midi(m) * x)) * Math.exp(-x * 4), 0.07));
// Breakdown pops on the beat 14.0-14.75
for (let i = 0; i < 4; i++) add(14.0 + i * 0.25, 0.1, (x) => tri(midi([72, 76, 79, 84][i]) * x) * Math.exp(-x * 40), 0.04);
// Final chord at 18s rings out
CH.C.concat([72]).forEach((m) => add(18.0, 2.0, (x) => tri(midi(m) * x) * Math.exp(-x * 1.2), 0.05));

// Master: gentle limiter, fade the last 0.4s, normalize
let peak = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR, fade = Math.min(1, (DUR - t) / 0.4);
  L[i] = Math.tanh(L[i] * 1.2) * fade; R[i] = Math.tanh(R[i] * 1.2) * fade;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = 0.89 / peak;
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(L[i] * norm * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(R[i] * norm * 32767), 46 + i * 4);
}
fs.writeFileSync(new URL('./music.wav', import.meta.url), buf);
console.log('music.wav written, peak before norm', peak.toFixed(3));
