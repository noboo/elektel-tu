const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// 音名（例: 'E2', 'D#3'）から周波数(Hz)を算出
function noteToFreq(noteStr) {
  const m = /^([A-G]#?)(\d)$/.exec(noteStr);
  if (!m) return 440;
  const noteIdx = NOTE_NAMES.indexOf(m[1]);
  const octave = parseInt(m[2], 10);
  const midi = (octave + 1) * 12 + noteIdx;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 変則チューニング一覧（1行追加するだけで増やせます）
const TUNINGS = {
  STD:       { label: 'STD (E A D G B E)',    notes: ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'] },
  DROP_D:    { label: 'DROP D',               notes: ['D2', 'A2', 'D3', 'G3', 'B3', 'E4'] },
  HALF_DOWN: { label: 'Eb (半音下げ)',         notes: ['D#2', 'G#2', 'C#3', 'F#3', 'A#3', 'D#4'] },
  OPEN_G:    { label: 'OPEN G (Keith)',       notes: ['D2', 'G2', 'D3', 'G3', 'B3', 'D4'] },
  DADGAD:    { label: 'DADGAD (Page)',        notes: ['D2', 'A2', 'D3', 'G3', 'A3', 'D4'] },
  OPEN_C:    { label: 'OPEN C (Page)',        notes: ['C2', 'G2', 'C3', 'G3', 'C4', 'E4'] },
  IRIS:      { label: 'IRIS (Goo Goo Dolls)', notes: ['B1', 'D2', 'D3', 'D3', 'D3', 'D3'] },
  NAME:      { label: 'NAME (Goo Goo Dolls)', notes: ['D2', 'A2', 'E3', 'A3', 'E4', 'E4'] }
};

// 響き補正オフセット（各弦のセント値: 6弦〜1弦）
const OFFSETS = [
  { key: 'OFF', label: 'OFFSET: OFF', cents: [0, 0, 0, 0, 0, 0] },
  { key: 'GTR', label: 'OFFSET: GTR', cents: [-2.3, -1.8, -1.0, -1.0, -1.0, -2.3] },
  { key: 'EVH', label: 'OFFSET: EVH', cents: [0, 0, 0, 0, -12.0, 0] },
  { key: 'JT',  label: 'OFFSET: JT',  cents: [-3.0, -6.0, -8.0, -4.0, -6.0, -3.0] }
];

const FUNC_MODES = ['TUNE', 'HARM 12F', 'OVERTONE', 'OCTAVE'];
const SCALES_MM = [648, 628, 635];

// DOM要素
const tunerShell = document.querySelector('.tuner-shell');
const canvas = document.getElementById('strobe-canvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('start-btn');
const selTuning = document.getElementById('sel-tuning');
const btnOffset = document.getElementById('btn-offset');
const btnHead = document.getElementById('btn-head');
const btnFunc = document.getElementById('btn-func');
const btnMode = document.getElementById('btn-mode');
const btnCheck = document.getElementById('btn-check');
const btnScale = document.getElementById('btn-scale');
const btnOctRef = document.getElementById('btn-oct-ref');
const stringsBar = document.getElementById('strings-bar');
const btnProToggle = document.getElementById('btn-pro-toggle');
const proDrawer = document.getElementById('pro-drawer');
const statusPill = document.getElementById('status-pill');

const noteEl = document.getElementById('note-display');
const centsEl = document.getElementById('cents-display');
const freqEl = document.getElementById('freq-display');
const subMetricEl = document.getElementById('sub-metric');
const pegGuideEl = document.getElementById('peg-guide');
const overBadgeEl = document.getElementById('over-badge');

// 設定ステート
let currentTuningKey = 'STD';
let offsetIdx = 0;
let funcIdx = 0; // 0:TUNE, 1:HARM 12F, 2:OVERTONE, 3:OCTAVE
let scaleIdx = 0;
let isFineMode = false;
let headType = '6-IN-LINE';
let lockedIdx = null;
let isCheckEnabled = false;
const tunedStrings = new Array(6).fill(false);

// オクターブ調整ステート
let octRefFreq = null;        // 記憶した12Fハーモニクス周波数
let latestDetectedFreq = -1;

// オーディオ・解析ステート
let audioCtx = null;
let analyser = null;
let timeBuf = null;
let freqBuf = null;

const freqHistory = [];
let lastValidTime = 0;
let lastTargetIdx = null;
let smoothedCents = 0;
let smoothedInnerCents = 0; // 倍音チェッカー・オクターブ時の内周リング用
let isInGoal = false;
let goalStartTime = 0;
let isSignalActive = false;

// ストロボ回転角度・慣性スピード
let outerAngle = 0;
let innerAngle = 0;
let outerVelocity = 0;
let innerVelocity = 0;
let lastFrameTime = performance.now();

function getFuncMode() {
  return FUNC_MODES[funcIdx];
}

// 現在のチューニング＆オフセットを反映した6弦データ
function getCurrentStrings() {
  const notes = TUNINGS[currentTuningKey].notes;
  const offCents = OFFSETS[offsetIdx].cents;
  return notes.map((noteStr, i) => {
    const baseFreq = noteToFreq(noteStr);
    const offset = offCents[i];
    const targetFreq = baseFreq * Math.pow(2, offset / 1200);
    const shortNote = noteStr.replace(/\d/, '');
    return {
      name: `${6 - i}${shortNote}`,
      freq: targetFreq,
      offset
    };
  });
}

// ドロップダウン初期化
Object.entries(TUNINGS).forEach(([key, val]) => {
  const opt = document.createElement('option');
  opt.value = key;
  opt.textContent = val.label;
  selTuning.appendChild(opt);
});

function renderStringsBar() {
  const strings = getCurrentStrings();
  const mode = getFuncMode();
  const isOctaveOrHarm = mode === 'HARM 12F' || mode === 'OCTAVE';

  stringsBar.innerHTML = '';
  strings.forEach((s, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'string-btn';
    btn.id = `sbtn-${idx}`;

    const displayHz = isOctaveOrHarm ? s.freq * 2 : s.freq;
    const offText = s.offset !== 0 ? `${s.offset > 0 ? '+' : ''}${s.offset}¢` : '';

    btn.innerHTML = `
      <span class="s-name" id="sname-${idx}">${s.name}</span>
      <span class="s-freq">${displayHz.toFixed(1)}Hz</span>
      <span class="s-off">${offText}</span>
    `;

    btn.addEventListener('click', () => {
      lockedIdx = lockedIdx === idx ? null : idx;
      resetTracking();
      updateStringButtons();
    });

    stringsBar.appendChild(btn);
  });
  updateStringButtons();
}

function updateStringButtons(activeIdx = null) {
  const strings = getCurrentStrings();
  stringsBar.classList.toggle('has-lock', lockedIdx !== null);
  strings.forEach((s, i) => {
    const btn = document.getElementById(`sbtn-${i}`);
    const nameEl = document.getElementById(`sname-${i}`);
    if (!btn) return;

    const isLocked = i === lockedIdx;
    const isTuned = tunedStrings[i];

    btn.classList.toggle('is-locked', isLocked);
    btn.classList.toggle('is-tuned', isTuned);
    btn.classList.toggle('is-active', i === activeIdx);

    const lockIcon = isLocked ? '🔒' : '';
    const checkIcon = isTuned ? '✓' : '';
    nameEl.textContent = `${lockIcon}${checkIcon}${s.name}`;
  });
}

function resetTracking() {
  freqHistory.length = 0;
  lastTargetIdx = null;
  isInGoal = false;
  goalStartTime = 0;
  smoothedInnerCents = 0;
}

function resetOctaveRef() {
  octRefFreq = null;
  btnOctRef.textContent = '12F HARM を基準にセット';
  btnOctRef.classList.remove('is-locked');
  subMetricEl.textContent = '';
}

// 閉じている時に「今STD以外の何かがON」なら小さく表示して迷子防止
function updateStatusPill() {
  const tags = [];
  if (currentTuningKey !== 'STD') tags.push(currentTuningKey);
  if (offsetIdx !== 0) tags.push(OFFSETS[offsetIdx].key);
  if (getFuncMode() !== 'TUNE') tags.push(getFuncMode());
  statusPill.textContent = tags.join(' / ');
}

// アコーディオン開閉
btnProToggle.addEventListener('click', () => {
  const isOpen = !proDrawer.classList.toggle('is-hidden');
  btnProToggle.textContent = isOpen ? '⚙ PRO ▴' : '⚙ PRO ▾';
  btnProToggle.classList.toggle('is-active', isOpen);
  btnProToggle.setAttribute('aria-expanded', String(isOpen));
  resizeCanvas(); // 開閉でCanvasの高さが変わるので再計算
});

// コントロールイベント
selTuning.addEventListener('change', () => {
  currentTuningKey = selTuning.value;
  tunedStrings.fill(false);
  resetTracking();
  resetOctaveRef();
  renderStringsBar();
  updateStatusPill();
});

btnOffset.addEventListener('click', () => {
  offsetIdx = (offsetIdx + 1) % OFFSETS.length;
  btnOffset.textContent = OFFSETS[offsetIdx].label;
  btnOffset.classList.toggle('is-active', offsetIdx !== 0);
  resetTracking();
  renderStringsBar();
  updateStatusPill();
});

btnHead.addEventListener('click', () => {
  headType = headType === '6-IN-LINE' ? '3+3' : '6-IN-LINE';
  btnHead.textContent = headType;
  btnHead.classList.toggle('is-active', headType === '3+3');
});

btnFunc.addEventListener('click', () => {
  funcIdx = (funcIdx + 1) % FUNC_MODES.length;
  const mode = getFuncMode();
  btnFunc.textContent = `FUNC: ${mode}`;
  btnFunc.classList.toggle('is-fine', mode === 'OCTAVE' || mode === 'OVERTONE');
  btnFunc.classList.toggle('is-active', mode === 'TUNE' || mode === 'HARM 12F');

  const isOct = mode === 'OCTAVE';
  btnScale.classList.toggle('is-hidden', !isOct);
  btnOctRef.classList.toggle('is-hidden', !isOct);

  resetTracking();
  resetOctaveRef();
  subMetricEl.textContent = '';
  renderStringsBar();
  updateStatusPill();
});

btnMode.addEventListener('click', () => {
  isFineMode = !isFineMode;
  btnMode.textContent = isFineMode ? 'FINE (0.1¢)' : 'ROUGH';
  btnMode.classList.toggle('is-fine', isFineMode);
  btnMode.classList.toggle('is-active', !isFineMode);
  resetTracking();
});

btnCheck.addEventListener('click', () => {
  isCheckEnabled = !isCheckEnabled;
  btnCheck.textContent = isCheckEnabled ? 'CHECK: ON' : 'CHECK: OFF';
  btnCheck.classList.toggle('is-active', isCheckEnabled);
  if (!isCheckEnabled) {
    tunedStrings.fill(false);
    updateStringButtons(lastTargetIdx);
  }
});

btnScale.addEventListener('click', () => {
  scaleIdx = (scaleIdx + 1) % SCALES_MM.length;
  btnScale.textContent = `${SCALES_MM[scaleIdx]}mm`;
});

btnOctRef.addEventListener('click', () => {
  if (octRefFreq !== null) {
    resetOctaveRef();
    return;
  }
  if (latestDetectedFreq > 100) {
    octRefFreq = latestDetectedFreq;
    btnOctRef.textContent = `基準LOCK: ${octRefFreq.toFixed(1)}Hz (タップで解除)`;
    btnOctRef.classList.add('is-locked');
  } else {
    pegGuideEl.textContent = '12Fハーモニクスを鳴らしながら押してください';
  }
});

function getPegDirectionSign(stringIdx) {
  if (headType === '3+3' && stringIdx >= 3) return -1;
  return 1;
}

// マイク起動（FFT 8192で倍音検出の精度を確保）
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
    analyser.fftSize = 8192;
    timeBuf = new Float32Array(4096); // 自己相関は軽快な4096サンプルで処理
    freqBuf = new Float32Array(analyser.frequencyBinCount);
    source.connect(analyser);

    startBtn.classList.add('is-hidden');
    pegGuideEl.textContent = '弦を弾いてください';
  } catch (err) {
    pegGuideEl.textContent = 'マイクへのアクセスを許可してください';
    console.error(err);
  }
}
startBtn.addEventListener('click', startTuner);

// パラボラ補間付き自己相関法（0.1セント精度）
function autoCorrelate(buffer, sampleRate) {
  let rms = 0;
  for (let i = 0; i < buffer.length; i++) rms += buffer[i] * buffer[i];
  rms = Math.sqrt(rms / buffer.length);
  if (rms < 0.008) return -1;

  let r1 = 0;
  let r2 = buffer.length - 1;
  const thres = 0.2;
  for (let i = 0; i < buffer.length / 2; i++) {
    if (Math.abs(buffer[i]) < thres) { r1 = i; break; }
  }
  for (let i = 1; i < buffer.length / 2; i++) {
    if (Math.abs(buffer[buffer.length - i]) < thres) { r2 = buffer.length - i; break; }
  }

  const sliced = buffer.slice(r1, r2);
  const size = sliced.length;
  if (size < 4) return -1;

  const c = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    let sum = 0;
    for (let j = 0; j < size - i; j++) sum += sliced[j] * sliced[j + i];
    c[i] = sum;
  }

  let d = 0;
  while (d < size - 1 && c[d] > c[d + 1]) d++;

  let maxval = -1;
  let maxpos = -1;
  for (let i = d; i < size; i++) {
    if (c[i] > maxval) { maxval = c[i]; maxpos = i; }
  }
  if (maxpos <= 0 || maxpos >= size - 1) return -1;

  const y1 = c[maxpos - 1], y2 = c[maxpos], y3 = c[maxpos + 1];
  const denom = 2 * (2 * y2 - y1 - y3);
  const shift = denom !== 0 ? (y3 - y1) / denom : 0;

  return sampleRate / (maxpos + shift);
}

// FFTから2倍音(2*f0)のピークを検出し、基音とのセント差（インハーモニシティ）を返す
function detectSecondHarmonicCents(f0) {
  analyser.getFloatFrequencyData(freqBuf);
  const binHz = audioCtx.sampleRate / analyser.fftSize;
  const expectedHz = f0 * 2;
  const centerBin = Math.round(expectedHz / binHz);
  const searchRadius = Math.max(2, Math.round((expectedHz * 0.05) / binHz));

  let peakBin = centerBin;
  let peakDb = -Infinity;
  const start = Math.max(1, centerBin - searchRadius);
  const end = Math.min(freqBuf.length - 2, centerBin + searchRadius);

  for (let i = start; i <= end; i++) {
    if (freqBuf[i] > peakDb) {
      peakDb = freqBuf[i];
      peakBin = i;
    }
  }
  if (peakDb < -85) return null;

  // パラボラ補間でピーク周波数を精密化
  const y1 = freqBuf[peakBin - 1], y2 = freqBuf[peakBin], y3 = freqBuf[peakBin + 1];
  const denom = 2 * (2 * y2 - y1 - y3);
  const shift = denom !== 0 ? (y3 - y1) / denom : 0;
  const measured2f = (peakBin + shift) * binHz;

  return 1200 * Math.log2(measured2f / expectedHz);
}

// 12Fオクターブ調整のサドル移動量(mm)計算
// +値 = 後ろ（ブリッジ側・弦長を長くする）、-値 = 前（ネック側・弦長を短くする）
function calcSaddleOffsetMm(scaleMm, centsDiff) {
  return scaleMm * (1 - Math.pow(2, -centsDiff / 1200));
}

function getMedian(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);

// 円形ストロボリング描画
function drawStrobe(dt) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const cx = w / 2;
  const cy = h / 2;
  const baseR = Math.min(w, h) * 0.42;

  ctx.clearRect(0, 0, w, h);

  const mode = getFuncMode();
  const stopZone = isFineMode ? 0.4 : 1.5;
  const maxSpeed = isFineMode ? 1.8 : 1.3;
  const dirSign = lastTargetIdx !== null ? getPegDirectionSign(lastTargetIdx) : 1;

  let targetOuterVel = 0;
  let targetInnerVel = 0;

  if (isSignalActive) {
    if (mode === 'OCTAVE' && octRefFreq !== null) {
      // オクターブ比較中：外周は基準ロックで静止、内周が12F実音のズレで回転
      targetOuterVel = 0;
      const absInner = Math.abs(smoothedInnerCents);
      if (absInner > stopZone) {
        const sign = smoothedInnerCents >= 0 ? 1 : -1;
        targetInnerVel = sign * Math.min(1, absInner / 50) * maxSpeed * 1.4;
      }
    } else {
      // 外周：基音（または12F HARM）のズレ
      const absOuter = Math.abs(smoothedCents);
      if (absOuter > stopZone) {
        const sign = smoothedCents >= 0 ? 1 : -1;
        targetOuterVel = sign * Math.min(1, absOuter / 50) * maxSpeed * dirSign;
      }

      if (mode === 'OVERTONE') {
        // 倍音チェッカー：内周は2倍音のズレで独立回転
        const absInner = Math.abs(smoothedInnerCents);
        if (absInner > 1.0) {
          const sign = smoothedInnerCents >= 0 ? 1 : -1;
          targetInnerVel = sign * Math.min(1, absInner / 30) * maxSpeed * 1.5;
        }
      } else {
        // 通常・HARMモード：内周は外周の1.4倍速
        targetInnerVel = targetOuterVel * 1.4;
      }
    }
  }

  // 慣性ブレーキ
  const smoothRate = isSignalActive ? 10 : 4;
  outerVelocity += (targetOuterVel - outerVelocity) * Math.min(1, dt * smoothRate);
  innerVelocity += (targetInnerVel - innerVelocity) * Math.min(1, dt * smoothRate);
  if (Math.abs(outerVelocity) < 0.005) outerVelocity = 0;
  if (Math.abs(innerVelocity) < 0.005) innerVelocity = 0;

  outerAngle += outerVelocity * dt;
  innerAngle += innerVelocity * dt;

  const isOuterGoal = (mode === 'OCTAVE' && octRefFreq !== null) ? true : isInGoal;
  const activeColor = isOuterGoal ? '#ff2a85' : '#38bdf8';
  const dimColor = isOuterGoal ? 'rgba(255, 42, 133, 0.3)' : 'rgba(56, 189, 248, 0.16)';

  // 1. 外周ガイドリング
  ctx.beginPath();
  ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
  ctx.strokeStyle = dimColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2. 外周：極太ストロボセグメント（16分割）
  const outerSegments = 16;
  const outerR = baseR * 0.90;
  const segArc = (Math.PI * 2) / outerSegments;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(outerAngle);
  for (let i = 0; i < outerSegments; i++) {
    const start = i * segArc;
    const end = start + segArc * 0.48;
    ctx.beginPath();
    ctx.arc(0, 0, outerR, start, end);
    ctx.strokeStyle = (isSignalActive || (mode === 'OCTAVE' && octRefFreq !== null))
      ? activeColor
      : 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = Math.max(14, baseR * 0.14);
    ctx.lineCap = 'butt';
    if (isSignalActive || (mode === 'OCTAVE' && octRefFreq !== null)) {
      ctx.shadowColor = activeColor;
      ctx.shadowBlur = isOuterGoal ? 26 : 14;
    }
    ctx.stroke();
  }
  ctx.restore();

  // 3. 内周：独立ストロボリング（24分割）
  const innerSegments = 24;
  const innerR = baseR * 0.72;
  const innerArc = (Math.PI * 2) / innerSegments;
  const isInnerPink = (mode === 'OCTAVE' || mode === 'OVERTONE')
    ? (isSignalActive && Math.abs(smoothedInnerCents) <= (isFineMode ? 1.5 : 3.0))
    : isInGoal;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(innerAngle);
  for (let i = 0; i < innerSegments; i++) {
    const start = i * innerArc;
    const end = start + innerArc * 0.38;
    ctx.beginPath();
    ctx.arc(0, 0, innerR, start, end);
    ctx.strokeStyle = isSignalActive
      ? (isInnerPink ? 'rgba(255, 42, 133, 0.92)' : 'rgba(56, 189, 248, 0.85)')
      : 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = Math.max(6, baseR * 0.055);
    if (isSignalActive && isInnerPink) {
      ctx.shadowColor = '#ff2a85';
      ctx.shadowBlur = 16;
    }
    ctx.stroke();
  }
  ctx.restore();

  // 4. 12時位置ターゲット照準
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -baseR * 1.03);
  ctx.lineTo(-9, -baseR * 1.13);
  ctx.lineTo(9, -baseR * 1.13);
  ctx.closePath();
  ctx.fillStyle = isInGoal ? '#ff2a85' : 'rgba(255, 42, 133, 0.55)';
  if (isInGoal) {
    ctx.shadowColor = '#ff2a85';
    ctx.shadowBlur = 20;
  }
  ctx.fill();
  ctx.restore();
}

