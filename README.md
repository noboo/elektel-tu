# [ELEKI] ELEKTEL-TU

A browser-based circular strobe guitar tuner.  
**Live Demo:** https://noboo.github.io/elektel-tu/

[English](#english) | [日本語](#japanese)

---

<a id="english"></a>
## 🎸 English

**ELEKTEL-TU** is a browser-based **Circular Strobe Guitar Tuner** built with pure HTML, CSS, and Vanilla JavaScript (Web Audio API).  
Designed with a **Color Universal Design (Neon Cyan × Neon Pink)** palette—avoiding green for high visibility across all color vision types—it features a 2-column hardware bench layout on desktop and a compact, one-handed interface on mobile.

---

### 📖 User Manual: Where to Look & How It Works

#### 1. Reading the Visualizers (`WHEEL` / `STROBE` / `NEEDLE`)
Strobe tuners visualize the **beat frequency** between your guitar string and the target pitch. **When the rotation stops completely and turns neon pink, you are in tune.**

| Visualizer | How to Read It | Outer vs. Inner / Lanes |
| :--- | :--- | :--- |
| **`WHEEL`** *(Default)* | **Clockwise** = Sharp (`+¢`)<br>**Counter-clockwise** = Flat (`-¢`)<br>**Stopped & Pink** = In Tune (`±0¢`)<br>*(Strings 3–1 flip direction when `3+3 HEAD` is selected)* | **Outer Ring (16 seg):** Main pitch indicator.<br>**Inner Ring (24 seg):** Rotates **1.4× faster** as a vernier magnifier for fine micro-adjustments (tracks the 2nd harmonic in `OVERTONE` mode, and 12F fretted pitch in `OCTAVE` mode). |
| **`STROBE`** | **Scrolling Up** = Sharp (`+¢`)<br>**Scrolling Down** = Flat (`-¢`)<br>**Stopped & Pink** = In Tune | 4 vertical vernier lanes (`1x LOW` / `2x MID` / `3x HIGH` / `4x VERNIER`). Higher multipliers exaggerate tiny pitch drift—lock the `4x` lane for `0.1¢` precision. |
| **`NEEDLE`** | Classic analog meter (`-50¢` to `+50¢`). Center (`0`) turns pink when locked. | In `OVERTONE` mode, a secondary dot along the arc tracks the **2nd harmonic** independently from the main needle. |

---

#### 2. Step-by-Step Workflows by Task

##### A. Everyday Tuning (`STD`) & Precision Setup (`FINE 0.1¢`)
1. Click **`MIC START`** and pluck an open string.
2. **Watch for `OVER ⚠`:** If you tune past the target pitch, an **`OVER ⚠ LOOSEN & TUNE UP`** warning appears. Always loosen below pitch and tune *up* to keep tension on the tuner gears and nut slots.
3. **Switch Precision:** Use **`STD`** (`±5.0¢` lock window) for fast stage/practice tuning, or switch to **`FINE (0.1¢)`** (`±1.0¢` lock window with parabolic interpolation) for setups.

##### B. Checking String Wear / Inharmonicity (`MODE: OVERTONE`)
* **Acoustic Theory:** As strings age, metal fatigue and fret wear cause uneven mass distribution. This makes overtones go sharp relative to the fundamental (**inharmonicity**), causing chords to sound out of tune even when open strings read `0¢`.
* **How to Check:**
  1. Select **`MODE: OVERTONE`** in the GEEK panel.
  2. Pluck an open string and watch both rings in **`WHEEL`** mode.
  3. **Diagnosis:** If the **outer ring stops in pink** (fundamental is in tune) while the **inner ring keeps drifting** (2nd harmonic drift exceeds `±6¢`), the string is worn and ready to be replaced.

##### C. Intonation & Saddle Offset Setup (`MODE: OCTAVE`)
* **Acoustic Theory:** Pressing a string down to the 12th fret stretches it slightly, raising its pitch. Moving the bridge saddle backward lengthens the vibrating string to compensate.
* **How to Adjust:**
  1. Select **`MODE: OCTAVE`**, then choose your guitar's scale length from the pink dropdown (`648mm (ST)` / `628mm (LP)` / `635mm (PRS)`).
  2. **Step ① (Memorize):** Play the **12th-fret harmonic** and click **`① MEMORIZE 12F HARMONIC`**. The outer ring locks in pink as your reference.
  3. **Step ② (Compare):** Fret the **12th fret** normally and pluck. The center readout calculates the exact saddle adjustment in millimeters:
     * **`MOVE SADDLE BACK +X.XX mm`**: 12F fretted note is sharp → lengthen the string.
     * **`MOVE SADDLE FWD -X.XX mm`**: 12F fretted note is flat → shorten the string.
  4. Click the bottom button again to reset for the next string.

##### D. Sweetened Tunings (`OFFSET`) & Alternate Tunings (`🔒`)
* **Sweetened Offsets:** Standard equal temperament produces slightly sharp major 3rds. Choose **`GTR`** (compensates for fretting pressure), **`EVH`** (drops 2nd string B by `-12¢` for clean distorted G/D chords), or **`JT`** (sweetened acoustic open chords).
* **Manual String Lock (`🔒`):** Tap any string button on the monitor bar (or press keys `1`–`6`) to lock detection to that specific string—essential when tuning unison strings in alternate tunings like *IRIS*.

---

### ⚙ Controls & Shortcuts Reference

* **Visualizer Switch**: `WHEEL` (Circular) / `STROBE` (4-Lane) / `NEEDLE` (Analog)
* **Precision Toggle**: `STD` (±5.0¢) / `FINE (0.1¢)` (±1.0¢)
* **Headstock Direction**: `6-IN-LINE` / `3+3 HEAD` (reverses strobe direction & peg arrows `↺ / ↻` for strings 3–1)
* **Completion Checkmark**: `CHECK: ON / OFF` (marks `✓` after holding pitch for 0.5s; default `OFF` to avoid false checks from neck tension shifts)
* **Tuning Presets**: `STD`, `DROP D`, `Eb (Half-Step Down)`, `OPEN G (Keith)`, `DADGAD (Page)`, `OPEN C (Page)`, `IRIS (Goo Goo Dolls)`, `NAME (Goo Goo Dolls)`
* **Language**: Auto-detects `EN / JP` from browser locale (manual toggle at top right)
* **Keyboard Shortcuts (Desktop)**:
  * `Space`: Toggle `STD` / `FINE (0.1¢)`
  * `1` – `6`: Lock / unlock string `6E` – `1E`
  * `M`: Cycle visualizer (`WHEEL` → `STROBE` → `NEEDLE`)

---

### 🛠 Tech Stack
* Pure HTML5 / CSS3 / Vanilla JavaScript (Zero dependencies)
* Web Audio API (`AnalyserNode` with FFT 8192 + Parabolic-interpolated Autocorrelation)
* HTML5 Canvas 2D (Retina / HiDPI support)

---

<a id="japanese"></a>
## 🎸 日本語（[エレキ] エレキテル-TU）

**ELEKTEL-TU（エレキテル-TU）** は、HTML・CSS・JavaScript（Web Audio API）のみで動作する、ブラウザ完結型の **エレキギター／アコギ用・円形ストロボチューナー** です。  
緑を使わない **ネオンシアン × ネオンピンク** の高コントラスト配色を採用し、PCでは左に大型メーター・右にコントローラーとテレメトリを配置した2カラム設計、スマホでは片手で操作しやすいコンパクト構成になっています。

---

### 📖 操作マニュアル：画面の見方と使い方

#### 1. 3つのメーター表示の見方（`WHEEL` / `STROBE` / `NEEDLE`）
ストロボチューナーは、弦の振動と基準周波数のわずかなズレ（**うなり／ビート**）を回転として可視化します。**回転がピタッと止まってネオンピンクに光ればチューニング完了**です。

| メーター表示 | 画面のどこを見るか（合致のサイン） | 外周・内周／レーンの役割 |
| :--- | :--- | :--- |
| **`WHEEL`** *(標準)* | **時計回り** ＝ 高い（シャープ `+¢`）<br>**反時計回り** ＝ 低い（フラット `-¢`）<br>**停止＆ピンク発光** ＝ 合致（`±0¢`）<br>※ `3+3ペグ` 選択時は3〜1弦の回転方向も反転します | **外周リング（16分割）**: メインのピッチ表示。<br>**内周リング（24分割）**: 外周の **1.4倍速** で回る拡大鏡（バーニア）役。最後の数セントの追い込み用です（`弦劣化`モードでは2倍音、`オクターブ`モードでは12F実音を表示）。 |
| **`STROBE`** | **上に流れる** ＝ 高い（`+¢`）<br>**下に流れる** ＝ 低い（`-¢`）<br>**停止＆ピンク発光** ＝ 合致 | 4レーンの縦型ストロボ（`1x LOW` / `2x MID` / `3x HIGH` / `4x VERNIER`）。右のレーンほど高倍率でズレを拡大するため、**一番右の `4x` が止まれば `0.1¢` レベルで合致**しています。 |
| **`NEEDLE`** | 一般的なアナログ針メーター（`-50¢`〜`+50¢`）。中央（`0`）でピンク発光。 | `弦劣化`モードでは、針とは別に **2倍音の位置がドット（点）** で同時表示されます。 |

---

#### 2. 目的別の使い方と背景の理論

##### A. 普段のチューニング（`STD`）と精密追い込み（`精密 0.1¢`）
1. **`MIC START`** を押し、開放弦を弾きます。
2. **行き過ぎ警告（`OVER ⚠`）に注意**: 目標音程を通り越すと **`OVER ⚠ 緩めて巻き上げ`** が点灯します。ペグのギアの遊びやナット溝の引っかかりを防ぐため、一度低い音まで緩めてから**巻き上げながら**合わせてください。
3. **精度の切替**: 普段の練習やスタジオでは **`STD`**（±5.0¢の吸い付き）、弦交換後や調整時は **`精密 (0.1¢)`**（±1.0¢・パラボラ補間）に切り替えます。

##### B. 弦の寿命・劣化チェック（`モード: 弦劣化`）
* **なぜ分かるのか（インハーモニシティ理論）**: 弦が古くなって金属疲労やフレット摩耗が起きると、弦の重さの均一性が崩れ、**「開放弦の基音は合っているのに、2倍音（1オクターブ上の倍音）だけがシャープ側にズレる」** 現象が起きます。これが「チューナーでは合っているのにコードを弾くと濁る」原因です。
* **チェック手順**:
  1. コア設定の `モード` で **`弦劣化`** を選びます（メーターは **`WHEEL`** 推奨）。
  2. 開放弦を弾き、**外周リング**と**内周リング**の動きを見比べます。
  3. **判定**: **外周リングがピンクでピタッと止まっているのに、内周リング（2倍音）だけが回り続ける**（ズレが `±6¢` 以上）場合、弦の寿命のサインです。

##### C. オクターブ調整＆サドル移動mm計算（`モード: オクターブ`）
* **なぜ調整が必要か**: 弦を12フレットに押し下げると、弦がわずかに引き伸ばされて張力が上がり、実音がシャープします。ブリッジサドルを後ろへ下げて弦長を伸ばすことでこのズレを相殺します。
* **調整手順**:
  1. `モード` で **`オクターブ`** を選ぶと、右隣にピンク色のスケール選択が出現するのでギターに合わせます（`648mm (ST)` / `628mm (LP)` / `635mm (PRS)`）。
  2. **① 記憶**: 調整したい弦の **12Fハーモニクス** を鳴らしながら、画面下の **`① 12Fハーモニクスを記憶`** を押します（外周リングがピンクで固定されます）。
  3. **② 比較**: そのまま同じ弦の **12フレットを指で押さえて弾く（12F実音）** と、画面中央にサドルを動かす方向とミリ数が自動表示されます。
     * **`サドルを後ろへ +X.XX mm`**: 12F実音が高い → サドルを後ろに下げて弦を長くする。
     * **`サドルを前へ -X.XX mm`**: 12F実音が低い → サドルを前に出して弦を短くする。
  4. 次の弦へ移るときは、下のボタンをもう一度押してリセットします。

##### D. 響き優先のマイクロ補正（`補正`）＆変則チューニング（`🔒`）
* **補正プリセット**: 平均律は構造上、長3度の和音がわずかにうなります。用途に合わせて選択できます。
  * **`OFF`**: 標準の平均律（0¢）
  * **`GTR`**: 押弦時のシャープ分をあらかじめ逃がす万能補正（6E:`-2.3¢` 〜 1E:`-2.3¢`）
  * **`EVH`**: 2弦（B）を **`-12.0¢`** 下げることで、歪ませた時のGやDコードの濁りを消す補正
  * **`JT`**: アコギのローコードが澄んで響く補正
* **手動弦ロック（`🔒`）**: 6弦モニターバーの弦ボタンをタップ（またはキーボード `1`〜`6`）すると、その弦だけに判定を固定できます。`IRIS` のように同じ音が複数弦に並ぶ変則チューニングで便利です。

---

### ⚙ 機能一覧・ショートカット

* **メーター切替**: `WHEEL`（円形2重ストロボ）/ `STROBE`（4レーン縦ストロボ）/ `NEEDLE`（アナログ針）
* **精度モード**: `STD`（±5.0¢）/ `精密 (0.1¢)`（±1.0¢）
* **ヘッド形状**: `6連ペグ` / `3+3ペグ`（3+3選択時、3〜1弦のストロボ回転方向とペグ矢印 `↺ / ↻` を反転）
* **完了チェック**: `完了✓: ON / OFF`（0.5秒キープで `✓` を付与。他弦のテンション変化によるズレを考慮し、初期値は `OFF`）
* **収録チューニング**: `STD`、`DROP D`、`Eb (半音下げ)`、`OPEN G (Keith)`、`DADGAD (Page)`、`OPEN C (Page)`、`IRIS (Goo Goo Dolls)`、`NAME (Goo Goo Dolls)`
* **言語切替**: ブラウザ言語から `JP / EN` を自動判定（右上のボタンでいつでも手動切替可能）
* **PCキーボードショートカット**:
  * `Space`: `STD` / `精密 (0.1¢)` 切替
  * `1` 〜 `6`: `6E` 〜 `1E` の弦ロック切替
  * `M`: メーター表示切替（`WHEEL` → `STROBE` → `NEEDLE`）

---

### 🛠 Tech Stack
* Pure HTML5 / CSS3 / Vanilla JavaScript（外部ライブラリなし）
* Web Audio API（`AnalyserNode` FFT 8192 + パラボラ補間自己相関）
* HTML5 Canvas 2D（Retina / HiDPI 高精細描画対応）
