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

let lockedIdx = null; // null = 自動判定, 0〜5 = 手動ロック中

// 6本の縦メーターを生成
STRINGS.forEach((s, idx) => {
  const col = document.createElement('div');
  col.className = 'string-col';
  col.id = `col-${idx}`;
  col.title = 'タップで弦を固定 / 解除';

  const freqLabel = document.createElement('div');
  freqLabel.className = 'string-freq';
  freqLabel.textContent = `${s.freq.toFixed(1)}Hz`;
  col.appendChild(freqLabel);

  const label = document.createElement('div');
  label.className = 'string-label';
  label.id = `label-${idx}`;
  label.textContent = s.name;
  col.appendChild(label);

  for (let i = 0; i < LAMP_COUNT; i++) {
    const lamp = document.createElement('div');
    lamp.className = i === CENTER_IDX ? 'lamp is-center' : 'lamp';
    lamp.id = `lamp-${idx}-${i}`;
    col.appendChild(lamp);
  }

  // 列をタップして手動ロック / 解除
  col.addEventListener('click', () => toggleLock(idx));

  metersEl.appendChild(col);
});

function toggleLock(idx) {
  if (lockedIdx === idx) {
    lockedIdx = null; // 同じ弦をタップしたら解除
  } else {
    lockedIdx = idx;
  }

  freqHistory.length = 0;
  resetLamps();

  metersEl.classList.toggle('has-lock', lockedIdx !== null);

  STRINGS.forEach((s, i) => {
    const col = document.getElementById(`col-${i}`);
    const label = document.getElementById(`label-${i}`);
    const isLocked = i === lockedIdx;
    col.classList.toggle('locked', isLocked);
    label.textContent = isLocked ? `🔒${s.name}` : s.name;
  });

  if (lockedIdx !== null) {
    const target = STRINGS[lockedIdx];
    statusEl.textContent = `🔒 ${target.name} に固定中（弾いてください）`;
    readoutEl.textContent = `目標: ${target.name} / ${target.freq.toFixed(1)}Hz（再タップで自動に戻る）`;
  } else {
    statusEl.textContent = audioCtx ? '自動判定（弦を弾いてください）' : '待機中（弦を弾いてください）';
    readoutEl.textContent = '現在: -- / 目標: --';
  }
}

let audioCtx;
let analyser;
let buf;

// ブレ防止用の履歴とホールド管理
const freqHistory = [];
const HISTORY_SIZE = 5;
let lastValidTime = 0;
const HOLD_MS = 400; // 音が途切れても0.4秒は表示をキープ

async function startTuner() {
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    // ブラウザの通話用ノイズ除去・自動音量調整をすべてOFFにする
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false
      }
    });
    const source = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 4096;
    buf = new Float32Array(analyser.fftSize);
    source.connect(analyser);

    startBtn.classList.add('is-hidden');
    if (lockedIdx === null) {
      statusEl.textContent = '弦を弾いてください（列タップで固定）';
    }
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

// 配列の中央値（メディアン）を取得して一瞬の飛びを無視する
function getMedian(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted[mid];
}

// 自己相関法によるピッチ検出
function autoCorrelate(buffer, sampleRate) {
  let rms = 0;
  for (let i = 0; i < buffer.length; i++) {
    rms += buffer[i] * buffer[i];
  }
  rms = Math.sqrt(rms / buffer.length);
  if (rms < 0.01) return -1;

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
  const size = sliced.length;
  if (size < 2) return -1;

  const c = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    let sum = 0;
    for (let j = 0; j < size - i; j++) {
      sum += sliced[j] * sliced[j + i];
    }
    c[i] = sum;
  }

  let d = 0;
  while (d < size - 1 && c[d] > c[d + 1]) d++;

  let maxval = -1;
  let maxpos = -1;
  for (let i = d; i < size; i++) {
    if (c[i] > maxval) {
      maxval = c[i];
      maxpos = i;
    }
  }

  if (maxpos <= 0) return -1;
  return sampleRate / maxpos;
}

function resetLamps() {
  for (let s = 0; s < STRINGS.length; s++) {
    document.getElementById(`col-${s}`).classList.remove('active');
    for (let i = 0; i < LAMP_COUNT; i++) {
      const lamp = document.getElementById(`lamp-${s}-${i}`);
      lamp.className = i === CENTER_IDX ? 'lamp is-center' : 'lamp';
    }
  }
  statusEl.classList.remove('is-goal');
}

function updatePitch() {
  analyser.getFloatTimeDomainData(buf);
  const rawFreq = autoCorrelate(buf, audioCtx.sampleRate);
  const now = performance.now();

  if (rawFreq > 50 && rawFreq < 450) {
    lastValidTime = now;
    freqHistory.push(rawFreq);
    if (freqHistory.length > HISTORY_SIZE) {
      freqHistory.shift();
    }

    const freq = getMedian(freqHistory);
    resetLamps();

    // 手動ロック中ならその弦を使用、未ロックなら一番近い弦を自動判定
    let targetIdx = lockedIdx;
    if (targetIdx === null) {
      let minDiff = Infinity;
      STRINGS.forEach((s, idx) => {
        const diff = Math.abs(freq - s.freq);
        if (diff < minDiff) {
          minDiff = diff;
          targetIdx = idx;
        }
      });
    }

    const target = STRINGS[targetIdx];
    const cents = 1200 * Math.log2(freq / target.freq);
    const absCents = Math.abs(cents);
    const currentNote = freqToNote(freq);

    document.getElementById(`col-${targetIdx}`).classList.add('active');

    const sign = cents >= 0 ? '+' : '';
    const lockPrefix = lockedIdx !== null ? '🔒 ' : '';
    readoutEl.textContent = `現在: ${currentNote} / ${freq.toFixed(1)}Hz (${sign}${Math.round(cents)}¢)  ｜  目標: ${target.name} / ${target.freq.toFixed(1)}Hz`;

    if (absCents <= 3) {
      statusEl.textContent = `${lockPrefix}★ ${target.name} ピッタリ！`;
      statusEl.classList.add('is-goal');
      document.getElementById(`lamp-${targetIdx}-${CENTER_IDX}`).classList.add('on-goal');
    } else {
      const steps = Math.min(CENTER_IDX, Math.max(1, Math.round((absCents / 50) * CENTER_IDX)));

      if (cents < 0) {
        statusEl.textContent = `${lockPrefix}${target.name} : 低い（ペグを締める ↑）`;
        for (let i = CENTER_IDX - 1; i >= CENTER_IDX - steps; i--) {
          const lamp = document.getElementById(`lamp-${targetIdx}-${i}`);
          lamp.classList.add(CENTER_IDX - i >= 5 ? 'on-offset-far' : 'on-offset');
        }
      } else {
        statusEl.textContent = `${lockPrefix}${target.name} : 高い（ペグを緩める ↓）`;
        for (let i = CENTER_IDX + 1; i <= CENTER_IDX + steps; i++) {
          const lamp = document.getElementById(`lamp-${targetIdx}-${i}`);
          lamp.classList.add(i - CENTER_IDX >= 5 ? 'on-offset-far' : 'on-offset');
        }
      }
    }
  } else if (now - lastValidTime > HOLD_MS) {
    freqHistory.length = 0;
    resetLamps();
  }

  requestAnimationFrame(updatePitch);
}
