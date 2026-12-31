# 蛇習慣化アプリ MICHIRU

習慣を達成するたびに蛇が成長し、累計75日で月に到達する静的なブラウザアプリです。

## 公開サイト

https://dorabee.github.io/codex-project/

GitHub Pages はリポジトリの `main` ブランチのルートから公開します。リポジトリの Settings → Pages で Deploy from a branch、main、/(root) を選択します。

## ローカル起動

Python 3 がある環境で、リポジトリのルートから次を実行します。

```sh
python3 -m http.server 8000
```

ブラウザで http://localhost:8000/ を開きます。終了は Control+C です。ビルドや追加パッケージは不要です。

## 使い方

1. ホームから習慣を作成します。
2. 「習慣」から挑戦する習慣を選びます。
3. ホームの「今日を達成」で記録します。
4. 「記録」で達成日を確認できます。
5. 「設定」から確認後にアプリの保存データを初期化できます。

習慣と達成記録は利用中のブラウザの localStorage に保存されます。ブラウザや公開先の URL が異なるとデータは共有されません。

## テスト

Node.js 24 で次を実行します。

```sh
node --test tests/*.test.mjs
```

## 構成

- `index.html` — アプリの入口
- `css/` — 共通スタイルと画面スタイル
- `js/` — 画面、習慣管理、保存、日付、成長段階
- `assets/` — SVG 素材
- `tests/` — 自動テスト

Noto Sans JP は Google Fonts から読み込みます。接続できない場合は端末のフォントを使用します。

## ブラウザ回帰テスト

Node.js 24 と Playwright を使用します。初回は次を実行してください。

```sh
npm install
npx playwright install chromium
npm run test:browser
```

テスト専用のブラウザコンテキストと一時ポートを使用し、通常のブラウザの保存データには触れません。インストール済みの Google Chrome を使う場合は `CHROME_CHANNEL=chrome npm run test:browser` を実行します。
