const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const I18N = {
  ja: {
    langBtn: 'EN',
    geekClosed: '⚙ コア設定 ▾',
    geekOpen: '⚙ コア設定 ▴',
    modeRough: 'STD',
    modeFine: '精密 (0.1¢)',
    funcOptions: [
      { value: 'TUNE', label: 'モード: 通常' },
      { value: 'HARM 12F', label: 'モード: 12F倍音' },
      { value: 'OVERTONE', label: 'モード: 弦劣化' },
      { value: 'OCTAVE', label: 'モード: オクターブ' }
    ],
    funcShort: { TUNE: '通常', 'HARM 12F': '12F倍音', OVERTONE: '弦劣化', OCTAVE: 'オクターブ' },
    offsetOptions: [
      { value: 'OFF', label: '補正: OFF' },
      { value: 'GTR', label: '補正: GTR (万能)' },
      { value: 'EVH', label: '補正: EVH (2弦下げ)' },
      { value: 'JT',  label: '補正: JT (アコギ)' }
    ],
    headInline: '6連ペグ',
    head33: '3+3ペグ',
    checkOn: '完了✓: ON',
    checkOff: '完了✓: OFF',
    overBadge: 'OVER ⚠ 緩めて巻き上げ',
    pluckPrompt: '弦を弾いてください',
    micError: 'マイクへのアクセスを許可してください',
    octSetBtn: '① 12Fハーモニクスを記憶',
    octLockBtn: (hz) => `記憶中: ${hz}Hz（タップでリセット）`,
    octNeedHarm: '① 12Fハーモニクスを鳴らしながら押してください',
    octStep1Hint: '① 12Fハーモニクスを鳴らして下のボタンを押す',
    octStep2Hint: '② 12Fを押さえて弾く（サドル移動量を表示）',
    octPerfect: '★ オクターブ完璧 (±0.0mm)',
    octDone: 'サドル調整完了',
    octBack: (mm) => `サドルを後ろへ +${mm} mm`,
    octBackGuide: '12F実音が高い → 弦を長くする',
    octFwd: (mm) => `サドルを前へ ${mm} mm`,
    octFwdGuide: '12F実音が低い → 弦を短くする',
    octFreqLine: (f, r) => `12F実音 ${f}Hz / 記憶 ${r}Hz`,
    overtoneBad: '⚠ 弦劣化の兆候',
    overtoneGood: '倍音良好',
    overtoneLine: (s, c, st) => `2倍音ズレ: ${s}${c}¢ (${st})`,
    goalLocked: '★ LOCKED / 完了',
    goalOk: '★ ピッタリ！',
    lowGuide: (a) => `${a} 低い（ペグを締める）`,
    highGuide: (a) => `${a} 高い（緩めて巻き上げ）`
  },
  en: {
    langBtn: 'JP',
    geekClosed: '⚙ GEEK ▾',
    geekOpen: '⚙ GEEK ▴',
    modeRough: 'STD',
    modeFine: 'FINE (0.1¢)',
    funcOptions: [
      { value: 'TUNE', label: 'MODE: TUNE' },
      { value: 'HARM 12F', label: 'MODE: HARM 12F' },
      { value: 'OVERTONE', label: 'MODE: OVERTONE' },
      { value: 'OCTAVE', label: 'MODE: OCTAVE' }
    ],
    funcShort: { TUNE: 'TUNE', 'HARM 12F': 'HARM 12F', OVERTONE: 'OVERTONE', OCTAVE: 'OCTAVE' },
    offsetOptions: [
      { value: 'OFF', label: 'OFFSET: OFF' },
      { value: 'GTR', label: 'OFFSET: GTR' },
      { value: 'EVH', label: 'OFFSET: EVH' },
      { value: 'JT',  label: 'OFFSET: JT' }
    ],
    headInline: '6-IN-LINE',
    head33: '3+3 HEAD',
    checkOn: 'CHECK: ON',
    checkOff: 'CHECK: OFF',
    overBadge: 'OVER ⚠ LOOSEN & TUNE UP',
    pluckPrompt: 'Pluck a string',
    micError: 'Please allow microphone access',
    octSetBtn: '① MEMORIZE 12F HARMONIC',
    octLockBtn: (hz) => `MEMORIZED: ${hz}Hz (Tap to reset)`,
    octNeedHarm: '① Play 12F harmonic while tapping',
    octStep1Hint: '① Play 12F harmonic & tap button below',
    octStep2Hint: '② Fret 12th fret to see saddle offset',
    octPerfect: '★ INTONATION PERFECT (±0.0mm)',
    octDone: 'Saddle aligned',
    octBack: (mm) => `MOVE SADDLE BACK +${mm} mm`,
    octBackGuide: '12F fretted is sharp → lengthen string',
    octFwd: (mm) => `MOVE SADDLE FWD ${mm} mm`,
    octFwdGuide: '12F fretted is flat → shorten string',
    octFreqLine: (f, r) => `12F ${f}Hz / REF ${r}Hz`,
    overtoneBad: '⚠ Worn string?',
    overtoneGood: 'Harmonics OK',
    overtoneLine: (s, c, st) => `2nd Harm: ${s}${c}¢ (${st})`,
    goalLocked: '★ LOCKED / DONE',
    goalOk: '★ IN TUNE!',
    lowGuide: (a) => `${a} FLAT (Tighten peg)`,
    highGuide: (a) => `${a} SHARP (Loosen & tune up)`
  }
};