// メインループ
function loop(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  if (analyser && timeBuf) {
    analyser.getFloatTimeDomainData(timeBuf);
    const rawFreq = autoCorrelate(timeBuf, audioCtx.sampleRate);
    const mode = getFuncMode();
    const isHighRange = mode === 'HARM 12F' || mode === 'OCTAVE';

    const minFreq = isHighRange ? 100 : 50;
    const maxFreq = isHighRange ? 900 : 480;

    if (rawFreq > minFreq && rawFreq < maxFreq) {
      lastValidTime = now;
      isSignalActive = true;

      const histSize = isFineMode ? 3 : 5;
      freqHistory.push(rawFreq);
      while (freqHistory.length > histSize) freqHistory.shift();

      const freq = getMedian(freqHistory);
      latestDetectedFreq = freq;

      const strings = getCurrentStrings();
      let targetIdx = lockedIdx;
      if (targetIdx === null) {
        let minDiff = Infinity;
        strings.forEach((s, idx) => {
          const targetHz = isHighRange ? s.freq * 2 : s.freq;
          const diff = Math.abs(freq - targetHz);
          if (diff < minDiff) { minDiff = diff; targetIdx = idx; }
        });
      }

      const target = strings[targetIdx];
      const targetHz = isHighRange ? target.freq * 2 : target.freq;
      const alpha = isFineMode ? 0.35 : 0.18;

      if (mode === 'OCTAVE' && octRefFreq !== null) {
        // オクターブ比較モード（12F実音 vs 記憶した12F HARM）
        const octCents = 1200 * Math.log2(freq / octRefFreq);
        smoothedInnerCents = smoothedInnerCents * (1 - alpha) + octCents * alpha;

        const absOct = Math.abs(smoothedInnerCents);
        const enterTh = isFineMode ? 1.0 : 2.5;
        isInGoal = absOct <= enterTh;

        const mm = calcSaddleOffsetMm(SCALES_MM[scaleIdx], smoothedInnerCents);
        noteEl.textContent = target.name;
        noteEl.classList.toggle('is-goal', isInGoal);
        centsEl.classList.toggle('is-goal', isInGoal);
        pegGuideEl.classList.toggle('is-goal', isInGoal);
        overBadgeEl.classList.remove('is-visible');

        const sign = smoothedInnerCents >= 0 ? '+' : '';
        centsEl.textContent = `${sign}${smoothedInnerCents.toFixed(1)} ¢`;
        freqEl.textContent = `12F実音 ${freq.toFixed(1)}Hz / 基準 ${octRefFreq.toFixed(1)}Hz`;

        if (isInGoal) {
          subMetricEl.textContent = '★ オクターブ完璧 (±0.0mm)';
          pegGuideEl.textContent = 'サドル調整完了';
        } else if (mm > 0) {
          subMetricEl.textContent = `サドルを後ろへ +${mm.toFixed(2)} mm`;
          pegGuideEl.textContent = '12F実音が高い → 弦を長くする';
        } else {
          subMetricEl.textContent = `サドルを前へ ${mm.toFixed(2)} mm`;
          pegGuideEl.textContent = '12F実音が低い → 弦を短くする';
        }
        updateStringButtons(targetIdx);
      } else {
        // 通常 / HARM 12F / OVERTONE / OCTAVE基準取得前
        const rawCents = 1200 * Math.log2(freq / targetHz);
        if (targetIdx !== lastTargetIdx) {
          smoothedCents = rawCents;
          isInGoal = false;
          goalStartTime = 0;
          lastTargetIdx = targetIdx;
        } else {
          smoothedCents = smoothedCents * (1 - alpha) + rawCents * alpha;
        }

        const absCents = Math.abs(smoothedCents);
        const enterThreshold = isFineMode ? 1.0 : 5.0;
        const exitThreshold = isFineMode ? 1.8 : 8.0;

        if (!isInGoal && absCents <= enterThreshold) {
          isInGoal = true;
          goalStartTime = now;
        } else if (isInGoal && absCents > exitThreshold) {
          isInGoal = false;
          goalStartTime = 0;
        }

        if (isCheckEnabled && isInGoal && !tunedStrings[targetIdx] && now - goalStartTime >= 500) {
          tunedStrings[targetIdx] = true;
        }

        // 倍音チェッカー時は2倍音のズレを計測
        if (mode === 'OVERTONE') {
          const h2Cents = detectSecondHarmonicCents(freq);
          if (h2Cents !== null) {
            smoothedInnerCents = smoothedInnerCents * 0.8 + h2Cents * 0.2;
            const hSign = smoothedInnerCents >= 0 ? '+' : '';
            const status = Math.abs(smoothedInnerCents) > 6 ? '⚠ 弦劣化の兆候' : '倍音良好';
            subMetricEl.textContent = `2倍音ズレ: ${hSign}${smoothedInnerCents.toFixed(1)}¢ (${status})`;
          }
        } else if (mode === 'OCTAVE') {
          subMetricEl.textContent = '12Fハーモニクスを弾いて下のボタンで固定';
        } else {
          subMetricEl.textContent = '';
        }

        updateStringButtons(targetIdx);
        noteEl.textContent = target.name;
        noteEl.classList.toggle('is-goal', isInGoal);
        centsEl.classList.toggle('is-goal', isInGoal);
        pegGuideEl.classList.toggle('is-goal', isInGoal);

        const isOver = !isInGoal && smoothedCents > enterThreshold;
        overBadgeEl.classList.toggle('is-visible', isOver);

        if (isInGoal) {
          centsEl.textContent = isFineMode ? `${smoothedCents >= 0 ? '+' : ''}${smoothedCents.toFixed(1)} ¢` : 'OK (±0¢)';
          freqEl.textContent = `${freq.toFixed(1)} Hz ${mode === 'HARM 12F' ? '[12F HARM]' : ''}`;
          pegGuideEl.textContent = tunedStrings[targetIdx] ? '★ LOCKED / 完了' : '★ ピッタリ！';
        } else {
          const sign = smoothedCents >= 0 ? '+' : '';
          centsEl.textContent = `${sign}${smoothedCents.toFixed(1)} ¢`;
          freqEl.textContent = `${freq.toFixed(1)} / ${targetHz.toFixed(1)} Hz`;

          const dirSign = getPegDirectionSign(targetIdx);
          if (smoothedCents < 0) {
            pegGuideEl.textContent = `${dirSign === 1 ? '↺' : '↻'} 低い（ペグを締める）`;
          } else {
            pegGuideEl.textContent = `${dirSign === 1 ? '↻' : '↺'} 高い（緩めて巻き上げ）`;
          }
        }
      }
    } else if (now - lastValidTime > 450) {
      isSignalActive = false;
      isInGoal = false;
      latestDetectedFreq = -1;
      overBadgeEl.classList.remove('is-visible');
      noteEl.classList.remove('is-goal');
      centsEl.classList.remove('is-goal');
      pegGuideEl.classList.remove('is-goal');
      updateStringButtons(null);
    }
  }

  tunerShell.classList.toggle('is-goal-bg', isSignalActive && isInGoal);
  drawStrobe(dt);
  requestAnimationFrame(loop);
}

// 初期化
renderStringsBar();
updateStatusPill();
resizeCanvas();
requestAnimationFrame(loop);
