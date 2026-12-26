# PRISM BREAKER

40個のブロックをパドルとボールで崩すゲーム。ブロック1個で10点。3ライフを使い切る前に全ブロックを壊せばクリア。

## 操作

左右キー／A・D、方向ボタンのタップ・長押し、盤面をドラッグ。スペースで発射・一時停止。

## 遊ぶ

`index.html` をブラウザーで直接開けます。ビルド・外部ライブラリー・サーバーは不要です。スマートフォン、PCのどちらでも操作できます。

GitHub Pagesを使う場合は Settings → Pages → Build and deployment → Source: Deploy from a branch → main → / (root) → Save。公開設定後、デプロイが完了すると https://sagak-dev.github.io/01-2/ で遊べます。現時点では公開設定・デプロイの実行は行っていません。

外部への通信・広告・追跡・素材のダウンロードなし。オリジナルのHTML/CSS/JavaScriptです。

## 開発者向け回帰テスト

ゲーム本体に依存ライブラリーはありません。開発時のみ Node.js と Playwright を使用して、実WebKitのPC・スマホ相当で操作・不具合回帰を検証できます。

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install webkit
node tests/browser-regression.cjs
```

テストはローカルの `index.html` を開き、HTTP(S)への通信を遮断します。Pages の公開処理は実行しません。