function noteToFreq(noteStr) {
  const m = /^([A-G]#?)(\d)$/.exec(noteStr);
  if (!m) return 440;
  const noteIdx = NOTE_NAMES.indexOf(m[1]);
  const octave = parseInt(m[2], 10);
  const midi = (octave + 1) * 12 + noteIdx;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const TUNINGS = {
  STD:       { label: 'STD (E A D G B E)',    notes: ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'] },
  DROP_D:    { label: 'DROP D',               notes: ['D2', 'A2', 'D3', 'G3', 'B3', 'E4'] },
  HALF_DOWN: { label: 'Eb (Half-Step Down)',  notes: ['D#2', 'G#2', 'C#3', 'F#3', 'A#3', 'D#4'] },
  OPEN_G:    { label: 'OPEN G (Keith)',       notes: ['D2', 'G2', 'D3', 'G3', 'B3', 'D4'] },
  DADGAD:    { label: 'DADGAD (Page)',        notes: ['D2', 'A2', 'D3', 'G3', 'A3', 'D4'] },
  OPEN_C:    { label: 'OPEN C (Page)',        notes: ['C2', 'G2', 'C3', 'G3', 'C4', 'E4'] },
  IRIS:      { label: 'IRIS (Goo Goo Dolls)', notes: ['B1', 'D2', 'D3', 'D3', 'D3', 'D3'] },
  NAME:      { label: 'NAME (Goo Goo Dolls)', notes: ['D2', 'A2', 'E3', 'A3', 'E4', 'E4'] }
};

const OFFSETS = {
  OFF: [0, 0, 0, 0, 0, 0],
  GTR: [-2.3, -1.8, -1.0, -1.0, -1.0, -2.3],
  EVH: [0, 0, 0, 0, -12.0, 0],
  JT:  [-3.0, -6.0, -8.0, -4.0, -6.0, -3.0]
};

// DOM要素
const tunerShell = document.querySelector('.tuner-shell');
const canvas = document.getElementById('strobe-canvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('start-btn');
const selTuning = document.getElementById('sel-tuning');
const selFunc = document.getElementById('sel-func');
const selOffset = document.getElementById('sel-offset');
const selScale = document.getElementById('sel-scale');
const btnHead = document.getElementById('btn-head');
const btnMode = document.getElementById('btn-mode');
const btnCheck = document.getElementById('btn-check');
const btnOctRef = document.getElementById('btn-oct-ref');
const stringsBar = document.getElementById('strings-bar');
const btnProToggle = document.getElementById('btn-pro-toggle');
const btnLang = document.getElementById('btn-lang');
const proDrawer = document.getElementById('pro-drawer');
const statusPill = document.getElementById('status-pill');

const noteEl = document.getElementById('note-display');
const centsEl = document.getElementById('cents-display');
const freqEl = document.getElementById('freq-display');
const subMetricEl = document.getElementById('sub-metric');
const pegGuideEl = document.getElementById('peg-guide');
const overBadgeEl = document.getElementById('over-badge');

// 設定ステート（日本語ブラウザのみ ja、それ以外はすべて en）
let lang = (navigator.language || '').toLowerCase().startsWith('ja') ? 'ja' : 'en';
let currentTuningKey = 'STD';
let currentOffsetKey = 'OFF';
let currentFuncMode = 'TUNE';
let currentScaleMm = 648;
let isFineMode = false;
let headType = '6-IN-LINE';
let lockedIdx = null;
let isCheckEnabled = false;
const tunedStrings = new Array(6).fill(false);

let octRefFreq = null;
let latestDetectedFreq = -1;

let audioCtx = null;
let analyser = null;
let timeBuf = null;
let freqBuf = null;

const freqHistory = [];
let lastValidTime = 0;
let lastTargetIdx = null;
let smoothedCents = 0;
let smoothedInnerCents = 0;
let isInGoal = false;
let goalStartTime = 0;
let isSignalActive = false;

let outerAngle = 0;
let innerAngle = 0;
let outerVelocity = 0;
let innerVelocity = 0;
let lastFrameTime = performance.now();

function t() {
  return I18N[lang];
}

function populateSelect(selectEl, options, currentVal) {
  selectEl.innerHTML = '';
  options.forEach((o) => {
    const opt = document.createElement('option');
    opt.value = o.value;
    opt.textContent = o.label;
    if (o.value === currentVal) opt.selected = true;
    selectEl.appendChild(opt);
  });
}

function applyLanguage() {
  const dict = t();
  document.documentElement.lang = lang;
  btnLang.textContent = dict.langBtn;

  const isOpen = !proDrawer.classList.contains('is-hidden');
  btnProToggle.textContent = isOpen ? dict.geekOpen : dict.geekClosed;

  btnMode.textContent = isFineMode ? dict.modeFine : dict.modeRough;
  populateSelect(selFunc, dict.funcOptions, currentFuncMode);
  populateSelect(selOffset, dict.offsetOptions, currentOffsetKey);

  btnHead.textContent = headType === '6-IN-LINE' ? dict.headInline : dict.head33;
  btnCheck.textContent = isCheckEnabled ? dict.checkOn : dict.checkOff;
  overBadgeEl.textContent = dict.overBadge;

  if (octRefFreq !== null) {
    btnOctRef.textContent = dict.octLockBtn(octRefFreq.toFixed(1));
  } else {
    btnOctRef.textContent = dict.octSetBtn;
  }

  if (!isSignalActive) {
    if (currentFuncMode === 'OCTAVE') {
      subMetricEl.textContent = octRefFreq !== null ? dict.octStep2Hint : dict.octStep1Hint;
    } else {
      pegGuideEl.textContent = dict.pluckPrompt;
    }
  }
  updateStatusPill();
}

function getCurrentStrings() {
  const notes = TUNINGS[currentTuningKey].notes;
  const offCents = OFFSETS[currentOffsetKey];
  return notes.map((noteStr, i) => {
    const baseFreq = noteToFreq(noteStr);
    const offset = offCents[i];
    const targetFreq = baseFreq * Math.pow(2, offset / 1200);
    const shortNote = noteStr.replace(/\d/, '');
    return { name: `${6 - i}${shortNote}`, freq: targetFreq, offset };
  });
}

Object.entries(TUNINGS).forEach(([key, val]) => {
  const opt = document.createElement('option');
  opt.value = key;
  opt.textContent = val.label;
  selTuning.appendChild(opt);
});

function renderStringsBar() {
  const strings = getCurrentStrings();
  const isOctaveOrHarm = currentFuncMode === 'HARM 12F' || currentFuncMode === 'OCTAVE';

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
  btnOctRef.textContent = t().octSetBtn;
  btnOctRef.classList.remove('is-locked');
  subMetricEl.textContent = currentFuncMode === 'OCTAVE' ? t().octStep1Hint : '';
}

function updateStatusPill() {
  const tags = [];
  if (currentTuningKey !== 'STD') tags.push(currentTuningKey);
  if (currentOffsetKey !== 'OFF') tags.push(currentOffsetKey);
  if (currentFuncMode !== 'TUNE') tags.push(t().funcShort[currentFuncMode]);
  statusPill.textContent = tags.join(' / ');

  // EVH / JT と 弦劣化 / オクターブ のときだけピンクに光らせる
  selOffset.classList.toggle('is-changed', currentOffsetKey === 'EVH' || currentOffsetKey === 'JT');
  selFunc.classList.toggle('is-changed', currentFuncMode === 'OVERTONE' || currentFuncMode === 'OCTAVE');
}

btnLang.addEventListener('click', () => {
  lang = lang === 'ja' ? 'en' : 'ja';
  applyLanguage();
});

btnProToggle.addEventListener('click', () => {
  const isOpen = !proDrawer.classList.toggle('is-hidden');
  btnProToggle.textContent = isOpen ? t().geekOpen : t().geekClosed;
  btnProToggle.classList.toggle('is-active', isOpen);
  btnProToggle.setAttribute('aria-expanded', String(isOpen));
  resizeCanvas();
});

selTuning.addEventListener('change', () => {
  currentTuningKey = selTuning.value;
  tunedStrings.fill(false);
  resetTracking();
  resetOctaveRef();
  renderStringsBar();
  updateStatusPill();
});

selOffset.addEventListener('change', () => {
  currentOffsetKey = selOffset.value;
  resetTracking();
  renderStringsBar();
  updateStatusPill();
});

selFunc.addEventListener('change', () => {
  currentFuncMode = selFunc.value;
  const isOct = currentFuncMode === 'OCTAVE';
  selScale.classList.toggle('is-hidden', !isOct);
  btnOctRef.classList.toggle('is-hidden', !isOct);

  resetTracking();
  resetOctaveRef();
  if (!isOct) subMetricEl.textContent = '';
  renderStringsBar();
  updateStatusPill();
});

selScale.addEventListener('change', () => {
  currentScaleMm = Number(selScale.value);
});

btnHead.addEventListener('click', () => {
  headType = headType === '6-IN-LINE' ? '3+3' : '6-IN-LINE';
  btnHead.classList.toggle('is-active', headType === '3+3');
  applyLanguage();
});

btnMode.addEventListener('click', () => {
  isFineMode = !isFineMode;
  btnMode.classList.toggle('is-fine', isFineMode);
  btnMode.classList.toggle('is-active', !isFineMode);
  resetTracking();
  applyLanguage();
});

btnCheck.addEventListener('click', () => {
  isCheckEnabled = !isCheckEnabled;
  btnCheck.classList.toggle('is-active', isCheckEnabled);
  if (!isCheckEnabled) {
    tunedStrings.fill(false);
    updateStringButtons(lastTargetIdx);
  }
  applyLanguage();
});

btnOctRef.addEventListener('click', () => {
  if (octRefFreq !== null) {
    resetOctaveRef();
    return;
  }
  if (latestDetectedFreq > 100) {
    octRefFreq = latestDetectedFreq;
    btnOctRef.textContent = t().octLockBtn(octRefFreq.toFixed(1));
    btnOctRef.classList.add('is-locked');
    subMetricEl.textContent = t().octStep2Hint;
  } else {
    pegGuideEl.textContent = t().octNeedHarm;
  }
});

function getPegDirectionSign(stringIdx) {
  if (headType === '3+3' && stringIdx >= 3) return -1;
  return 1;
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
    analyser.fftSize = 8192;
    timeBuf = new Float32Array(4096);
    freqBuf = new Float32Array(analyser.frequencyBinCount);
    source.connect(analyser);

    startBtn.classList.add('is-hidden');
    pegGuideEl.textContent = t().pluckPrompt;
  } catch (err) {
    pegGuideEl.textContent = t().micError;
    console.error(err);
  }
}
startBtn.addEventListener('click', startTuner);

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
    if (freqBuf[i] > peakDb) { peakDb = freqBuf[i]; peakBin = i; }
  }
  if (peakDb < -85) return null;

  const y1 = freqBuf[peakBin - 1], y2 = freqBuf[peakBin], y3 = freqBuf[peakBin + 1];
  const denom = 2 * (2 * y2 - y1 - y3);
  const shift = denom !== 0 ? (y3 - y1) / denom : 0;
  const measured2f = (peakBin + shift) * binHz;

  return 1200 * Math.log2(measured2f / expectedHz);
}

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

function drawStrobe(dt) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const cx = w / 2;
  const cy = h / 2;
  const baseR = Math.min(w, h) * 0.42;

  ctx.clearRect(0, 0, w, h);

  const mode = currentFuncMode;
  const stopZone = isFineMode ? 0.4 : 1.5;
  const maxSpeed = isFineMode ? 2.2 : 1.6;
  const dirSign = lastTargetIdx !== null ? getPegDirectionSign(lastTargetIdx) : 1;

  let targetOuterVel = 0;
  let targetInnerVel = 0;

  if (isSignalActive) {
    if (mode === 'OCTAVE' && octRefFreq !== null) {
      targetOuterVel = 0;
      const absInner = Math.abs(smoothedInnerCents);
      if (absInner > stopZone) {
        const sign = smoothedInnerCents >= 0 ? 1 : -1;
        targetInnerVel = sign * Math.min(1, absInner / 50) * maxSpeed * 1.4;
      }
    } else {
      const absOuter = Math.abs(smoothedCents);
      if (absOuter > stopZone) {
        const sign = smoothedCents >= 0 ? 1 : -1;
        targetOuterVel = sign * Math.min(1, absOuter / 50) * maxSpeed * dirSign;
      }

      if (mode === 'OVERTONE') {
        const absInner = Math.abs(smoothedInnerCents);
        if (absInner > 1.0) {
          const sign = smoothedInnerCents >= 0 ? 1 : -1;
          targetInnerVel = sign * Math.min(1, absInner / 30) * maxSpeed * 1.5;
        }
      } else {
        targetInnerVel = targetOuterVel * 1.4;
      }
    }
  }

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

  ctx.beginPath();
  ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
  ctx.strokeStyle = dimColor;
  ctx.lineWidth = 2;
  ctx.stroke();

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

function loop(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  if (analyser && timeBuf) {
    analyser.getFloatTimeDomainData(timeBuf);
    const rawFreq = autoCorrelate(timeBuf, audioCtx.sampleRate);
    const mode = currentFuncMode;
    const isHighRange = mode === 'HARM 12F' || mode === 'OCTAVE';
    const dict = t();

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
        const octCents = 1200 * Math.log2(freq / octRefFreq);
        smoothedInnerCents = smoothedInnerCents * (1 - alpha) + octCents * alpha;

        const absOct = Math.abs(smoothedInnerCents);
        const enterTh = isFineMode ? 1.0 : 2.5;
        isInGoal = absOct <= enterTh;

        const mm = calcSaddleOffsetMm(currentScaleMm, smoothedInnerCents);
        noteEl.textContent = target.name;
        noteEl.classList.toggle('is-goal', isInGoal);
        centsEl.classList.toggle('is-goal', isInGoal);
        pegGuideEl.classList.toggle('is-goal', isInGoal);
        overBadgeEl.classList.remove('is-visible');

        const sign = smoothedInnerCents >= 0 ? '+' : '';
        centsEl.textContent = `${sign}${smoothedInnerCents.toFixed(1)} ¢`;
        freqEl.textContent = dict.octFreqLine(freq.toFixed(1), octRefFreq.toFixed(1));

        if (isInGoal) {
          subMetricEl.textContent = dict.octPerfect;
          pegGuideEl.textContent = dict.octDone;
        } else if (mm > 0) {
          subMetricEl.textContent = dict.octBack(mm.toFixed(2));
          pegGuideEl.textContent = dict.octBackGuide;
        } else {
          subMetricEl.textContent = dict.octFwd(mm.toFixed(2));
          pegGuideEl.textContent = dict.octFwdGuide;
        }
        updateStringButtons(targetIdx);
      } else {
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

        if (mode === 'OVERTONE') {
          const h2Cents = detectSecondHarmonicCents(freq);
          if (h2Cents !== null) {
            smoothedInnerCents = smoothedInnerCents * 0.8 + h2Cents * 0.2;
            const hSign = smoothedInnerCents >= 0 ? '+' : '';
            const st = Math.abs(smoothedInnerCents) > 6 ? dict.overtoneBad : dict.overtoneGood;
            subMetricEl.textContent = dict.overtoneLine(hSign, smoothedInnerCents.toFixed(1), st);
          }
        } else if (mode === 'OCTAVE') {
          subMetricEl.textContent = dict.octStep1Hint;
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
          pegGuideEl.textContent = tunedStrings[targetIdx] ? dict.goalLocked : dict.goalOk;
        } else {
          const sign = smoothedCents >= 0 ? '+' : '';
          centsEl.textContent = `${sign}${smoothedCents.toFixed(1)} ¢`;
          freqEl.textContent = `${freq.toFixed(1)} / ${targetHz.toFixed(1)} Hz`;

          const dirSign = getPegDirectionSign(targetIdx);
          if (smoothedCents < 0) {
            pegGuideEl.textContent = dict.lowGuide(dirSign === 1 ? '↺' : '↻');
          } else {
            pegGuideEl.textContent = dict.highGuide(dirSign === 1 ? '↻' : '↺');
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
      if (mode === 'OCTAVE') {
        subMetricEl.textContent = octRefFreq !== null ? dict.octStep2Hint : dict.octStep1Hint;
      }
      updateStringButtons(null);
    }
  }

  tunerShell.classList.toggle('is-goal-bg', isSignalActive && isInGoal);
  drawStrobe(dt);
  requestAnimationFrame(loop);
}

// 初期化
renderStringsBar();
applyLanguage();
resizeCanvas();
requestAnimationFrame(loop);
