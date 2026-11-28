const STRINGS = [
  { name: '6E', freq: 82.41 },
  { name: '5A', freq: 110.00 },
  { name: '4D', freq: 146.83 },
  { name: '3G', freq: 196.00 },
  { name: '2B', freq: 246.94 },
  { name: '1E', freq: 329.63 }
];

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const LAMP_COUNT = 15;
const CENTER_IDX = Math.floor(LAMP_COUNT / 2); // 7（ど真ん中）

const metersEl = document.getElementById('meters');
const statusEl = document.getElementById('tuner-status');
const readoutEl = document.getElementById('tuner-readout');
const startBtn = document.getElementById('tuner-start-btn');

// 6本の縦メーターを生成（column-reverseのため、先に入れた要素が下に配置される）
STRINGS.forEach((s, idx) => {
  const col = document.createElement('div');
  col.className = 'string-col';
  col.id = `col-${idx}`;

  const freqLabel = document.createElement('div');
  freqLabel.className = 'string-freq';
  freqLabel.textContent = `${s.freq.toFixed(1)}Hz`;
  col.appendChild(freqLabel);

  const label = document.createElement('div');
  label.className = 'string-label';
  label.textContent = s.name;
  col.appendChild(label);

  for (let i = 0; i < LAMP_COUNT; i++) {
    const lamp = document.createElement('div');
    lamp.className = i === CENTER_IDX ? 'lamp is-center' : 'lamp';
    lamp.id = `lamp-${idx}-${i}`;
    col.appendChild(lamp);
  }

  metersEl.appendChild(col);
});

let audioCtx;
let analyser;
let buf;

async function startTuner() {
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const source = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;
    buf = new Float32Array(analyser.fftSize);
    source.connect(analyser);

    startBtn.classList.add('is-hidden');
    statusEl.textContent = '弦を弾いてください';
    updatePitch();
  } catch (err) {
    statusEl.textContent = 'マイクへのアクセスを許可してください';
    console.error(err);
  }
}

startBtn.addEventListener('click', startTuner);

// 周波数から最も近い音名（例: "A2"）を返す
function freqToNote(freq) {
  const midi = Math.round(12 * Math.log2(freq / 440) + 69);
  const noteIdx = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${NOTE_NAMES[noteIdx]}${octave}`;
}

// 自己相関法によるピッチ検出
function autoCorrelate(buffer, sampleRate) {
  let rms = 0;
  for (let i = 0; i < buffer.length; i++) {
    rms += buffer[i] * buffer[i];
  }
  rms = Math.sqrt(rms / buffer.length);
  if (rms < 0.015) return -1;

  let r1 = 0;
  let r2 = buffer.length - 1;
  const thres = 0.2;

  for (let i = 0; i < buffer.length / 2; i++) {
    if (Math.abs(buffer[i]) < thres) {
      r1 = i;
      break;
    }
  }
  for (let i = 1; i < buffer.length / 2; i++) {
    if (Math.abs(buffer[buffer.length - i]) < thres) {
      r2 = buffer.length - i;
      break;
    }
  }

  const sliced = buffer.slice(r1, r2);
  const c = new Array(sliced.length).fill(0);
  for (let i = 0; i < sliced.length; i++) {
    for (let j = 0; j < sliced.length - i; j++) {
      c[i] += sliced[j] * sliced[j + i];
    }
  }

  let d = 0;
  while (c[d] > c[d + 1]) d++;

  let maxval = -1;
  let maxpos = -1;
  for (let i = d; i < sliced.length; i++) {
    if (c[i] > maxval) {
      maxval = c[i];
      maxpos = i;
    }
  }

  return sampleRate / maxpos;
}

function updatePitch() {
  analyser.getFloatTimeDomainData(buf);
  const freq = autoCorrelate(buf, audioCtx.sampleRate);

  // 全ランプをリセット（中央ガイドは残す）
  for (let s = 0; s < STRINGS.length; s++) {
    document.getElementById(`col-${s}`).classList.remove('active');
    for (let i = 0; i < LAMP_COUNT; i++) {
      const lamp = document.getElementById(`lamp-${s}-${i}`);
      lamp.className = i === CENTER_IDX ? 'lamp is-center' : 'lamp';
    }
  }
  statusEl.classList.remove('is-goal');

  if (freq > 60 && freq < 400) {
    let closestIdx = 0;
    let minDiff = Infinity;

    STRINGS.forEach((s, idx) => {
      const diff = Math.abs(freq - s.freq);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = idx;
      }
    });

    const target = STRINGS[closestIdx];
    const cents = 1200 * Math.log2(freq / target.freq);
    const absCents = Math.abs(cents);
    const currentNote = freqToNote(freq);

    document.getElementById(`col-${closestIdx}`).classList.add('active');

    // 現在の音程・周波数と目標を表示
    const sign = cents >= 0 ? '+' : '';
    readoutEl.textContent = `現在: ${currentNote} / ${freq.toFixed(1)}Hz (${sign}${Math.round(cents)}¢)  ｜  目標: ${target.name} / ${target.freq.toFixed(1)}Hz`;

    if (absCents <= 3) {
      statusEl.textContent = `★ ${target.name} ピッタリ！`;
      statusEl.classList.add('is-goal');
      document.getElementById(`lamp-${closestIdx}-${CENTER_IDX}`).classList.add('on-goal');
    } else {
      const steps = Math.min(CENTER_IDX, Math.max(1, Math.round((absCents / 50) * CENTER_IDX)));

      if (cents < 0) {
        statusEl.textContent = `${target.name} : 低い（ペグを締める ↑）`;
        for (let i = CENTER_IDX - 1; i >= CENTER_IDX - steps; i--) {
          const lamp = document.getElementById(`lamp-${closestIdx}-${i}`);
          lamp.classList.add(CENTER_IDX - i >= 5 ? 'on-offset-far' : 'on-offset');
        }
      } else {
        statusEl.textContent = `${target.name} : 高い（ペグを緩める ↓）`;
        for (let i = CENTER_IDX + 1; i <= CENTER_IDX + steps; i++) {
          const lamp = document.getElementById(`lamp-${closestIdx}-${i}`);
          lamp.classList.add(i - CENTER_IDX >= 5 ? 'on-offset-far' : 'on-offset');
        }
      }
    }
  }

  requestAnimationFrame(updatePitch);
}
