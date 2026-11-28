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

// チューニング感度の調整パラメータ
const GOAL_ENTER_CENTS = 5;   // ① 合格に入る範囲（±5¢）
const GOAL_EXIT_CENTS = 8;    // ① 合格から抜ける範囲（±8¢：吸い付き）
const DAMPING_ALPHA = 0.2;    // ② メーターの重み（小さいほどしっとり動く）
const GOAL_HOLD_MS = 500;     // ④ 完了チェックが付くまでのキープ時間（0.5秒）
const SILENCE_HOLD_MS = 400;  // 無音ホールド時間（0.4秒）

const metersEl = document.getElementById('meters');
const statusEl = document.getElementById('tuner-status');
const readoutEl = document.getElementById('tuner-readout');
const startBtn = document.getElementById('tuner-start-btn');

let lockedIdx = null; // null = 自動判定, 0〜5 = 手動ロック中
const tunedStrings = new Array(STRINGS.length).fill(false); // ④ 各弦の完了フラグ

// ラベル表示を更新（ロック・完了チェックをまとめて管理）
function updateStringLabel(idx) {
  const col = document.getElementById(`col-${idx}`);
  const label = document.getElementById(`label-${idx}`);
  const isLocked = idx === lockedIdx;
  const isTuned = tunedStrings[idx];

  col.classList.toggle('locked', isLocked);
  col.classList.toggle('is-tuned', isTuned);

  const lockIcon = isLocked ? '🔒' : '';
  const checkIcon = isTuned ? '✓' : '';
  label.textContent = `${lockIcon}${checkIcon}${STRINGS[idx].name}`;
}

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

  col.addEventListener('click', () => toggleLock(idx));
  metersEl.appendChild(col);
});

function toggleLock(idx) {
  lockedIdx = lockedIdx === idx ? null : idx;

  resetSmoothingState();
  resetLamps();

  metersEl.classList.toggle('has-lock', lockedIdx !== null);
  STRINGS.forEach((_, i) => updateStringLabel(i));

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

// 平滑化・吸い付き・キープ判定用の状態変数
const freqHistory = [];
const HISTORY_SIZE = 5;
let lastValidTime = 0;
let lastTargetIdx = null;
let smoothedCents = null;
let isInGoal = false;
let goalStartTime = 0;

function resetSmoothingState() {
  freqHistory.length = 0;
  lastTargetIdx = null;
  smoothedCents = null;
  isInGoal = false;
  goalStartTime = 0;
}

async function startTuner() {
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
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

function freqToNote(freq) {
  const midi = Math.round(12 * Math.log2(freq / 440) + 69);
  const noteIdx = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${NOTE_NAMES[noteIdx]}${octave}`;
}

function getMedian(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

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

    // 対象の弦を決定（ロック中 or 自動判定）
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
    const rawCents = 1200 * Math.log2(freq / target.freq);

    // 弦が切り替わったら平滑化・吸い付き状態をリセット
    if (targetIdx !== lastTargetIdx) {
      smoothedCents = rawCents;
      isInGoal = false;
      goalStartTime = 0;
      lastTargetIdx = targetIdx;
    } else {
      // ② 重み（ダンピング）をかけて滑らかに追従
      smoothedCents = smoothedCents * (1 - DAMPING_ALPHA) + rawCents * DAMPING_ALPHA;
    }

    const absCents = Math.abs(smoothedCents);

    // ① 吸い付き（ヒステリシス）判定
    if (!isInGoal && absCents <= GOAL_ENTER_CENTS) {
      isInGoal = true;
      goalStartTime = now;
    } else if (isInGoal && absCents > GOAL_EXIT_CENTS) {
      isInGoal = false;
      goalStartTime = 0;
    }

    // ④ 0.5秒キープで完了チェック（✓）を付与
    if (isInGoal && !tunedStrings[targetIdx] && now - goalStartTime >= GOAL_HOLD_MS) {
      tunedStrings[targetIdx] = true;
      updateStringLabel(targetIdx);
    }

    document.getElementById(`col-${targetIdx}`).classList.add('active');

    const lockPrefix = lockedIdx !== null ? '🔒 ' : '';

    if (isInGoal) {
      // ③ 合格中は細かい数字の揺れを隠してスッキリ表示
      const doneText = tunedStrings[targetIdx] ? '完了！' : 'ピッタリ！';
      statusEl.textContent = `${lockPrefix}★ ${target.name} ${doneText}`;
      statusEl.classList.add('is-goal');
      readoutEl.textContent = `現在: ${target.name} / OK (±0¢)  ｜  目標: ${target.name} / ${target.freq.toFixed(1)}Hz`;
      document.getElementById(`lamp-${targetIdx}-${CENTER_IDX}`).classList.add('on-goal');
    } else {
      const currentNote = freqToNote(freq);
      const sign = smoothedCents >= 0 ? '+' : '';
      readoutEl.textContent = `現在: ${currentNote} / ${freq.toFixed(1)}Hz (${sign}${Math.round(smoothedCents)}¢)  ｜  目標: ${target.name} / ${target.freq.toFixed(1)}Hz`;

      const steps = Math.min(CENTER_IDX, Math.max(1, Math.round((absCents / 50) * CENTER_IDX)));

      if (smoothedCents < 0) {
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
  } else if (now - lastValidTime > SILENCE_HOLD_MS) {
    resetSmoothingState();
    resetLamps();
  }

  requestAnimationFrame(updatePitch);
}
