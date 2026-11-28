const STRINGS = [
  { name: '6E', freq: 82.41 },
  { name: '5A', freq: 110.00 },
  { name: '4D', freq: 146.83 },
  { name: '3G', freq: 196.00 },
  { name: '2B', freq: 246.94 },
  { name: '1E', freq: 329.63 }
];

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// DOM要素
const tunerShell = document.querySelector('.tuner-shell');
const canvas = document.getElementById('strobe-canvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('start-btn');
const btnMode = document.getElementById('btn-mode');
const btnHarm = document.getElementById('btn-harm');
const btnHead = document.getElementById('btn-head');
const btnCheck = document.getElementById('btn-check');
const stringsBar = document.getElementById('strings-bar');

const noteEl = document.getElementById('note-display');
const centsEl = document.getElementById('cents-display');
const freqEl = document.getElementById('freq-display');
const pegGuideEl = document.getElementById('peg-guide');
const overBadgeEl = document.getElementById('over-badge');

// 設定ステート
let isFineMode = false;       // false = ROUGH, true = FINE (0.1¢)
let isHarmonicMode = false;   // true = 12Fハーモニクス（目標周波数2倍）
let headType = '6-IN-LINE';   // '6-IN-LINE' | '3+3'
let lockedIdx = null;         // null = 自動, 0〜5 = 手動ロック
let isCheckEnabled = false;   // デフォルトOFF（ネック反り対策）
const tunedStrings = new Array(STRINGS.length).fill(false);

// オーディオ・解析ステート
let audioCtx = null;
let analyser = null;
let buf = null;

const freqHistory = [];
let lastValidTime = 0;
let lastTargetIdx = null;
let smoothedCents = 0;
let isInGoal = false;
let goalStartTime = 0;
let isSignalActive = false;

// ストロボ回転角度・慣性スピード
let outerAngle = 0;
let innerAngle = 0;
let currentVelocity = 0;
let lastFrameTime = performance.now();

// 6弦ボタン生成
function renderStringsBar() {
  stringsBar.innerHTML = '';
  STRINGS.forEach((s, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'string-btn';
    btn.id = `sbtn-${idx}`;

    const targetHz = isHarmonicMode ? s.freq * 2 : s.freq;
    btn.innerHTML = `
      <span class="s-name" id="sname-${idx}">${s.name}</span>
      <span class="s-freq">${targetHz.toFixed(1)}Hz</span>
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
  stringsBar.classList.toggle('has-lock', lockedIdx !== null);
  STRINGS.forEach((s, i) => {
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

// コントロールボタンのイベント
btnMode.addEventListener('click', () => {
  isFineMode = !isFineMode;
  btnMode.textContent = isFineMode ? 'MODE: FINE (0.1¢)' : 'MODE: ROUGH';
  btnMode.classList.toggle('is-fine', isFineMode);
  btnMode.classList.toggle('is-active', !isFineMode);
  resetTracking();
});

btnHarm.addEventListener('click', () => {
  isHarmonicMode = !isHarmonicMode;
  btnHarm.textContent = isHarmonicMode ? 'HARM 12F: ON' : 'HARM 12F: OFF';
  btnHarm.classList.toggle('is-active', isHarmonicMode);
  resetTracking();
  renderStringsBar();
});

btnHead.addEventListener('click', () => {
  headType = headType === '6-IN-LINE' ? '3+3' : '6-IN-LINE';
  btnHead.textContent = `HEAD: ${headType}`;
  btnHead.classList.toggle('is-active', headType === '3+3');
});

btnCheck.addEventListener('click', () => {
  isCheckEnabled = !isCheckEnabled;
  btnCheck.textContent = isCheckEnabled ? 'CHECK: ON' : 'CHECK: OFF';
  btnCheck.classList.toggle('is-active', isCheckEnabled);
  if (!isCheckEnabled) {
    tunedStrings.fill(false); // OFFにしたらチェックをリセット
    updateStringButtons(lastTargetIdx);
  }
});

function resetTracking() {
  freqHistory.length = 0;
  lastTargetIdx = null;
  isInGoal = false;
  goalStartTime = 0;
}

// ヘッド形状と弦番号から「締める方向」の符号を返す（3+3の1〜3弦は反転）
function getPegDirectionSign(stringIdx) {
  if (headType === '3+3' && stringIdx >= 3) {
    return -1;
  }
  return 1;
}

// マイク起動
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
    pegGuideEl.textContent = '弦を弾いてください';
  } catch (err) {
    pegGuideEl.textContent = 'マイクへのアクセスを許可してください';
    console.error(err);
  }
}

startBtn.addEventListener('click', startTuner);

// パラボラ補間付き自己相関法（0.1セント単位の高精度検出）
function autoCorrelate(buffer, sampleRate) {
  let rms = 0;
  for (let i = 0; i < buffer.length; i++) {
    rms += buffer[i] * buffer[i];
  }
  rms = Math.sqrt(rms / buffer.length);
  if (rms < 0.008) return -1;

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
  if (size < 4) return -1;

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

  if (maxpos <= 0 || maxpos >= size - 1) return -1;

  const y1 = c[maxpos - 1];
  const y2 = c[maxpos];
  const y3 = c[maxpos + 1];
  const denom = 2 * (2 * y2 - y1 - y3);
  const shift = denom !== 0 ? (y3 - y1) / denom : 0;

  return sampleRate / (maxpos + shift);
}

function getMedian(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

// Canvasリサイズ（Retina対応）
function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);

// 円形ストロボリングの描画
function drawStrobe(dt) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const cx = w / 2;
  const cy = h / 2;
  const baseR = Math.min(w, h) * 0.42;

  ctx.clearRect(0, 0, w, h);

  // 回転速度の計算（2.2乗カーブ＋最高速ダウン＋慣性ブレーキ）
  let targetVelocity = 0;

  if (isSignalActive) {
    const absCents = Math.abs(smoothedCents);
    const stopZone = isFineMode ? 0.4 : 1.5;

    if (absCents > stopZone) {
      const dirSign = lastTargetIdx !== null ? getPegDirectionSign(lastTargetIdx) : 1;
      const sign = smoothedCents >= 0 ? 1 : -1;
      const norm = Math.min(1, absCents / 50);
      // 大きくズレている時は速く、近づくほどペグを回す感覚に近い超スローへ
      const maxSpeed = isFineMode ? 6.5 : 5.0;
      targetVelocity = sign * Math.pow(norm, 2.2) * maxSpeed * dirSign;
    }
  }

  const smoothRate = isSignalActive ? 10 : 4;
  currentVelocity += (targetVelocity - currentVelocity) * Math.min(1, dt * smoothRate);
  if (Math.abs(currentVelocity) < 0.01) currentVelocity = 0;

  outerAngle += currentVelocity * dt;
  innerAngle += currentVelocity * 2.2 * dt;

  const activeColor = isInGoal ? '#ff2a85' : '#38bdf8';
  const dimColor = isInGoal ? 'rgba(255, 42, 133, 0.3)' : 'rgba(56, 189, 248, 0.16)';

  // 1. 外周：ガイドリング
  ctx.beginPath();
  ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
  ctx.strokeStyle = dimColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2. 外周：極太・回転ストロボセグメント（16分割）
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
    ctx.strokeStyle = isSignalActive ? activeColor : 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = Math.max(14, baseR * 0.14);
    ctx.lineCap = 'butt';
    if (isSignalActive) {
      ctx.shadowColor = activeColor;
      ctx.shadowBlur = isInGoal ? 28 : 14;
    }
    ctx.stroke();
  }
  ctx.restore();

  // 3. 内周：高速ストロボリング（微細なズレ検知用）
  const innerSegments = 24;
  const innerR = baseR * 0.72;
  const innerArc = (Math.PI * 2) / innerSegments;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(innerAngle);

  for (let i = 0; i < innerSegments; i++) {
    const start = i * innerArc;
    const end = start + innerArc * 0.38;
    ctx.beginPath();
    ctx.arc(0, 0, innerR, start, end);
    ctx.strokeStyle = isSignalActive
      ? (isInGoal ? 'rgba(255, 42, 133, 0.9)' : 'rgba(37, 99, 235, 0.9)')
      : 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = Math.max(6, baseR * 0.055);
    if (isSignalActive && isInGoal) {
      ctx.shadowColor = '#ff2a85';
      ctx.shadowBlur = 16;
    }
    ctx.stroke();
  }
  ctx.restore();

  // 4. 上部12時位置：ターゲット照準（ネオンピンク）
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

  if (analyser && buf) {
    analyser.getFloatTimeDomainData(buf);
    const rawFreq = autoCorrelate(buf, audioCtx.sampleRate);

    const minFreq = isHarmonicMode ? 110 : 55;
    const maxFreq = isHarmonicMode ? 800 : 450;

    if (rawFreq > minFreq && rawFreq < maxFreq) {
      lastValidTime = now;
      isSignalActive = true;

      const histSize = isFineMode ? 3 : 5;
      freqHistory.push(rawFreq);
      while (freqHistory.length > histSize) freqHistory.shift();

      const freq = getMedian(freqHistory);

      let targetIdx = lockedIdx;
      if (targetIdx === null) {
        let minDiff = Infinity;
        STRINGS.forEach((s, idx) => {
          const targetHz = isHarmonicMode ? s.freq * 2 : s.freq;
          const diff = Math.abs(freq - targetHz);
          if (diff < minDiff) {
            minDiff = diff;
            targetIdx = idx;
          }
        });
      }

      const target = STRINGS[targetIdx];
      const targetHz = isHarmonicMode ? target.freq * 2 : target.freq;
      const rawCents = 1200 * Math.log2(freq / targetHz);

      const alpha = isFineMode ? 0.35 : 0.18;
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

      updateStringButtons(targetIdx);

      noteEl.textContent = target.name;
      noteEl.classList.toggle('is-goal', isInGoal);
      centsEl.classList.toggle('is-goal', isInGoal);
      pegGuideEl.classList.toggle('is-goal', isInGoal);

      const isOver = !isInGoal && smoothedCents > enterThreshold;
      overBadgeEl.classList.toggle('is-visible', isOver);

      if (isInGoal) {
        centsEl.textContent = isFineMode ? `${smoothedCents >= 0 ? '+' : ''}${smoothedCents.toFixed(1)} ¢` : 'OK (±0¢)';
        freqEl.textContent = `${freq.toFixed(1)} Hz ${isHarmonicMode ? '[12F HARM]' : ''}`;
        pegGuideEl.textContent = tunedStrings[targetIdx] ? '★ LOCKED / 完了' : '★ ピッタリ！';
      } else {
        const sign = smoothedCents >= 0 ? '+' : '';
        centsEl.textContent = `${sign}${smoothedCents.toFixed(1)} ¢`;
        freqEl.textContent = `${freq.toFixed(1)} / ${targetHz.toFixed(1)} Hz`;

        const dirSign = getPegDirectionSign(targetIdx);
        if (smoothedCents < 0) {
          const arrow = dirSign === 1 ? '↺' : '↻';
          pegGuideEl.textContent = `${arrow} 低い（ペグを締める）`;
        } else {
          const arrow = dirSign === 1 ? '↻' : '↺';
          pegGuideEl.textContent = `${arrow} 高い（緩めて巻き上げ）`;
        }
      }
    } else if (now - lastValidTime > 450) {
      isSignalActive = false;
      isInGoal = false;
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
resizeCanvas();
requestAnimationFrame(loop);
