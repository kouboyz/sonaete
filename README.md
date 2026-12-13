# そなえて！ / SONAETE

見て、遊んで、みんなで備えよう。

地域の防災イベントや家庭で使えるブラウザベースの防災学習アプリです。iPad miniの横向き表示を想定しています。

## できること

- **動く防災図鑑**：全20枚、標準速度で1周7分20秒。自動送り・ループ・一時停止・一覧・速度設定・動きの抑制。道具の役割を伝えるSVGアニメーションと保温シートのコマ送り動画、購入例を収録。
- **防災ミニゲーム**：10種類の場面から3問・6問をランダム出題。正解すると道具がリュックに集まります。間違えてもヒントで選び直せます。時間制限・減点なし。
- **日本語読み上げ**：問題・選択肢・ヒント・解説・結果。停止・聞き直し・3段階の速度設定に対応。最初のタップから開始します。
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
| docs/assets/speech.js | 音声エンジンの選択・制御 |
| docs/assets/icons.js | 道具のSVG |
| docs/assets/scenes.js | ゲームの場面別SVG |
| docs/assets/slides.css | スライドのデザイン |
| docs/assets/slides.js | スライドの自動送り・アニメーション |
| docs/assets/ | 大きな画像・動画など |

編集後はリロードするだけで反映されます。

## テスト

Node.js 22以降で `npm test` を実行すると、モード間のリンク、20枚の教材データと表示時間、ローカルアセット、読み上げ制御を検証できます。追加パッケージのインストールは不要です。

## 読み上げ・利用上の注意

Web Speech APIを使用し、日本語のローカル音声を優先します。利用可能な声・音量・オフラインでの動作はブラウザと端末に依存します。iPad実機での発音・音量は未検証のため、使用前に試聴してください。音声が使えない場合も文字とタップで遊べます。個人情報やスコアの入力・サーバー保存は行いません。カメラやマイクを使用しません。

購入例は2026年12月12日確認時の税込参考価格です。現在の価格・内容・在庫は販売ページで確認してください。一般公開にあたり商品写真の掲載許可は未確認のため、汎用のセットイラストへ置き換えています。商品名・価格・QRコードと販売先URLは維持しています。

## 参考資料

教材は一般的な備えの紹介です。製品の使い方、必要な数量、食品アレルギーなどは家族の事情・説明書・自治体の案内に合わせてください。

- [福岡市：家庭での備蓄と非常持出品](https://www.city.fukuoka.lg.jp/bousai/kateidenobitikunituite.html)
- [福岡市：防災用資機材の使い方](https://www.city.fukuoka.lg.jp/bousai/bousaiyousikizai.html)
- [国民生活センター：準備しておく防災グッズのリスト](https://www.kokusen.go.jp/mimamori/mj_mailmag/mj-shinsen498.html)
- [農林水産省：災害時に備えた食品ストックガイド](https://www.maff.go.jp/j/zyukyu/foodstock/chapter06.html)
- [大阪府警察：非常持ち出し物品チェックリスト](https://www.police.pref.osaka.lg.jp/ochikakunokeisatsusho/keisatsushobetsujoho/13/2/4/15981.html)

2026年12月作成。
