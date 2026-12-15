# 徒手検査法アプリ 仕様書（v0.1）

自分の勉強・臨床で使う、全身の徒手検査をまとめた辞典アプリ。Claude Codeで実装する。
最初は肩（18検査）だけを完成させ、型を固めてから部位を増やす。

---

## 1. 目的と前提

- 使うのは自分だけ（共有・患者向けの表示は今は考えない）
- 臨床中にスマホで片手ですぐ引ける速さを最優先にする
- 数値は「検査」単位ではなく、**「検査 × 病態」単位**で持つ
- 数値には必ず出典・研究デザイン・参照基準を付け、精査済みかどうかを表示する

## 2. 技術構成（推奨）

| 項目 | 選択 | 理由 |
|---|---|---|
| 形式 | PWA（React + Vite + TypeScript） | スマホのホーム画面に追加でき、オフラインでも動く |
| データ | `data/<部位>.json`（同梱）＋ 自分のメモは IndexedDB | 検査データは読み取り専用、メモだけ端末に保存 |
| アニメ | SVG＋共通人体モデル（関節角度のキーフレーム） | 検査ごとに絵を描かず、角度データだけで追加できる |
| 検索 | クライアント側の全文検索（Fuse.js など） | 件数は数百件程度なのでサーバー不要 |

## 3. データ構造

```ts
type Test = {
  id: string;              // "neer"
  region: string;          // "肩"
  name_ja: string;
  name_en: string;
  method: string[];        // 手順（順番どおり）
  positive: string;        // 陽性所見
  findings: Finding[];     // 検査×病態ごとの数値（1件以上）
  combo: string;           // 組み合わせメモ
  note: string;            // 注意点
  animation: Animation;     // 5章の形をここに入れる（未作成のあいだは keyframes: [] だけでよい）
  my_notes: string;        // 同梱データでは空。実際のメモは IndexedDB に保存
};

type Finding = {
  condition: string;       // "肩峰下インピンジメント"
  sensitivity: number | null;   // %
  specificity: number | null;   // %
  lr_positive: number | null;   // 特異度100%なら null（∞と表示）
  lr_negative: number | null;
  lr_calculated: boolean;  // 論文値か、感度・特異度から計算した値か
  evidence_level: "メタ分析" | "SR" | "単一研究" | "二次情報";
  source: string;
  reference_standard: string;   // 関節鏡、MRI、超音波など
  study_design: string;
  note: string;
  verified: boolean;       // 別の役による精査が済んでいるか
};
```

```ts
type Animation = {
  status: "未作成" | "作成済み";
  view?: "front" | "side";
  posture?: "standing" | "sitting" | "supine";   // 既定は立位。背臥位は天井から見た図
  duration_ms?: number;
  keyframes: Keyframe[];          // { t: 0〜1, 関節名: 角度, ... }。書かない関節は前の値を引き継ぐ
  examiner?: { t: [number, number]; type: "固定" | "抵抗" | "牽引"; at: string; dir?: string }[];
  highlight?: { t: [number, number]; at: string; label: string }[];
  captions?: { t: [number, number]; text: string }[];   // 図の下に出す一言
};
```

- 関節名と可動域は `src/anim/kinematics.ts` の `JOINT_LIMITS`（範囲外の値は丸める。`npm run validate` で警告）
  - shoulder_flex（負は伸展）／shoulder_abd／shoulder_scaption（肩甲骨面）／shoulder_hadd（負は水平外転）／shoulder_ir（負は外旋）／elbow_flex／forearm_pron（負は回外、0＝中間位）／gh_drop（骨頭の下方へのずれ cm）
  - 下肢・体幹の関節は、その部位を作るときに足す
- `at`（目印）：scapula, acromion, subacromial, ac_joint, anterior_shoulder, posterior_shoulder, lateral_shoulder, humeral_head, bicipital_groove, glenohumeral, sulcus, humerus, elbow, forearm, wrist, hand, belly
- `dir`（力の向き）：up, down, anterior, posterior, medial, lateral, proximal, distal, ir, er, pronation, supination

- 病態一覧は `findings[].condition` から自動で集める。表記ゆれを防ぐため、`data/conditions.json` に病態名の正式名と別名の対応表を置く
  - 研究ごとに病態の定義が違うことがあるので、名前は統合しない。近い病態は `group`（例：腱板断裂）でまとめ、絞り込み・病態から探すではグループ単位でも選べるようにする
  - `findings[].condition` は `conditions.json` の `name` と完全一致させる（`npm run validate` で確認。ビルド時にも自動で走る）
