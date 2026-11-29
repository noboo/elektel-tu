/* =========================================================
   stars-tuner | Circular Strobe Guitar Tuner
   ========================================================= */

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

// DOM References
const $ = (id) => document.getElementById(id);
const tunerShell = document.querySelector('.tuner-shell');
const canvas = $('strobe-canvas');
const ctx = canvas.getContext('2d');

const dom = {
  startBtn: $('start-btn'),
  selTuning: $('sel-tuning'),
  selFunc: $('sel-func'),
  selOffset: $('sel-offset'),
  selScale: $('sel-scale'),
  btnHead: $('btn-head'),
  btnMode: $('btn-mode'),
  btnCheck: $('btn-check'),
  btnOctRef: $('btn-oct-ref'),
  btnProToggle: $('btn-pro-toggle'),
  btnLang: $('btn-lang'),
  proDrawer: $('pro-drawer'),
  statusPill: $('status-pill'),
  stringsBar: $('strings-bar'),
  note: $('note-display'),
  cents: $('cents-display'),
  freq: $('freq-display'),
  subMetric: $('sub-metric'),
  pegGuide: $('peg-guide'),
  overBadge: $('over-badge')
};

// State
const state = {
  lang: (navigator.language || '').toLowerCase().startsWith('ja') ? 'ja' : 'en',
  tuningKey: 'STD',
  offsetKey: 'OFF',
  funcMode: 'TUNE',
  scaleMm: 648,
  isFine: false,
  headType: '6-IN-LINE',
  lockedIdx: null,
  isCheckEnabled: false,
  tunedStrings: new Array(6).fill(false),
  octRefFreq: null,
  latestFreq: -1
};

// Audio & Strobe State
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

/* --- Helpers --- */

const t = () => I18N[state.lang];

