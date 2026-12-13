# そなえて！ / SONAETE

見て、遊んで、みんなで備えよう。

地域の防災イベントや家庭で使えるブラウザベースの防災学習アプリです。iPad miniの横向き表示を想定しています。

## できること

- **動く防災図鑑**：全20枚、標準速度で1周7分20秒。自動送り・ループ・一時停止・一覧・速度設定・動きの抑制。道具の役割を伝えるSVGアニメーションと保温シートのコマ送り動画、購入例を収録。
- **防災ミニゲーム**：10種類の場面から3問・6問をランダム出題。正解すると道具がリュックに集まります。間違えてもヒントで選び直せます。時間制限・減点なし。
- **日本語読み上げ**：若い女性のやわらかな声で、問題・選択肢・ヒント・解説・結果を案内します。停止・聞き直し・3段階の速度設定に対応しています。
- ホームおよび各モードの操作バーから直接切り替え。切り替え時は読み上げ・動画・自動送りを停止し、再入場時は最初から開始します。

## GitHub Pagesで公開

リポジトリの **Settings → Pages → Build and deployment** で、次を設定してください。

- Source: Deploy from a branch
- Branch: main
- Folder: /docs

公開予定URL: https://kouboyz.github.io/sonaete/

静的HTML/CSS/JavaScriptのみで動作し、ビルドやデータベースは不要です。アセットは相対パスまたは埋め込み形式です。

## ローカルで起動・編集

```sh
python3 -m http.server 8000 --directory docs
```

ブラウザで http://localhost:8000/ を開きます。

| ファイル | 内容 |
| --- | --- |
| docs/index.html | 体験メニュー |
| docs/game.html | ミニゲーム画面 |
| docs/slides.html | スライド画面・20枚の教材データ |
| docs/assets/home.css | メニューのデザイン |
| docs/assets/game.css | ゲームのデザイン |
| docs/assets/game.js | 問題・選択肢・解説・ゲーム進行 |
| docs/assets/speech.js | ガイド音声の連続再生と端末の読み上げ制御 |
| docs/assets/voice-v1/ | ゲームのガイド音声（MP3、全68本、計約4.4 MB） |
| docs/assets/icons.js | 道具のSVG |
| docs/assets/scenes.js | ゲームの場面別SVG |
| docs/assets/slides.css | スライドのデザイン |
| docs/assets/slides.js | スライドの自動送り・アニメーション |
| docs/assets/ | 大きな画像・動画など |

編集後はリロードするだけで反映されます。

## テスト

Node.js 22以降で `npm test` を実行すると、モード間のリンク、20枚の教材データと表示時間、ローカルアセット、読み上げ制御を検証できます。追加パッケージのインストールは不要です。

## 読み上げ・利用上の注意

ゲームの最初の画面で「もう一度きく」を押すと、案内の声が聞けます。右上の設定から「声をためす」で速さを確認できます。ガイドの初期設定は「ふつう」です。iPad実機での再生と音量は未検証のため、イベント前に使用する端末で試聴してください。

標準の「やさしいガイド」は、[Irodori-TTS v5 Small](https://huggingface.co/Aratako/Irodori-TTS-v5-Small) で事前に作成した合成音声です。ゲーム中は同じサイトのMP3を必要な順に読み込みます。音声生成用のサーバーやAPIキーは不要です。通信状況によって再生できない場合は「もう一度きく」で再試行できます。自動で別の声には切り替わりません。

端末がMP3とWeb Speech APIの両方に対応している場合は、設定の「読み上げの声」で「端末の声」も選べます。MP3非対応の場合は最初から端末の読み上げを使います。音声が使えない場合も文字とタップで遊べます。個人情報やスコアの入力・サーバー保存は行いません。カメラやマイクを使用しません。

### ガイド音声を更新するとき

問題文や道具名などを変更したときは、`game.js` と対応するMP3を一緒に更新します。問題は `round-番号` → `question-問題ID`（「左から」まで）→ `item-道具ID`（画面の左から順に3本）→ `tap` の順で再生します。ヒントは `hint-問題ID-道具ID`、解説は `correct-問題ID`、結果は `result-問題数` です。

同じ声で台詞を追加するには、[公式の推論ガイド](https://github.com/Aratako/Irodori-TTS/blob/main/docs/inference.md) に沿って、合成音声の `home.mp3` をWAVに変換して参照音声に使えます。話し方は「小さな子に語りかけるように、少しゆっくり、言葉をはっきりと」、音量は約−17 LUFS、配信用MP3は48 kHz・モノラル・96 kbpsです。変更後は `npm test` でファイルの過不足を確認し、読み方と間を試聴します。

## 教材の利用について

購入例は2026年12月12日確認時の税込参考価格です。現在の価格・内容・在庫は販売ページで確認してください。一般公開にあたり商品写真の掲載許可は未確認のため、汎用のセットイラストへ置き換えています。商品名・価格・QRコードと販売先URLは維持しています。

## 参考資料

教材は一般的な備えの紹介です。製品の使い方、必要な数量、食品アレルギーなどは家族の事情・説明書・自治体の案内に合わせてください。

- [福岡市：家庭での備蓄と非常持出品](https://www.city.fukuoka.lg.jp/bousai/kateidenobitikunituite.html)
- [福岡市：防災用資機材の使い方](https://www.city.fukuoka.lg.jp/bousai/bousaiyousikizai.html)
- [国民生活センター：準備しておく防災グッズのリスト](https://www.kokusen.go.jp/mimamori/mj_mailmag/mj-shinsen498.html)
- [農林水産省：災害時に備えた食品ストックガイド](https://www.maff.go.jp/j/zyukyu/foodstock/chapter06.html)
- [大阪府警察：非常持ち出し物品チェックリスト](https://www.police.pref.osaka.lg.jp/ochikakunokeisatsusho/keisatsushobetsujoho/13/2/4/15981.html)

2026年12月作成。
