# 蛇習慣化アプリ

習慣の達成に応じて蛇を育てる、ブラウザ向けの静的アプリです。

## 起動方法

Python 3 がインストールされた環境で、リポジトリのルートから次を実行します。

```sh
python3 -m http.server 8000
```

ブラウザで http://localhost:8000/ を開きます。終了するときはターミナルで Control+C を押します。

## ファイル構成

- `index.html` — アプリの入口
- `css/app.css` — スタイル
- `js/app.js` — JavaScript の入口

ビルド作業や追加パッケージは不要です。

## 共通UI

- `css/tokens.css` に色、文字、余白、角丸、影、アイコンのサイズを定義します。
- `css/components.css` にレイアウト、ボタン、カード、フォーム、下部ナビのスタイルを置きます。
- `css/app.css` は上記を読み込みます。
- `js/ui.js` の `createBottomNav(items, currentPage)` はナビ要素を返します。各項目は `{ id, label, href }` です。実際の画面のルートができたら app-shell の末尾に追加します。
- Noto Sans JP は Google Fonts から読み込みます。接続できない場合は端末のフォントに切り替わります。

画面は `app-shell` の中に `container stack` を置き、カードに `card`、ボタンに `button` または `button button--secondary` を指定します。入力は `field` 内に関連付けた `label.field__label` と `input.field__input` を配置します。エラー時は `aria-invalid="true"` と `aria-describedby` で説明文に関連付けます。