function noteToFreq(noteStr) {
  const m = /^([A-G]#?)(\d)$/.exec(noteStr);
  if (!m) return 440;
  const midi = (parseInt(m[2], 10) + 1) * 12 + NOTE_NAMES.indexOf(m[1]);
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function getCurrentStrings() {
  const notes = TUNINGS[state.tuningKey].notes;
  const offCents = OFFSETS[state.offsetKey];
  return notes.map((noteStr, i) => {
    const offset = offCents[i];
    return {
      name: `${6 - i}${noteStr.replace(/\d/, '')}`,
      freq: noteToFreq(noteStr) * Math.pow(2, offset / 1200),
      offset
    };
  });
}

function getPegDirectionSign(stringIdx) {
  return (state.headType === '3+3' && stringIdx >= 3) ? -1 : 1;
}

function getMedian(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function calcSaddleOffsetMm(scaleMm, centsDiff) {
  return scaleMm * (1 - Math.pow(2, -centsDiff / 1200));
}

function populateSelect(selectEl, options, currentVal) {
  selectEl.innerHTML = '';
  options.forEach(({ value, label }) => {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = label;
    opt.selected = value === currentVal;
    selectEl.appendChild(opt);
  });
}

/* --- UI Updates --- */

function resetTracking() {
  freqHistory.length = 0;
  lastTargetIdx = null;
  isInGoal = false;
  goalStartTime = 0;
  smoothedInnerCents = 0;
}

function resetOctaveRef() {
  state.octRefFreq = null;
  dom.btnOctRef.textContent = t().octSetBtn;
  dom.btnOctRef.classList.remove('is-locked');
  dom.subMetric.textContent = state.funcMode === 'OCTAVE' ? t().octStep1Hint : '';
}

function updateStatusPill() {
  const tags = [];
  if (state.tuningKey !== 'STD') tags.push(state.tuningKey);
  if (state.offsetKey !== 'OFF') tags.push(state.offsetKey);
  if (state.funcMode !== 'TUNE') tags.push(t().funcShort[state.funcMode]);
  dom.statusPill.textContent = tags.join(' / ');

  dom.selOffset.classList.toggle('is-changed', state.offsetKey === 'EVH' || state.offsetKey === 'JT');
  dom.selFunc.classList.toggle('is-changed', state.funcMode === 'OVERTONE' || state.funcMode === 'OCTAVE');
}

function applyLanguage() {
  const dict = t();
  document.documentElement.lang = state.lang;
  dom.btnLang.textContent = dict.langBtn;

  const isOpen = !dom.proDrawer.classList.contains('is-hidden');
  dom.btnProToggle.textContent = isOpen ? dict.geekOpen : dict.geekClosed;

  dom.btnMode.textContent = state.isFine ? dict.modeFine : dict.modeRough;
  populateSelect(dom.selFunc, dict.funcOptions, state.funcMode);
  populateSelect(dom.selOffset, dict.offsetOptions, state.offsetKey);

  dom.btnHead.textContent = state.headType === '6-IN-LINE' ? dict.headInline : dict.head33;
  dom.btnCheck.textContent = state.isCheckEnabled ? dict.checkOn : dict.checkOff;
  dom.overBadge.textContent = dict.overBadge;

  dom.btnOctRef.textContent = state.octRefFreq !== null
    ? dict.octLockBtn(state.octRefFreq.toFixed(1))
    : dict.octSetBtn;

  if (!isSignalActive) {
    if (state.funcMode === 'OCTAVE') {
      dom.subMetric.textContent = state.octRefFreq !== null ? dict.octStep2Hint : dict.octStep1Hint;
    } else {
      dom.pegGuide.textContent = dict.pluckPrompt;
    }
  }
  updateStatusPill();
}

function renderStringsBar() {
  const strings = getCurrentStrings();
  const isHigh = state.funcMode === 'HARM 12F' || state.funcMode === 'OCTAVE';

  dom.stringsBar.innerHTML = '';
  strings.forEach((s, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'string-btn';
    btn.id = `sbtn-${idx}`;

    const displayHz = isHigh ? s.freq * 2 : s.freq;
    const offText = s.offset !== 0 ? `${s.offset > 0 ? '+' : ''}${s.offset}¢` : '';

    btn.innerHTML = `
      <span class="s-name" id="sname-${idx}">${s.name}</span>
      <span class="s-freq">${displayHz.toFixed(1)}Hz</span>
      <span class="s-off">${offText}</span>
    `;

    btn.addEventListener('click', () => {
      state.lockedIdx = state.lockedIdx === idx ? null : idx;
      resetTracking();
      updateStringButtons();
    });

    dom.stringsBar.appendChild(btn);
  });
  updateStringButtons();
}

function updateStringButtons(activeIdx = null) {
  const strings = getCurrentStrings();
  dom.stringsBar.classList.toggle('has-lock', state.lockedIdx !== null);

  strings.forEach((s, i) => {
    const btn = $(`sbtn-${i}`);
    const nameEl = $(`sname-${i}`);
    if (!btn) return;

    const isLocked = i === state.lockedIdx;
    const isTuned = state.tunedStrings[i];

    btn.classList.toggle('is-locked', isLocked);
    btn.classList.toggle('is-tuned', isTuned);
    btn.classList.toggle('is-active', i === activeIdx);

    nameEl.textContent = `${isLocked ? '🔒' : ''}${isTuned ? '✓' : ''}${s.name}`;
  });
}

/* --- Events --- */

Object.entries(TUNINGS).forEach(([value, { label }]) => {
  const opt = document.createElement('option');
  opt.value = value;
  opt.textContent = label;
  dom.selTuning.appendChild(opt);
});

dom.btnLang.addEventListener('click', () => {
  state.lang = state.lang === 'ja' ? 'en' : 'ja';
  applyLanguage();
});

dom.btnProToggle.addEventListener('click', () => {
  const isOpen = !dom.proDrawer.classList.toggle('is-hidden');
  dom.btnProToggle.textContent = isOpen ? t().geekOpen : t().geekClosed;
  dom.btnProToggle.classList.toggle('is-active', isOpen);
  dom.btnProToggle.setAttribute('aria-expanded', String(isOpen));
  resizeCanvas();
});

dom.btnMode.addEventListener('click', () => {
  state.isFine = !state.isFine;
  dom.btnMode.classList.toggle('is-fine', state.isFine);
  dom.btnMode.classList.toggle('is-active', !state.isFine);
  resetTracking();
  applyLanguage();
});

dom.btnHead.addEventListener('click', () => {
  state.headType = state.headType === '6-IN-LINE' ? '3+3' : '6-IN-LINE';
  dom.btnHead.classList.toggle('is-active', state.headType === '3+3');
  applyLanguage();
});

dom.btnCheck.addEventListener('click', () => {
  state.isCheckEnabled = !state.isCheckEnabled;
  dom.btnCheck.classList.toggle('is-active', state.isCheckEnabled);
  if (!state.isCheckEnabled) {
    state.tunedStrings.fill(false);
    updateStringButtons(lastTargetIdx);
  }
  applyLanguage();
});

dom.selTuning.addEventListener('change', () => {
  state.tuningKey = dom.selTuning.value;
  state.tunedStrings.fill(false);
  resetTracking();
  resetOctaveRef();
  renderStringsBar();
  updateStatusPill();
});

dom.selOffset.addEventListener('change', () => {
  state.offsetKey = dom.selOffset.value;
  resetTracking();
  renderStringsBar();
  updateStatusPill();
});

dom.selFunc.addEventListener('change', () => {
  state.funcMode = dom.selFunc.value;
  const isOct = state.funcMode === 'OCTAVE';
  dom.selScale.classList.toggle('is-hidden', !isOct);
  dom.btnOctRef.classList.toggle('is-hidden', !isOct);

  resetTracking();
  resetOctaveRef();
  if (!isOct) dom.subMetric.textContent = '';
  renderStringsBar();
  updateStatusPill();
});

dom.selScale.addEventListener('change', () => {
  state.scaleMm = Number(dom.selScale.value);
});

dom.btnOctRef.addEventListener('click', () => {
  if (state.octRefFreq !== null) {
    resetOctaveRef();
    return;
  }
  if (state.latestFreq > 100) {
    state.octRefFreq = state.latestFreq;
    dom.btnOctRef.textContent = t().octLockBtn(state.octRefFreq.toFixed(1));
    dom.btnOctRef.classList.add('is-locked');
    dom.subMetric.textContent = t().octStep2Hint;
  } else {
    dom.pegGuide.textContent = t().octNeedHarm;
  }
});

/* --- Audio Engine --- */

async function startTuner() {
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    });
    const source = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 8192;
    timeBuf = new Float32Array(4096);
    freqBuf = new Float32Array(analyser.frequencyBinCount);
    source.connect(analyser);

    dom.startBtn.classList.add('is-hidden');
    dom.pegGuide.textContent = t().pluckPrompt;
  } catch (err) {
    dom.pegGuide.textContent = t().micError;
    console.error(err);
  }
}
dom.startBtn.addEventListener('click', startTuner);