- 新しい部位の追加は JSON を1ファイル足すだけで済むようにする

## 4. 画面

### 4-1. ホーム
- 検索バー（検査名・英名・病態名・別名で検索）
- 部位タブ（肩 / 肘 / 手 / 頸部 / 腰部 / 股 / 膝 / 足）。データのない部位はグレー表示
- 「病態から探す」ボタン

### 4-2. 検査一覧
- カード1枚に「検査名／主な病態／感度・特異度／LR+」を表示
- 並べ替えの切り替え
  - **除外したい**：感度の高い順（同じ値ならLR−の低い順）
  - **確定したい**：特異度の高い順（同じ値ならLR+の高い順）
  - **LR+順**
- 病態を1つ選んでいるときは、その病態の数値で並べる。選んでいないときは、その検査の中でいちばんエビデンスレベルの高い数値を使う

### 4-3. 検査詳細（1画面で完結させ、別ページへ戻らせない）
1. 上部：アニメ（ループ再生、タップで一時停止、0.5倍／1倍の切り替え）
2. 検査方法（番号付きの手順）
3. 陽性所見
4. 病態ごとの数値表（感度／特異度／LR+／LR−）
   - 出典・研究デザイン・参照基準は折りたたみで表示
   - `verified: false` には「未精査」バッジを付ける
   - `evidence_level` をバッジで表示（メタ分析＞SR＞単一研究＞二次情報）
   - LRは目安で色分けする：LR+ 10以上、5〜10、2〜5、2未満（LR−も同様に 0.1以下、0.1〜0.2、0.2〜0.5、0.5超）
5. 組み合わせメモ・注意点
6. 自分の臨床メモ（自由記述、自動保存）

### 4-4. 病態から探す
- 病態を選ぶと、関連する検査を「除外向き」「確定向き」の2列で表示する
- 同じ病態の検査を最大3つまで選び、数値を横に並べて比べられる

## 5. アニメの仕様

- 共通の人体モデル（SVG、側面図と正面図の2種類）を1つだけ作る
- 動かす関節：肩（屈曲・外転・水平内外転・内外旋）、肘、前腕回内外、手関節、体幹、股、膝、足
- 検者の手は「固定」「抵抗」「牽引」の3種類の矢印アイコンで表す（検者の全身は描かない）
- 1検査のアニメの持ち方：

```json
{"view":"front","duration_ms":3000,"keyframes":[
  {"t":0,   "shoulder_flex":0,   "shoulder_ir":0, "elbow_flex":0},
  {"t":0.6, "shoulder_flex":170, "shoulder_ir":80},
  {"t":1,   "shoulder_flex":0,   "shoulder_ir":0}],
 "examiner":[{"t":[0,1],"type":"固定","at":"scapula"}],
 "highlight":[{"t":[0.5,0.7],"at":"subacromial","label":"痛み"}]}
```

- 関節角度は解剖学的正常可動域の範囲で制限する（例：肩屈曲0〜180°）
- 作る順番：肩18検査 → 野球に関わる検査（肘のmoving valgus stress test など）→ 他の部位

## 6. 開発の進め方

| 段階 | 内容 | 終わりの目安 |
|---|---|---|
| 1 | 肩JSONの読み込み、一覧・詳細・検索・並べ替え | 文字情報だけで臨床に使える |
| 2 | メモ保存（IndexedDB）、PWA化（オフライン対応） | 電波がなくても開ける |
| 3 | 人体モデルとアニメ再生、肩18検査分のキーフレーム | 全検査で動きが見られる |
| 4 | 病態から探す・比較画面 | 鑑別に使える |
| 5 | 部位の追加（データづくりは調べる役・作る役・確かめる役に分けて行う） | 部位ごとに完成 |

## 7. データの扱いのルール

- 数値は原著論文、またはSR・メタ分析までたどって確認する。まとめサイトだけを根拠にしない
- 同じ検査・同じ病態でも、研究ごとの値は別の Finding として並べる（平均しない）
- 陽性の基準（痛みか、筋力低下か、不安感か）で数値が変わる場合は `note` に書く
- 特異度100%のときは LR+ を null にし、画面では「∞（参考値）」と表示する

## 8. 同梱ファイル

- `data/shoulder.json`：肩18検査・26件の数値（`shoulder_tests.json` を改名して置く）
- `SPEC.md`：この仕様書
