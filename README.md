# MRI物理・数式辞典

[公開アプリ](https://naoya-lab.github.io/mri-physics-dictionary/)

## 構成

| ファイル | 役割 |
|---|---|
| data/manifest.json | 分割辞典の索引・分類対応 |
| data/*.json | 辞典の正本（8分割）。IDを維持 |
| js/data-loader.js | 分割辞典の読み込み |
| tests/validate.mjs | 整合性検証（node tests/validate.mjs） |
| index.html | 読み込み順・画面骨格 |
| js/categories.js | 大分類・中分類 |
| js/roadmap-data.js | 学習順序 |
| js/app-core.js | 起動・検索・画面遷移・保存 |
| js/lesson-view.js | 解説表示 |
| js/inline-sim.js | 項目別計算 |
| js/visual.js / figures.js | 図解 |
| js/kspace.js / simulator.js | 操作式シミュレーター |
| assets/style.css | デザイン |
| AGENTS.md | 更新・検証ルール |

## 更新手順

1. 最新の正本とAGENTS.mdを取得する。
2. ID・同義語・カテゴリーを確認し、必要な項目のみ変更する。
3. JSON構文、ID一意性、参照、数値、JS構文、画面を検証する。
4. コミット後に再取得し、CIと公開反映を別々に確認する。

学習進捗とお気に入りのlocalStorageキーは維持する。個人成績や非公開台帳は公開しない。