function autoCorrelate(buffer, sampleRate) {
  let rms = 0;
  for (let i = 0; i < buffer.length; i++) rms += buffer[i] * buffer[i];
  if (Math.sqrt(rms / buffer.length) < 0.008) return -1;

  let r1 = 0;
  let r2 = buffer.length - 1;
  for (let i = 0; i < buffer.length / 2; i++) {
    if (Math.abs(buffer[i]) < 0.2) { r1 = i; break; }
  }
  for (let i = 1; i < buffer.length / 2; i++) {
    if (Math.abs(buffer[buffer.length - i]) < 0.2) { r2 = buffer.length - i; break; }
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

/* --- Canvas Renderer --- */

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);

function drawStrobe(dt) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (w === 0 || h === 0) return;

  // 表示サイズとCanvas内部サイズがズレていたら即座に補正（楕円防止）
  const dpr = window.devicePixelRatio || 1;
  const targetW = Math.round(w * dpr);
  const targetH = Math.round(h * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const cx = w / 2;
  const cy = h / 2;
  const baseR = Math.min(w, h) * 0.42;

  ctx.clearRect(0, 0, w, h);

  const mode = state.funcMode;
  const stopZone = state.isFine ? 0.4 : 1.5;
  const maxSpeed = state.isFine ? 2.2 : 1.6;
  const dirSign = lastTargetIdx !== null ? getPegDirectionSign(lastTargetIdx) : 1;

  let targetOuterVel = 0;
  let targetInnerVel = 0;

  if (isSignalActive) {
    if (mode === 'OCTAVE' && state.octRefFreq !== null) {
      targetOuterVel = 0;
      const absInner = Math.abs(smoothedInnerCents);
      if (absInner > stopZone) {
        targetInnerVel = Math.sign(smoothedInnerCents) * Math.min(1, absInner / 50) * maxSpeed * 1.4;
      }
    } else {
      const absOuter = Math.abs(smoothedCents);
      if (absOuter > stopZone) {
        targetOuterVel = Math.sign(smoothedCents) * Math.min(1, absOuter / 50) * maxSpeed * dirSign;
      }
      if (mode === 'OVERTONE') {
        const absInner = Math.abs(smoothedInnerCents);
        if (absInner > 1.0) {
          targetInnerVel = Math.sign(smoothedInnerCents) * Math.min(1, absInner / 30) * maxSpeed * 1.5;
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

  const isOctLocked = mode === 'OCTAVE' && state.octRefFreq !== null;
  const isOuterGoal = isOctLocked ? true : isInGoal;
  const activeColor = isOuterGoal ? '#ff2a85' : '#38bdf8';

  // Outer Guide Ring
  ctx.beginPath();
  ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
  ctx.strokeStyle = isOuterGoal ? 'rgba(255, 42, 133, 0.3)' : 'rgba(56, 189, 248, 0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Outer Strobe Ring (16 segments)
  const outerR = baseR * 0.90;
  const segArc = (Math.PI * 2) / 16;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(outerAngle);
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, outerR, i * segArc, i * segArc + segArc * 0.48);
    ctx.strokeStyle = (isSignalActive || isOctLocked) ? activeColor : 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = Math.max(14, baseR * 0.14);
    if (isSignalActive || isOctLocked) {
      ctx.shadowColor = activeColor;
      ctx.shadowBlur = isOuterGoal ? 26 : 14;
    }
    ctx.stroke();
  }
  ctx.restore();

  // Inner Strobe Ring (24 segments)
  const innerR = baseR * 0.72;
  const innerArc = (Math.PI * 2) / 24;
  const isInnerPink = (mode === 'OCTAVE' || mode === 'OVERTONE')
    ? (isSignalActive && Math.abs(smoothedInnerCents) <= (state.isFine ? 1.5 : 3.0))
    : isInGoal;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(innerAngle);
  for (let i = 0; i < 24; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, innerR, i * innerArc, i * innerArc + innerArc * 0.38);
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

  // 12 o'clock Target Marker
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

/* --- Main Loop --- */

function setGoalClasses(active) {
  dom.note.classList.toggle('is-goal', active);
  dom.cents.classList.toggle('is-goal', active);
  dom.pegGuide.classList.toggle('is-goal', active);
}

function loop(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  if (analyser && timeBuf) {
    analyser.getFloatTimeDomainData(timeBuf);
    const rawFreq = autoCorrelate(timeBuf, audioCtx.sampleRate);
    const mode = state.funcMode;
    const isHighRange = mode === 'HARM 12F' || mode === 'OCTAVE';
    const dict = t();

    if (rawFreq > (isHighRange ? 100 : 50) && rawFreq < (isHighRange ? 900 : 480)) {
      lastValidTime = now;
      isSignalActive = true;

      freqHistory.push(rawFreq);
      while (freqHistory.length > (state.isFine ? 3 : 5)) freqHistory.shift();

      const freq = getMedian(freqHistory);
      state.latestFreq = freq;

      const strings = getCurrentStrings();
      let targetIdx = state.lockedIdx;
      if (targetIdx === null) {
        let minDiff = Infinity;
        strings.forEach((s, idx) => {
          const diff = Math.abs(freq - (isHighRange ? s.freq * 2 : s.freq));
          if (diff < minDiff) { minDiff = diff; targetIdx = idx; }
        });
      }

      const target = strings[targetIdx];
      const targetHz = isHighRange ? target.freq * 2 : target.freq;
      const alpha = state.isFine ? 0.35 : 0.18;

      if (mode === 'OCTAVE' && state.octRefFreq !== null) {
        const octCents = 1200 * Math.log2(freq / state.octRefFreq);
        smoothedInnerCents = smoothedInnerCents * (1 - alpha) + octCents * alpha;
        isInGoal = Math.abs(smoothedInnerCents) <= (state.isFine ? 1.0 : 2.5);

        const mm = calcSaddleOffsetMm(state.scaleMm, smoothedInnerCents);
        dom.note.textContent = target.name;
        setGoalClasses(isInGoal);
        dom.overBadge.classList.remove('is-visible');

        const sign = smoothedInnerCents >= 0 ? '+' : '';
        dom.cents.textContent = `${sign}${smoothedInnerCents.toFixed(1)} ¢`;
        dom.freq.textContent = dict.octFreqLine(freq.toFixed(1), state.octRefFreq.toFixed(1));

        if (isInGoal) {
          dom.subMetric.textContent = dict.octPerfect;
          dom.pegGuide.textContent = dict.octDone;
        } else if (mm > 0) {
          dom.subMetric.textContent = dict.octBack(mm.toFixed(2));
          dom.pegGuide.textContent = dict.octBackGuide;
        } else {
          dom.subMetric.textContent = dict.octFwd(mm.toFixed(2));
          dom.pegGuide.textContent = dict.octFwdGuide;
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
        const enterTh = state.isFine ? 1.0 : 5.0;
        const exitTh = state.isFine ? 1.8 : 8.0;

        if (!isInGoal && absCents <= enterTh) {
          isInGoal = true;
          goalStartTime = now;
        } else if (isInGoal && absCents > exitTh) {
          isInGoal = false;
          goalStartTime = 0;
        }

        if (state.isCheckEnabled && isInGoal && !state.tunedStrings[targetIdx] && now - goalStartTime >= 500) {
          state.tunedStrings[targetIdx] = true;
        }

        if (mode === 'OVERTONE') {
          const h2 = detectSecondHarmonicCents(freq);
          if (h2 !== null) {
            smoothedInnerCents = smoothedInnerCents * 0.8 + h2 * 0.2;
            const hSign = smoothedInnerCents >= 0 ? '+' : '';
            const st = Math.abs(smoothedInnerCents) > 6 ? dict.overtoneBad : dict.overtoneGood;
            dom.subMetric.textContent = dict.overtoneLine(hSign, smoothedInnerCents.toFixed(1), st);
          }
        } else if (mode === 'OCTAVE') {
          dom.subMetric.textContent = dict.octStep1Hint;
        } else {
          dom.subMetric.textContent = '';
        }

        updateStringButtons(targetIdx);
        dom.note.textContent = target.name;
        setGoalClasses(isInGoal);
        dom.overBadge.classList.toggle('is-visible', !isInGoal && smoothedCents > enterTh);

        if (isInGoal) {
          dom.cents.textContent = state.isFine
            ? `${smoothedCents >= 0 ? '+' : ''}${smoothedCents.toFixed(1)} ¢`
            : 'OK (±0¢)';
          dom.freq.textContent = `${freq.toFixed(1)} Hz ${mode === 'HARM 12F' ? '[12F HARM]' : ''}`;
          dom.pegGuide.textContent = state.tunedStrings[targetIdx] ? dict.goalLocked : dict.goalOk;
        } else {
          const sign = smoothedCents >= 0 ? '+' : '';
          dom.cents.textContent = `${sign}${smoothedCents.toFixed(1)} ¢`;
          dom.freq.textContent = `${freq.toFixed(1)} / ${targetHz.toFixed(1)} Hz`;

          const dir = getPegDirectionSign(targetIdx);
          dom.pegGuide.textContent = smoothedCents < 0
            ? dict.lowGuide(dir === 1 ? '↺' : '↻')
            : dict.highGuide(dir === 1 ? '↻' : '↺');
        }
      }
    } else if (now - lastValidTime > 450) {
      isSignalActive = false;
      isInGoal = false;
      state.latestFreq = -1;
      dom.overBadge.classList.remove('is-visible');
      setGoalClasses(false);
      if (mode === 'OCTAVE') {
        dom.subMetric.textContent = state.octRefFreq !== null ? dict.octStep2Hint : dict.octStep1Hint;
      }
      updateStringButtons(null);
    }
  }

  tunerShell.classList.toggle('is-goal-bg', isSignalActive && isInGoal);
  drawStrobe(dt);
  requestAnimationFrame(loop);
}

/* --- Settings Persistence (localStorage) --- */

const STORAGE_KEY = 'stars_tuner_settings_v1';

function saveSettings() {
  try {
    const data = {
      lang: state.lang,
      tuningKey: state.tuningKey,
      offsetKey: state.offsetKey,
      funcMode: state.funcMode,
      scaleMm: state.scaleMm,
      isFine: state.isFine,
      headType: state.headType,
      isCheckEnabled: state.isCheckEnabled
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    // プライベートブラウズ等で保存不可の場合は無視
  }
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);

    if (saved.lang === 'ja' || saved.lang === 'en') state.lang = saved.lang;
    if (saved.tuningKey && TUNINGS[saved.tuningKey]) state.tuningKey = saved.tuningKey;
    if (saved.offsetKey && OFFSETS[saved.offsetKey]) state.offsetKey = saved.offsetKey;
    if (['TUNE', 'HARM 12F', 'OVERTONE', 'OCTAVE'].includes(saved.funcMode)) state.funcMode = saved.funcMode;
    if ([648, 628, 635].includes(saved.scaleMm)) state.scaleMm = saved.scaleMm;
    if (typeof saved.isFine === 'boolean') state.isFine = saved.isFine;
    if (saved.headType === '6-IN-LINE' || saved.headType === '3+3') state.headType = saved.headType;
    if (typeof saved.isCheckEnabled === 'boolean') state.isCheckEnabled = saved.isCheckEnabled;

    // UIへ反映
    dom.selTuning.value = state.tuningKey;
    dom.selScale.value = String(state.scaleMm);
    dom.btnMode.classList.toggle('is-fine', state.isFine);
    dom.btnMode.classList.toggle('is-active', !state.isFine);
    dom.btnHead.classList.toggle('is-active', state.headType === '3+3');
    dom.btnCheck.classList.toggle('is-active', state.isCheckEnabled);

    const isOct = state.funcMode === 'OCTAVE';
    dom.selScale.classList.toggle('is-hidden', !isOct);
    dom.btnOctRef.classList.toggle('is-hidden', !isOct);
  } catch (e) {
    // 読み込み失敗時はデフォルトのまま起動
  }
}

// 各設定変更時に自動保存をフック
[
  [dom.btnLang, 'click'],
  [dom.btnMode, 'click'],
  [dom.btnHead, 'click'],
  [dom.btnCheck, 'click'],
  [dom.selTuning, 'change'],
  [dom.selOffset, 'change'],
  [dom.selFunc, 'change'],
  [dom.selScale, 'change']
].forEach(([el, ev]) => el.addEventListener(ev, saveSettings));

// PWA Service Worker 登録
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Init
loadSettings();
renderStringsBar();
applyLanguage();
resizeCanvas();
requestAnimationFrame(loop);
