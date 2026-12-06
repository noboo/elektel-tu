# [ELEKI] ELEKTEL-TU

A browser-based circular strobe guitar tuner.  
**Live Demo:** https://noboo.github.io/elektel-tu/

[English](#english) | [日本語](#japanese)

---

<a id="english"></a>
## 🎸 English

**ELEKTEL-TU** is a responsive **Circular Strobe Guitar Tuner** built with pure HTML, CSS, and Vanilla JavaScript (Web Audio API).  
Designed with a **Color Universal Design (Neon Cyan × Neon Pink)** palette—avoiding green for high visibility across all color vision types—and packed with guitar tech / repair features hidden cleanly inside a collapsible **GEEK** drawer.

### ✨ Key Features

- **Dual Circular Strobe Meter**
  - Smooth proportional rotation with inertia braking: rotates faster when further out of tune, slows down naturally as you approach pitch, reverses when sharp, and locks in neon pink with a subtle full-screen background glow when in tune.
- **STD / FINE (0.1¢) Mode**
  - **STD**: ±5.0¢ lock window for fast, stress-free everyday tuning.
  - **FINE (0.1¢)**: Parabolic-interpolated autocorrelation for **0.1¢** precision (±1.0¢ lock window), ideal for setups and intonation.
- **Over-Tune Warning (`OVER ⚠`)**
  - Alerts you to loosen and tune *up* to pitch when you overshoot, preventing nut/gear slack.
- **Manual String Lock (`🔒`)**
  - Tap any string on the bottom bar to lock detection to that string (essential for alternate tunings with unison strings like *IRIS*). Tap again to return to auto-detect.
- **Auto Language Detection (`EN / JP`)**
  - Defaults to English globally and switches to Japanese automatically for `ja` browser locales. Toggle anytime with the top-right `JP / EN` button.

---

### ⚙ GEEK Menu (Collapsible Tech Tools)

Click **`⚙ GEEK ▾`** in the header to reveal advanced features organized in 3 rows. Active non-default settings are summarized in the header status pill even when the drawer is closed, and specialized modes/offsets highlight in neon pink.

#### 1. `MODE` Dropdown (4 Operating Modes)
| Mode | Description |
| :--- | :--- |
| **`TUNE`** | Standard open-string tuning. |
| **`HARM 12F`** | Targets 1 octave higher for tuning with **12th-fret harmonics**. |
| **`OVERTONE`** | **String Wear / Inharmonicity Checker.** Outer ring tracks the fundamental; inner ring tracks the 2nd harmonic via FFT. If the outer ring stops in pink while the inner ring keeps drifting, the string may be worn. |
| **`OCTAVE`** | **Intonation & Saddle Offset Calculator (mm).** Memorize the 12F harmonic, then fret the 12th fret to see exact saddle adjustment distance in millimeters (`648mm (ST)` / `628mm (LP)` / `635mm (PRS)`). |

#### 2. `OFFSET` Dropdown (Sweetened / Micro-Offset Presets)
| Preset | 6E | 5A | 4D | 3G | 2B | 1E | Purpose |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`OFF`** | 0¢ | 0¢ | 0¢ | 0¢ | 0¢ | 0¢ | Standard Equal Temperament |
| **`GTR`** | -2.3¢ | -1.8¢ | -1.0¢ | -1.0¢ | -1.0¢ | -2.3¢ | Compensates for fretting sharpness |
| **`EVH`** | 0¢ | 0¢ | 0¢ | 0¢ | **-12.0¢** | 0¢ | Sweeter distorted major 3rds (G / D chords) |
| **`JT`** | -3.0¢ | -6.0¢ | -8.0¢ | -4.0¢ | -6.0¢ | -3.0¢ | Sweetened acoustic open chords |

#### 3. Other Controls
- **`6-IN-LINE` / `3+3 HEAD`**: Flips peg rotation direction and arrow guides (`↺ / ↻`) for strings 3–1 on 3+3 headstocks.
- **`CHECK: ON / OFF`**: Optional checkmark (`✓`) after holding pitch for 0.5s. Default is `OFF` so neck tension shifts don't leave false checkmarks.
- **Alternate Tunings Dropdown**: Includes `STD`, `DROP D`, `Eb (Half-Step Down)`, `OPEN G (Keith)`, `DADGAD (Page)`, `OPEN C (Page)`, `IRIS (Goo Goo Dolls)`, and `NAME (Goo Goo Dolls)`.

---

### 🔧 How to Use Intonation Mode (`OCTAVE`)
1. Open **`⚙ GEEK ▾`** and select **`MODE: OCTAVE`**.
2. Select your guitar's scale length from the pink dropdown next to it (`648mm (ST)` / `628mm (LP)` / `635mm (PRS)`).
3. **Step ①**: Play the **12th-fret harmonic** and tap **`① MEMORIZE 12F HARMONIC`** at the bottom of the scope.
4. **Step ②**: Fret the **12th fret** normally. The inner ring and center readout will display the exact direction and distance in millimeters (e.g. `MOVE SADDLE BACK +1.25 mm`).
5. Tap the bottom button again to reset for the next string.

---

<a id="japanese"></a>
## 🎸 日本語（[エレキ] エレキテル-TU）

**ELEKTEL-TU（エレキテル-TU）** は、HTML・CSS・JavaScript（Web Audio API）のみで動作する、ブラウザ完結型の **エレキギター／アコギ用・円形ストロボチューナー** です。  
緑を使わない **ネオンシアン × ネオンピンク** の高コントラスト配色を採用し、普段はシンプルに、リペアや変則チューニングで遊びたい時だけ **`⚙ コア設定`** を開いて使える設計になっています。

### ✨ 主な特徴

- **デュアル円形ストロボメーター**
  - 音程のズレに比例して回転し、近づくほど自然に減速。行き過ぎると逆回転し、合うとネオンピンクに発光して画面全体がじわっと染まります。音が途切れると慣性ブレーキでスッと静止します。
- **STD / 精密 (0.1¢) モード切替**
  - **STD**: ±5.0¢の吸い付きでサッと合わせられる普段使いモード。
  - **精密 (0.1¢)**: パラボラ補間による **0.1¢単位** の高精度モード（±1.0¢）。追い込みやオクターブ調整に最適です。
- **行き過ぎ警告 (`OVER ⚠`)**
  - 目標音程を通り越すと「緩めて巻き上げ」の警告を表示し、ペグの遊びによるチューニング狂いを防ぎます。
- **手動弦ロック (`🔒`)**
  - 下部の6弦ボタンをタップすると、その弦に判定を固定できます（`IRIS` など同じ音が並ぶ変則チューニングで便利です）。再タップで自動判定に戻ります。
- **日英自動切替 (`EN / JP`)**
  - 日本語環境のブラウザでは自動で日本語、海外からのアクセスでは自動で英語になります。右上のボタンでいつでも切り替え可能です。

---

### ⚙ コア設定（アコーディオンメニュー）

画面右上の **`⚙ コア設定 ▾`** を押すと、3段構成の詳細設定が開きます。メニューを閉じている間も、標準以外の設定がONになっていれば上部に小さく表示され、特殊なモードや補正（`弦劣化`・`オクターブ`・`EVH`・`JT`）はドロップダウンがネオンピンクに光ります。

#### 1. `モード`（ドロップダウン）
| モード | 機能・用途 |
| :--- | :--- |
| **`通常`** | 通常の開放弦チューニング。 |
| **`12F倍音`** | 12フレット・ハーモニクス（1オクターブ上）専用のチューニング。 |
| **`弦劣化`** | **2倍音チェッカー。** 外周リングで基音、内周リングで2倍音のズレを独立監視します。基音がピンクで止まっているのに内周が回り続ける場合、弦の劣化（インハーモニシティ）の目安になります。 |
| **`オクターブ`** | **オクターブ調整＆サドル移動mm計算。** 12Fハーモニクスを記憶させ、12F実音を弾くだけでブリッジサドルを前後に何ミリ動かすべきか自動計算します（`648mm (ST)` / `628mm (LP)` / `635mm (PRS)` 対応）。 |

#### 2. `補正`（ドロップダウン：響き優先のマイクロオフセット）
| プリセット | 6E | 5A | 4D | 3G | 2B | 1E | 特徴 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`OFF`** | 0¢ | 0¢ | 0¢ | 0¢ | 0¢ | 0¢ | 標準の平均律 |
| **`GTR`** | -2.3¢ | -1.8¢ | -1.0¢ | -1.0¢ | -1.0¢ | -2.3¢ | 押弦時のシャープ分をあらかじめ逃がす万能補正 |
| **`EVH`** | 0¢ | 0¢ | 0¢ | 0¢ | **-12.0¢** | 0¢ | 歪みコード（特にG・D）の濁りを消す2弦下げ |
| **`JT`** | -3.0¢ | -6.0¢ | -8.0¢ | -4.0¢ | -6.0¢ | -3.0¢ | アコギのローコードが澄んで響く補正 |

#### 3. その他の設定
- **`6連ペグ` / `3+3ペグ`**: 3+3ヘッド選択時、3〜1弦のストロボ回転方向とペグ矢印（`↺ / ↻`）を自動反転します。
- **`完了✓: ON / OFF`**: 0.5秒キープで完了チェック（✓）を付ける機能。他弦のテンション変化によるズレを考慮し、デフォルトは `OFF` になっています。
- **変則チューニング**: `STD`、`DROP D`、`Eb (半音下げ)`、`OPEN G (Keith)`、`DADGAD (Page)`、`OPEN C (Page)`、`IRIS (Goo Goo Dolls)`、`NAME (Goo Goo Dolls)` を収録。

---

### 🔧 オクターブ調整モードの使い方
1. **`⚙ コア設定 ▾`** を開き、モードを **`オクターブ`** に選ぶ。
2. 右隣にピンク色で出現するスケール長ドロップダウンから、ギターのスケール（`648mm (ST)` / `628mm (LP)` / `635mm (PRS)`）を選ぶ。
3. **① 記憶**: **12Fハーモニクス** を鳴らしながら、画面下の **`① 12Fハーモニクスを記憶`** を押す。
4. **② 比較**: そのまま **12フレットを押さえて弾く（12F実音）** と、内周リングの回転とともに **「サドルを後ろへ +1.25 mm」** のように移動方向とミリ数が表示されます。
5. 次の弦へ移るときは、下のボタンをもう一度押してリセットします。

---

### 🛠 Tech Stack
- Pure HTML5 / CSS3 / Vanilla JavaScript (No external libraries)
- Web Audio API (`AnalyserNode` with FFT 8192 + Parabolic-interpolated Autocorrelation)
- HTML5 Canvas 2D (Retina / HiDPI support)
