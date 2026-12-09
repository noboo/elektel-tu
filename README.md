# [ELEKI] ELEKTEL-TU

A browser-based circular strobe guitar tuner.  
Live Demo: https://noboo.github.io/elektel-tu/

[English](#english) | [日本語](#japanese)

---

<a id="english"></a>
## 🎸 English

**ELEKTEL-TU** is a responsive **Circular Strobe Guitar Tuner** built with pure HTML, CSS, and Vanilla JavaScript (Web Audio API).  
Designed with a **Color Universal Design (Neon Cyan × Neon Pink)** palette—avoiding green for high visibility across all color vision types—and styled as a 2-column hardware bench on desktop while staying compact and thumb-friendly on mobile.

### ✨ Key Features

- **Three Visualizer Modes (`WHEEL` / `STROBE` / `NEEDLE`)**
  - **`WHEEL` (Default)**: Dual concentric circular strobe rings with proportional rotation and inertia braking—locking in neon pink when in tune.
  - **`STROBE`**: 4-lane vertical vernier strobe bars (`1x LOW` / `2x MID` / `3x HIGH` / `4x VERNIER`) inspired by classic strobe pedals.
  - **`NEEDLE`**: Classic analog needle meter (`-50¢` to `+50¢`) with spring damping and secondary 2nd-harmonic tracking in `OVERTONE` mode.
- **STD / FINE (0.1¢) Mode**
  - **STD**: ±5.0¢ lock window for fast, stress-free everyday tuning.
  - **FINE (0.1¢)**: Parabolic-interpolated autocorrelation for **0.1¢** precision (±1.0¢ lock window), ideal for setups and intonation.
- **Over-Tune Warning (`OVER ⚠`)**
  - Alerts you to loosen and tune *up* to pitch when you overshoot, preventing nut/gear slack.
- **Manual String Lock (`🔒`)**
  - Tap any string on the monitor bar (or press keys `1`–`6`) to lock detection to that string.
- **Auto Language Detection (`EN / JP`)**
  - Defaults to English globally and switches to Japanese automatically for `ja` browser locales. Toggle anytime with the top-right `JP / EN` button.

---

### ⚙ GEEK Bench Settings

On desktop, all controls are organized in the right-hand hardware panel; on mobile, tap **`⚙ GEEK ▾`** in the header to expand them.

#### 1. `MODE` Dropdown (4 Operating Modes)
| Mode | Description |
| :--- | :--- |
| **`TUNE`** | Standard open-string tuning. |
| **`HARM 12F`** | Targets 1 octave higher for tuning with **12th-fret harmonics**. |
| **`OVERTONE`** | **String Wear / Inharmonicity Checker.** Tracks fundamental vs. 2nd harmonic drift via FFT. Drift exceeding ±6¢ while the fundamental is in tune indicates string wear. |
| **`OCTAVE`** | **Intonation & Saddle Offset Calculator (mm).** Memorize the 12F harmonic, then fret the 12th fret to see exact saddle adjustment distance in millimeters (`648mm (ST)` / `628mm (LP)` / `635mm (PRS)`). |

#### 2. `OFFSET` Dropdown (Sweetened / Micro-Offset Presets)
| Preset | 6E | 5A | 4D | 3G | 2B | 1E | Purpose |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`OFF`** | 0¢ | 0¢ | 0¢ | 0¢ | 0¢ | 0¢ | Standard Equal Temperament |
| **`GTR`** | -2.3¢ | -1.8¢ | -1.0¢ | -1.0¢ | -1.0¢ | -2.3¢ | Compensates for fretting sharpness |
| **`EVH`** | 0¢ | 0¢ | 0¢ | 0¢ | **-12.0¢** | 0¢ | Sweeter distorted major 3rds (G / D chords) |
| **`JT`** | -3.0¢ | -6.0¢ | -8.0¢ | -4.0¢ | -6.0¢ | -3.0¢ | Sweetened acoustic open chords |

#### 3. Other Controls & Shortcuts
- **`6-IN-LINE` / `3+3 HEAD`**: Flips peg rotation direction and arrow guides (`↺ / ↻`) for strings 3–1 on 3+3 headstocks.
- **`CHECK: ON / OFF`**: Optional checkmark (`✓`) after holding pitch for 0.5s.
- **Alternate Tunings Dropdown**: Includes `STD`, `DROP D`, `Eb (Half-Step Down)`, `OPEN G (Keith)`, `DADGAD (Page)`, `OPEN C (Page)`, `IRIS (Goo Goo Dolls)`, and `NAME (Goo Goo Dolls)`.
- **Keyboard Shortcuts**: `Space` (Toggle STD / FINE), `1`–`6` (Lock String 6E–1E), `M` (Switch `WHEEL` / `STROBE` / `NEEDLE`).

---

<a id="japanese"></a>
## 🎸 日本語（[エレキ] エレキテル-TU）

**ELEKTEL-TU（エレキテル-TU）** は、HTML・CSS・JavaScript（Web Audio API）のみで動作する、ブラウザ完結型の **エレキギター／アコギ用・円形ストロボチューナー** です。  
緑を使わない **ネオンシアン × ネオンピンク** の高コントラスト配色を採用し、PCでは左に大型メーター・右にコントローラーとテレメトリを配置した2カラム設計、スマホでは片手で操作しやすいコンパクト構成になっています。

### ✨ 主な特徴

- **3種類のメーター表示（`WHEEL` / `STROBE` / `NEEDLE`）**
  - **`WHEEL`（デフォルト）**: 外周・内周のデュアル円形ストロボメーター。音程が合うとネオンピンクに発光してピタッと静止します。
  - **`STROBE`**: Peterson StroboStomp風の4レーン縦型ストロボバー（`1x LOW` / `2x MID` / `3x HIGH` / `4x VERNIER`）。
  - **`NEEDLE`**: 一般的なアナログ針メーター（`-50¢`〜`+50¢`）。`弦劣化`モードでは2倍音の位置も同時にドット表示します。
- **STD / 精密 (0.1¢) モード切替**
  - **STD**: ±5.0¢の吸い付きでサッと合わせられる普段使いモード。
  - **精密 (0.1¢)**: パラボラ補間による **0.1¢単位** の高精度モード（±1.0¢）。追い込みやオクターブ調整に最適です。
- **行き過ぎ警告 (`OVER ⚠`) & 手動弦ロック (`🔒`)**
  - 行き過ぎ時は「緩めて巻き上げ」を表示。下部の6弦ボタン（またはキーボード `1`〜`6`）で特定の弦に判定を固定できます。
- **日英自動切替 (`EN / JP`)**
  - 日本語環境のブラウザでは自動で日本語、海外からのアクセスでは自動で英語になります。

---

### ⚙ コア設定（GEEK ベンチ設定）

PCでは右パネルに常時表示され、スマホでは右上の **`⚙ コア設定 ▾`** から開閉できます。

#### 1. `モード`（ドロップダウン）
| モード | 機能・用途 |
| :--- | :--- |
| **`通常`** | 通常の開放弦チューニング。 |
| **`12F倍音`** | 12フレット・ハーモニクス（1オクターブ上）専用のチューニング。 |
| **`弦劣化`** | **2倍音チェッカー。** 基音と2倍音のズレを独立監視し、ズレが ±6¢ を超えると弦劣化の目安を表示します。 |
| **`オクターブ`** | **オクターブ調整＆サドル移動mm計算。** ① 12Fハーモニクスを記憶させ、② 12F実音を弾くだけでサドルを前後に何ミリ動かすべきか自動計算します（`648mm (ST)` / `628mm (LP)` / `635mm (PRS)` 対応）。 |

#### 2. `補正`（ドロップダウン：響き優先のマイクロオフセット）
| プリセット | 6E | 5A | 4D | 3G | 2B | 1E | 特徴 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`OFF`** | 0¢ | 0¢ | 0¢ | 0¢ | 0¢ | 0¢ | 標準の平均律 |
| **`GTR`** | -2.3¢ | -1.8¢ | -1.0¢ | -1.0¢ | -1.0¢ | -2.3¢ | 押弦時のシャープ分をあらかじめ逃がす万能補正 |
| **`EVH`** | 0¢ | 0¢ | 0¢ | 0¢ | **-12.0¢** | 0¢ | 歪みコード（特にG・D）の濁りを消す2弦下げ |
| **`JT`** | -3.0¢ | -6.0¢ | -8.0¢ | -4.0¢ | -6.0¢ | -3.0¢ | アコギのローコードが澄んで響く補正 |

---

### 🛠 Tech Stack
- Pure HTML5 / CSS3 / Vanilla JavaScript (Zero dependencies)
- Web Audio API (`AnalyserNode` with FFT 8192 + Parabolic-interpolated Autocorrelation)
- HTML5 Canvas 2D (Retina / HiDPI support)
