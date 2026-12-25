# Maintenance guide

- `index.html`: HTML shell; preserve script order (figures, lesson, app, simulator).
- `assets/style.css`: layout and styles.
- `js/app.js`: search, navigation, storage, roadmap and math rendering.
- `js/lesson.js`: lesson UI.
- `js/figures.js`: diagram rendering.
- `js/simulator.js`: simulator models and step player.
- `dictionary.json`: canonical lesson array. Daily content updates should normally edit only this file.

Preserve existing IDs, localStorage keys and lesson fields. Validate JSON, unique IDs, references, symbols and units, and simulator indices (0–9). Do not publish private answers, scores or patient information. Check formulas and references before committing. Re-fetch changed files and test the public page when possible. Scripts are classic scripts with shared globals; do not reorder or convert to modules without checking dependencies.

## 教材の編集と自動更新

既存ID・関連リンク・保存キー・カテゴリ・3段階のタブを維持する。新規登録時は js/app.js の stages に前提知識順で一度だけ配置し、安全管理は独立した初期必修とする。js/visual.js は lesson より前に読み込む。

- 初級は数式に頼らず、一言での意味、目的、前提、用語、現象、原因、専用図と読み方、検査での意味、誤解、確認問題と解答の順。比喩には限界を書く。
- 中級は公式名と目的、全記号の物理的意味・単位・代表値、換算、成立条件、代入、途中計算、解答、次元と臨床解釈を含める。symbols は一覧、worked は順序付きKaTeX配列、learning.dimension は単位の検算と解釈。
- 上級の steps は title に具体的な操作、text に目的・法則・適用理由・物理的意味、latex に式を書く。変形前と後を追えるようにし、複数の主要操作を一段に飛ばさない。詳細は必要に応じて折りたたむ。数学の参照先と復帰、途中式再生を確認する。定型文や内容と無関係な図で空欄を埋めない。
- 符号規約、角周波数、定数、次元、ベクトル方向、振幅と二乗量、近似を検算する。原典を確認し式と章・式番号を対応させ、未確認の出典を確認済みにしない。実画像は出典とライセンスを確認して模式図と区別する。
- 図には座標・単位・時間・方向・信号変化を必要に応じて日本語で明示する。シミュレーターは操作、図、数値、変化の理由を連動させ、実機との差と安全判定に使用できない旨を明示する。
- 長い式は意味のある位置で分ける。KaTeXを更新する場合は同じ版のJS、CSS、フォント、ライセンスを一緒に更新する。node tools/check.cjs と python tools/mobile.py を実行する。後者はPlaywrightと /usr/bin/chromium が必要。検索、お気に入り、学習履歴、再生、リンク、スマートフォンでの読みやすさも確認する。

## 監査方法

audit.csv は c6a6e28 の122項目を対象とする基準データ。現在版は python tools/audit.py < dictionary.json > audit-current.csv で作る。progress.csv で個別改訂と共通変更を区別する。各軸の上限は10点で合計100点。以下は編集順を決める機械的な一次評価で、教育効果の測定や科学的な査読には使えない。文章の長さだけで合否を判定しない。

|軸|一次評価の配点|
|---|---|
|初級|導入15字ごとに1点で最大8、設問2|
|前提|前提リンク4、前提説明6|
|用語|導入の定義表現ごとに3で最大6、用語欄4|
|記号|括弧または無次元の表記率×7、次元説明3|
|導出|段数で最大5、定型句を除く28字以上の説明率×5|
|計算|数値3、例45字以上3、段階式4|
|図|図設定3、流れ2、専用描画指定5|
|臨床|臨床欄5字で1、最大10|
|根拠|出典記載3、条件3、個別原典照合記録4|
|携帯|主式・途中式の最長TeXが38字以下なら6、超過なら2、個別目視記録4|

## 改訂記録

既存122件中62件で本文・式・例題・導出のいずれかを個別改訂。68番は見出しの分離のみ。残る59件は共通表示のみ。数学123〜143と物理144〜146は初版で原典未照合。既存記事も含めて全基準達成の認定はしていない。

- 30、70番は偶奇の半和・半差からDFTの周期移動と振幅比を導く。180度で分母がゼロになる。16点の単位インパルスを0〜180度の全整数角で逆変換し、位置と振幅を検算した。k空間の針は位相誤差で、実測データではない。
- T2シミュレーターの表示分母を平衡磁化から初期横磁化に変更した。単一指数の残存率の分母は励起直後の横磁化であり、任意の励起角では平衡磁化と一致しない。52番は最後の端数ショットにもTRがかかる条件を主式に反映した。
- 54、69、83番は狭い表示での式のはみ出しを解消した。375、390、430pxのChromiumで全項目全タブの幅、数学からの復帰、既存10モデルの入力変更を検査した。docs 内は90度の表示例。実機、全ての数値例や図の妥当性、参考文献、実画像の権利、全操作の回帰は未確認。
- 次は94、105、116番の疾患別の初級説明・図・原典、次いでPC法、MT、RF位相を優先する。数学の式の説明と設問、Bloch方程式の成分別導出、既存図の置き換え、参照資料との照合も継続する。
