# 徒手検査法アプリ

仕様は SPEC.md。ここには作業のルールだけを書く。

- 技術：React + Vite + TypeScript の PWA。スマホ縦画面・片手操作を最優先にする
- 検査データは `data/*.json` に置き、コードに直書きしない。部位の追加は JSON を1つ足すだけで済む形を保つ
- データを変えたら `npm run validate` を通す（`findings[].condition` は `data/conditions.json` の `name` と完全一致）
- データのルール（SPEC.md 7章）を守る：研究ごとの数値は平均しない、特異度100%なら LR+ は null、まとめサイトだけを根拠にしない
- `verified: false` の数値には必ず「未精査」と出す
- 段階（SPEC.md 6章）が終わるごとに、スマホ幅で動作を確かめてからユーザーに報告する
