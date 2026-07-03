// 효과음(SFX) 생성: 외부 음원 없이 순수 node 로 16-bit PCM WAV 를 합성한다.
// gen-assets.js(아이콘) 와 같은 결정론적 생성 방침 — 리포에 재현 가능한 에셋을 남긴다.
//
// 출력: assets/sfx/{place,win,error,hint,clue}.wav
//   place — 셀 배치(짧은 톡)
//   win   — 정답/승리(상승 아르페지오)
//   error — 오답(낮은 하강 버즈)
//   hint  — 힌트(반짝 상승)
//   clue  — 단서 자동 공개(부드러운 차임)

const fs = require('fs');
const path = require('path');

const RATE = 44100;

// 사인 톤 + 부드러운 페이드(클릭 방지). 여러 톤을 순차 이어 붙인다.
function tone(freq, ms, { gain = 0.6, decay = 4 } = {}) {
  const n = Math.round((ms / 1000) * RATE);
  const out = new Float32Array(n);
  const fade = Math.min(Math.round(0.005 * RATE), Math.floor(n / 2)); // 5ms 페이드인/아웃
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    let env = Math.exp((-decay * i) / n); // 지수 감쇠
    if (i < fade) env *= i / fade;
    if (i > n - fade) env *= (n - i) / fade;
    out[i] = Math.sin(2 * Math.PI * freq * t) * gain * env;
  }
  return out;
}

function concat(parts) {
  const total = parts.reduce((s, p) => s + p.length, 0);
  const out = new Float32Array(total);
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

// 두 톤을 겹쳐(믹스) 화음처럼.
function mix(a, b) {
  const n = Math.max(a.length, b.length);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = (a[i] || 0) + (b[i] || 0);
  return out;
}

function toWav(samples) {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 2, 28); // byte rate
  buf.writeUInt16LE(2, 32); // block align
  buf.writeUInt16LE(16, 34); // bits per sample
  buf.write('data', 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    let s = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  return buf;
}

// 음정(Hz)
const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, D6 = 1174.7, G6 = 1568.0;

const SFX = {
  place: tone(660, 80, { gain: 0.45, decay: 6 }),
  win: concat([
    tone(C5, 110, { gain: 0.5, decay: 3 }),
    tone(E5, 110, { gain: 0.5, decay: 3 }),
    mix(tone(G5, 220, { gain: 0.5, decay: 2.5 }), tone(C6, 220, { gain: 0.3, decay: 2.5 })),
  ]),
  error: concat([
    tone(196, 150, { gain: 0.5, decay: 3 }),
    tone(146.83, 200, { gain: 0.5, decay: 4 }),
  ]),
  hint: concat([
    tone(C6, 90, { gain: 0.4, decay: 5 }),
    tone(G6, 130, { gain: 0.4, decay: 4 }),
  ]),
  clue: concat([
    tone(880, 120, { gain: 0.4, decay: 4 }),
    tone(D6, 220, { gain: 0.4, decay: 3 }),
  ]),
};

const outDir = path.join(__dirname, '..', 'assets', 'sfx');
fs.mkdirSync(outDir, { recursive: true });
for (const [name, samples] of Object.entries(SFX)) {
  const file = path.join(outDir, `${name}.wav`);
  fs.writeFileSync(file, toWav(samples));
  console.log(`  ${name}.wav  (${(samples.length / RATE).toFixed(2)}s)`);
}
console.log('SFX 생성 완료 →', outDir);
