/* =========================================================
   [ELEKI] ELEKTEL-TU // CIRCULAR STROBE TUNER
   Modes: WHEEL (Circular) | STROBE (4-Lane) | NEEDLE (Analog)
   ========================================================= */
(() => {
  'use strict';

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
      highGuide: (a) => `${a} 高い（緩めて巻き上げ）`,
      benchGuides: {
        TUNE: '<strong>WHEEL</strong>: 外周・内周の2重ストロボが静止すると合致。<br><strong>STROBE</strong>: 4レーン縦ストロボ（上＝シャープ / 下＝フラット）。<br><strong>NEEDLE</strong>: 定番のアナログ針メーター。<br>ショートカット: <strong>[Space]</strong> STD/精密切替 · <strong>[1-6]</strong> 弦ロック',
        'HARM 12F': '<strong>12F倍音モード</strong>: 1オクターブ上の12フレット・ハーモニクス専用ターゲット周波数で計測します。',
        OVERTONE: '<strong>弦劣化チェッカー (2倍音監視)</strong>: 基音が合っているのに<span class="pink-hi">2倍音ズレが ±6¢ 以上</span>開く場合、弦の寿命（インハーモニシティ）の目安です。',
        OCTAVE: '<strong>オクターブ調整＆サドル移動mm計算</strong>:<br>① 12Fハーモニクスを鳴らし <span class="pink-hi">① 記憶</span> を押す。<br>② 12Fを押さえて弾くとサドル移動距離（mm）を表示します。'
      }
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
      highGuide: (a) => `${a} SHARP (Loosen & tune up)`,
      benchGuides: {
        TUNE: '<strong>WHEEL</strong>: Dual concentric strobe rings lock in pink when in tune.<br><strong>STROBE</strong>: 4-lane vertical vernier strobe bars.<br><strong>NEEDLE</strong>: Classic analog needle meter.<br>Shortcuts: <strong>[Space]</strong> STD/FINE · <strong>[1-6]</strong> Lock String',
        'HARM 12F': '<strong>12F HARMONIC MODE</strong>: Targets 1 octave higher for tuning via 12th-fret harmonics.',
        OVERTONE: '<strong>INHARMONICITY CHECKER</strong>: Monitors 2nd harmonic drift via FFT. Drift over <span class="pink-hi">±6¢</span> while fundamental is in tune indicates string wear.',
        OCTAVE: '<strong>INTONATION &amp; SADDLE CALCULATOR</strong>:<br>① Play 12F harmonic &amp; tap <span class="pink-hi">① MEMORIZE</span>.<br>② Fret 12th fret to see exact saddle offset in mm.'
      }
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
  const tunerShell = $('app');
  const canvas = $('strobe-canvas');
  const ctx = canvas.getContext('2d');

  const dom = {
    led: $('status-led'),
    stateBadge: $('state-badge'),
    statusPill: $('status-pill'),
    startBtn: $('start-btn'),
    selTuning: $('sel-tuning'),
    selFunc: $('sel-func'),
    selOffset: $('sel-offset'),
    selScale: $('sel-scale'),
    btnHead: $('btn-head'),
    btnMode: $('btn-mode'),
    btnModeStage: $('btn-mode-stage'),
    btnCheck: $('btn-check'),
    btnOctRef: $('btn-oct-ref'),
    btnProToggle: $('btn-pro-toggle'),
    btnLang: $('btn-lang'),
    proDrawer: $('pro-drawer'),
    stringsBar: $('strings-bar'),
    scopeCenter: $('scope-center'),
    note: $('note-display'),
    cents: $('cents-display'),
    freq: $('freq-display'),
    subMetric: $('sub-metric'),
    pegGuide: $('peg-guide'),
    overBadge: $('over-badge'),
    teleNote: $('tele-note'),
    teleHz: $('tele-hz'),
    teleCents: $('tele-cents'),
    teleTargetHz: $('tele-target-hz'),
    teleMetric: $('tele-metric'),
    lblTuningTag: $('lbl-tuning-tag'),
    benchGuideText: $('bench-guide-text')
  };

  // App State
  const state = {
    lang: (navigator.language || '').toLowerCase().startsWith('ja') ? 'ja' : 'en',
    vizMode: 'wheel', // 'wheel' | 'strobe' | 'needle'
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

  // Audio & Visualizer Physics State
  let audioCtx = null;
  let analyser = null;
  let timeBuf = null;
  let freqBuf = null;

  const freqHistory = [];
  let lastValidTime = 0;
  let lastTargetIdx = null;
  let smoothedCents = 0;
  let smoothedInnerCents = 0;
  let needleCents = 0;
  let isInGoal = false;
  let goalStartTime = 0;
  let isSignalActive = false;
  let isMicLive = false;

  let outerAngle = 0;
  let innerAngle = 0;
  let outerVelocity = 0;
  let innerVelocity = 0;
  const strobePhase = [0, 0, 0, 0];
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

  /* --- UI & Language Updates --- */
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
    dom.lblTuningTag.textContent = tags.length ? tags.join(' · ') : 'STD';

    dom.selOffset.classList.toggle('is-changed', state.offsetKey === 'EVH' || state.offsetKey === 'JT');
    dom.selFunc.classList.toggle('is-changed', state.funcMode === 'OVERTONE' || state.funcMode === 'OCTAVE');
    dom.benchGuideText.innerHTML = t().benchGuides[state.funcMode];
  }

  function syncModeButtons() {
    const label = state.isFine ? t().modeFine : t().modeRough;
    [dom.btnMode, dom.btnModeStage].forEach((btn) => {
      btn.textContent = label;
      btn.classList.toggle('is-fine', state.isFine);
      btn.classList.toggle('is-active', !state.isFine);
    });
  }

  function applyLanguage() {
    const dict = t();
    document.documentElement.lang = state.lang;
    dom.btnLang.textContent = dict.langBtn;

    const isOpen = !dom.proDrawer.classList.contains('is-mobile-collapsed');
    dom.btnProToggle.textContent = isOpen ? dict.geekOpen : dict.geekClosed;

    syncModeButtons();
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

  function setVisualizerMode(viz) {
    state.vizMode = viz;
    document.querySelectorAll('.mode-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.viz === viz);
    });
    const isWheel = viz === 'wheel';
    dom.scopeCenter.classList.toggle('is-wheel-hud', isWheel);
    dom.scopeCenter.classList.toggle('is-bar-hud', !isWheel);
  }

  /* --- Events --- */
  Object.entries(TUNINGS).forEach(([value, { label }]) => {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = label;
    dom.selTuning.appendChild(opt);
  });

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => setVisualizerMode(btn.dataset.viz));
  });

  dom.btnLang.addEventListener('click', () => {
    state.lang = state.lang === 'ja' ? 'en' : 'ja';
    applyLanguage();
  });

  dom.btnProToggle.addEventListener('click', () => {
    const isOpen = !dom.proDrawer.classList.toggle('is-mobile-collapsed');
    dom.btnProToggle.textContent = isOpen ? t().geekOpen : t().geekClosed;
    dom.btnProToggle.classList.toggle('is-active', isOpen);
    dom.btnProToggle.setAttribute('aria-expanded', String(isOpen));
    resizeCanvas();
  });

  function togglePrecisionMode() {
    state.isFine = !state.isFine;
    resetTracking();
    applyLanguage();
  }
  dom.btnMode.addEventListener('click', togglePrecisionMode);
  dom.btnModeStage.addEventListener('click', togglePrecisionMode);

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

  // Keyboard shortcuts for desktop bench
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return;
    if (e.code === 'Space') {
      e.preventDefault();
      togglePrecisionMode();
    } else if (e.key >= '1' && e.key <= '6') {
      const idx = 6 - Number(e.key);
      state.lockedIdx = state.lockedIdx === idx ? null : idx;
      resetTracking();
      updateStringButtons();
    } else if (e.key.toLowerCase() === 'm') {
      const order = ['wheel', 'strobe', 'needle'];
      setVisualizerMode(order[(order.indexOf(state.vizMode) + 1) % order.length]);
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

      isMicLive = true;
      dom.startBtn.classList.add('is-hidden');
      dom.led.classList.add('active');
      dom.stateBadge.textContent = 'LIVE';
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

  /* --- Canvas Renderers (WHEEL / STROBE / NEEDLE) --- */
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);

  // 1. WHEEL: Dual Circular Strobe
  function drawWheel(dt, w, h) {
    const cx = w / 2;
    const cy = h / 2 - 8;
    const baseR = Math.min(w, h - 24) * 0.42;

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

    // Outer Guide Ring + Fine Vernier Ticks
    ctx.beginPath();
    ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
    ctx.strokeStyle = isOuterGoal ? 'rgba(255, 42, 133, 0.35)' : 'rgba(56, 189, 248, 0.2)';
    ctx.lineWidth = 1.5;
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
      ctx.lineWidth = Math.max(14, baseR * 0.135);
      if (isSignalActive || isOctLocked) {
        ctx.shadowColor = activeColor;
        ctx.shadowBlur = isOuterGoal ? 24 : 12;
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
        ctx.shadowBlur = 14;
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
    ctx.fillStyle = isInGoal ? '#ff2a85' : 'rgba(255, 42, 133, 0.6)';
    if (isInGoal) {
      ctx.shadowColor = '#ff2a85';
      ctx.shadowBlur = 18;
    }
    ctx.fill();
    ctx.restore();
  }

  // 2. STROBE: 4-Lane Peterson-Style Vertical Strobe Bars
  function drawVerticalStrobe(dt, w, h) {
    const mode = state.funcMode;
    const isOctLocked = mode === 'OCTAVE' && state.octRefFreq !== null;
    const activeCents = isOctLocked ? smoothedInnerCents : smoothedCents;
    const stopZone = state.isFine ? 0.4 : 1.5;

    const lanes = 4;
    const padX = Math.max(14, w * 0.06);
    const gap = Math.max(10, w * 0.025);
    const laneW = (w - padX * 2 - gap * (lanes - 1)) / lanes;
    const topY = 128;
    const botY = h - 38;
    const laneH = Math.max(80, botY - topY);
    const segH = 36;

    const laneLabels = mode === 'OVERTONE'
      ? ['1x FUND', '2x HARM', '1x FINE', '2x FINE']
      : ['1x LOW', '2x MID', '3x HIGH', '4x VERNIER'];
    const mults = [0.7, 1.2, 1.8, 2.6];

    for (let i = 0; i < lanes; i++) {
      const x = padX + i * (laneW + gap);
      const isHarmLane = mode === 'OVERTONE' && (i === 1 || i === 3);
      const laneCents = isHarmLane ? smoothedInnerCents : activeCents;
      const laneGoal = isHarmLane
        ? (isSignalActive && Math.abs(smoothedInnerCents) <= (state.isFine ? 1.5 : 3.0))
        : isInGoal;

      let vel = 0;
      if (isSignalActive && Math.abs(laneCents) > stopZone) {
        // Sharp (+cents) scrolls upward (-Y), Flat (-cents) scrolls downward (+Y)
        vel = -Math.sign(laneCents) * Math.min(1, Math.abs(laneCents) / 50) * 160 * mults[i];
      }
      strobePhase[i] = (strobePhase[i] + vel * dt + segH * 100) % segH;

      // Lane Frame
      ctx.fillStyle = 'rgba(11, 16, 24, 0.72)';
      ctx.fillRect(x, topY, laneW, laneH);
      ctx.strokeStyle = laneGoal ? 'rgba(255, 42, 133, 0.55)' : 'rgba(56, 189, 248, 0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, topY, laneW, laneH);

      // Clipped Strobe Segments
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 1, topY + 1, laneW - 2, laneH - 2);
      ctx.clip();

      const segColor = laneGoal ? '#ff2a85' : '#38bdf8';
      ctx.fillStyle = isSignalActive ? segColor : 'rgba(56, 189, 248, 0.16)';
      if (isSignalActive && laneGoal) {
        ctx.shadowColor = '#ff2a85';
        ctx.shadowBlur = 14;
      }

      for (let y = topY - segH + strobePhase[i]; y < botY; y += segH) {
        ctx.fillRect(x + 3, y, laneW - 6, segH * 0.5);
      }
      ctx.restore();

      // Lane Footer Label
      ctx.fillStyle = '#7b8fa8';
      ctx.font = '700 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(laneLabels[i], x + laneW / 2, botY - 6);
    }

    // Center Zero-Reference Line across all lanes
    const midY = topY + laneH / 2;
    ctx.save();
    ctx.strokeStyle = isInGoal ? '#ff2a85' : 'rgba(255, 42, 133, 0.65)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(padX - 6, midY);
    ctx.lineTo(w - padX + 6, midY);
    ctx.stroke();
    ctx.restore();
    ctx.textAlign = 'left';
  }

  // 3. NEEDLE: Classic Analog Tuner Meter
  function drawNeedleMeter(dt, w, h) {
    const mode = state.funcMode;
    const isOctLocked = mode === 'OCTAVE' && state.octRefFreq !== null;
    const targetCents = isSignalActive ? (isOctLocked ? smoothedInnerCents : smoothedCents) : 0;

    // Smooth spring-like needle damping
    needleCents += (targetCents - needleCents) * Math.min(1, dt * (isSignalActive ? 14 : 6));
    const clamped = Math.max(-50, Math.min(50, needleCents));

    const pivotX = w / 2;
    const pivotY = h - 46;
    const radius = Math.min(w * 0.44, h - 175);
    const maxAngle = Math.PI * 0.34; // ±61 degrees sweep

    // Outer Arc Track
    ctx.save();
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, radius, -Math.PI / 2 - maxAngle, -Math.PI / 2 + maxAngle);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Scale Ticks (-50¢ to +50¢)
    ctx.textAlign = 'center';
    ctx.font = '700 10px ui-monospace, monospace';
    for (let c = -50; c <= 50; c += 5) {
      const ang = -Math.PI / 2 + (c / 50) * maxAngle;
      const isMajor = c % 10 === 0;
      const isZero = c === 0;
      const innerTick = radius - (isZero ? 18 : isMajor ? 13 : 7);
      const outerTick = radius + (isZero ? 6 : 2);

      ctx.beginPath();
      ctx.moveTo(pivotX + Math.cos(ang) * innerTick, pivotY + Math.sin(ang) * innerTick);
      ctx.lineTo(pivotX + Math.cos(ang) * outerTick, pivotY + Math.sin(ang) * outerTick);
      ctx.strokeStyle = isZero ? '#ff2a85' : (isMajor ? '#38bdf8' : 'rgba(123, 143, 168, 0.45)');
      ctx.lineWidth = isZero ? 3 : (isMajor ? 2 : 1);
      ctx.stroke();

      if (isMajor) {
        const labelR = radius + 16;
        ctx.fillStyle = isZero ? '#ff2a85' : '#7b8fa8';
        ctx.fillText(c === 0 ? '0' : (c > 0 ? `+${c}` : `${c}`), pivotX + Math.cos(ang) * labelR, pivotY + Math.sin(ang) * labelR + 3);
      }
    }

    // Secondary 2nd-Harmonic Marker in OVERTONE mode
    if (mode === 'OVERTONE' && isSignalActive) {
      const h2Clamped = Math.max(-50, Math.min(50, smoothedInnerCents));
      const h2Ang = -Math.PI / 2 + (h2Clamped / 50) * maxAngle;
      ctx.beginPath();
      ctx.arc(pivotX + Math.cos(h2Ang) * (radius - 22), pivotY + Math.sin(h2Ang) * (radius - 22), 5, 0, Math.PI * 2);
      ctx.fillStyle = Math.abs(smoothedInnerCents) > 6 ? '#ff2a85' : '#38bdf8';
      ctx.fill();
    }

    // Main Pointer Needle
    const needleAng = -Math.PI / 2 + (clamped / 50) * maxAngle;
    const needleColor = isInGoal ? '#ff2a85' : (isSignalActive ? '#38bdf8' : '#7b8fa8');
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(pivotX + Math.cos(needleAng) * (radius - 4), pivotY + Math.sin(needleAng) * (radius - 4));
    ctx.strokeStyle = needleColor;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    if (isSignalActive) {
      ctx.shadowColor = needleColor;
      ctx.shadowBlur = isInGoal ? 22 : 12;
    }
    ctx.stroke();

    // Pivot Hub
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#0b1018';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = needleColor;
    ctx.stroke();
    ctx.restore();
    ctx.textAlign = 'left';
  }

  /* --- Main Loop --- */
  function setGoalClasses(active) {
    dom.note.classList.toggle('is-goal', active);
    dom.cents.classList.toggle('is-goal', active);
    dom.pegGuide.classList.toggle('is-goal', active);
    dom.teleNote.classList.toggle('is-goal', active);
    dom.teleCents.classList.toggle('is-goal', active);
    dom.stateBadge.classList.toggle('is-goal', active);
    dom.led.classList.toggle('goal', active);
    tunerShell.classList.toggle('is-goal-bg', active);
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
          dom.teleNote.textContent = target.name;
          setGoalClasses(isInGoal);
          dom.overBadge.classList.remove('is-visible');
          dom.stateBadge.textContent = isInGoal ? 'OCTAVE OK' : 'OCTAVE MEAS';

          const sign = smoothedInnerCents >= 0 ? '+' : '';
          const centsStr = `${sign}${smoothedInnerCents.toFixed(1)} ¢`;
          dom.cents.textContent = centsStr;
          dom.teleCents.textContent = centsStr;
          dom.freq.textContent = dict.octFreqLine(freq.toFixed(1), state.octRefFreq.toFixed(1));
          dom.teleHz.textContent = `${freq.toFixed(1)} Hz`;
          dom.teleTargetHz.textContent = `REF ${state.octRefFreq.toFixed(1)} Hz`;

          if (isInGoal) {
            dom.subMetric.textContent = dict.octPerfect;
            dom.pegGuide.textContent = dict.octDone;
            dom.teleMetric.textContent = '±0.00 mm';
          } else if (mm > 0) {
            dom.subMetric.textContent = dict.octBack(mm.toFixed(2));
            dom.pegGuide.textContent = dict.octBackGuide;
            dom.teleMetric.textContent = `BACK +${mm.toFixed(2)} mm`;
          } else {
            dom.subMetric.textContent = dict.octFwd(mm.toFixed(2));
            dom.pegGuide.textContent = dict.octFwdGuide;
            dom.teleMetric.textContent = `FWD ${mm.toFixed(2)} mm`;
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
              dom.teleMetric.textContent = `2H ${hSign}${smoothedInnerCents.toFixed(1)}¢`;
            }
          } else if (mode === 'OCTAVE') {
            dom.subMetric.textContent = dict.octStep1Hint;
            dom.teleMetric.textContent = `${state.scaleMm}mm`;
          } else {
            dom.subMetric.textContent = '';
            dom.teleMetric.textContent = state.isFine ? '0.1¢ MODE' : 'STD MODE';
          }

          updateStringButtons(targetIdx);
          dom.note.textContent = target.name;
          dom.teleNote.textContent = target.name;
          setGoalClasses(isInGoal);
          dom.stateBadge.textContent = isInGoal ? 'IN TUNE' : `TRACK ${target.name}`;
          dom.overBadge.classList.toggle('is-visible', !isInGoal && smoothedCents > enterTh);

          const sign = smoothedCents >= 0 ? '+' : '';
          const centsStr = `${sign}${smoothedCents.toFixed(1)} ¢`;
          dom.teleHz.textContent = `${freq.toFixed(1)} Hz`;
          dom.teleCents.textContent = centsStr;
          dom.teleTargetHz.textContent = `TGT ${targetHz.toFixed(1)} Hz`;

          if (isInGoal) {
            dom.cents.textContent = state.isFine ? centsStr : 'OK (±0¢)';
            dom.freq.textContent = `${freq.toFixed(1)} Hz ${mode === 'HARM 12F' ? '[12F HARM]' : ''}`;
            dom.pegGuide.textContent = state.tunedStrings[targetIdx] ? dict.goalLocked : dict.goalOk;
          } else {
            dom.cents.textContent = centsStr;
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
        dom.stateBadge.textContent = isMicLive ? 'IDLE' : 'STANDBY';
        if (mode === 'OCTAVE') {
          dom.subMetric.textContent = state.octRefFreq !== null ? dict.octStep2Hint : dict.octStep1Hint;
        }
        updateStringButtons(null);
      }
    }

    // Render Active Visualizer
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    if (state.vizMode === 'wheel') drawWheel(dt, w, h);
    else if (state.vizMode === 'strobe') drawVerticalStrobe(dt, w, h);
    else drawNeedleMeter(dt, w, h);

    requestAnimationFrame(loop);
  }

  // Init
  renderStringsBar();
  applyLanguage();
  setVisualizerMode('wheel');
  resizeCanvas();
  requestAnimationFrame(loop);
})();
