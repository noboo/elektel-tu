const STRINGS = [
  { name: '6E', freq: 82.41 },
  { name: '5A', freq: 110.00 },
  { name: '4D', freq: 146.83 },
  { name: '3G', freq: 196.00 },
  { name: '2B', freq: 246.94 },
  { name: '1E', freq: 329.63 }
];

const LAMP_COUNT = 15;

const metersEl = document.getElementById('meters');
const statusEl = document.getElementById('tuner-status');
const startBtn = document.getElementById('tuner-start-btn');

// 6本の縦メーターを生成
STRINGS.forEach((s, idx) => {
  const col = document.createElement('div');
  col.className = 'string-col';
  col.id = `col-${idx}`;

  const label = document.createElement('div');
  label.className = 'string-label';
  label.textContent = s.name;
  col.appendChild(label);

  for (let i = 0; i < LAMP_COUNT; i++) {
    const lamp = document.createElement('div');
    lamp.className = 'lamp';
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

  document.querySelectorAll('.lamp').forEach((l) => {
    l.className = 'lamp';
  });
  document.querySelectorAll('.string-col').forEach((c) => {
    c.classList.remove('active');
  });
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
    const score = Math.max(0, Math.round(LAMP_COUNT * (1 - absCents / 40)));

    document.getElementById(`col-${closestIdx}`).classList.add('active');

    if (absCents <= 3) {
      statusEl.textContent = `★ ${target.name} 合格！（ピッタリ）`;
      statusEl.classList.add('is-goal');
    } else if (cents < 0) {
      statusEl.textContent = `${target.name} : 低い（もっと締める）`;
    } else {
      statusEl.textContent = `${target.name} : 高い（緩める）`;
    }

    for (let i = 0; i < score; i++) {
      const lamp = document.getElementById(`lamp-${closestIdx}-${i}`);
      if (i === LAMP_COUNT - 1) lamp.classList.add('on-goal');
      else if (i >= 10) lamp.classList.add('on-high');
      else if (i >= 5) lamp.classList.add('on-mid');
      else lamp.classList.add('on-low');
    }
  }

  requestAnimationFrame(updatePitch);
}