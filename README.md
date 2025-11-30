# Chrome Profile URL Opener

macOSの右クリックメニュー(Automator Quick Action)から、選択したURLを指定したChromeプロファイルで開くサービスです。

## 機能

- テキストとして選択されたURLを右クリックメニューから開く
- Chromeのプロファイルを選択してURLを開く
- インストールされているすべてのChromeプロファイルを自動検出
- プロファイル名を読み取って表示（ユーザーフレンドリー）

## システム要件

- macOS 10.14以降
- Google Chrome
- Python 3（macOSに標準インストール済み）

## インストール手順

### 1. スクリプトを配置

このリポジトリをクローンまたはダウンロードします。

```bash
git clone <repository-url>
cd right-click-url-opener
```

### 2. Automator Quick Actionを作成

1. **Automator.app**を起動
2. **「新規」**をクリック
3. **「クイックアクション」**を選択して**「選択」**

### 3. ワークフローを設定

#### 上部の設定:
- **ワークフローが受け取る現在の項目**: `URL`
- **検索対象**: `任意のアプリケーション`

#### アクションを追加:

1. 左側のアクションリストから**「シェルスクリプトを実行」**を検索してダブルクリック
2. 以下の設定を行う:
   - **シェル**: `/bin/bash`
   - **入力の引き渡し方法**: `引数として`
3. スクリプト内容を以下に置き換え:

```bash
#!/bin/bash
# このリポジトリのスクリプトへの絶対パスを指定
/Users/yoshiharusato/MyProducts/WEB/Service/right-clicl-url-opener/scripts/open-url-in-chrome-profile.sh "$@"
```

**重要**: 上記のパスを実際のスクリプト配置場所に合わせて変更してください。

### 4. 保存

1. **ファイル** → **保存** (`⌘S`)
2. 名前を入力: `URLをChromeプロファイルで開く`
3. 保存場所は自動的に `~/Library/Services/` に設定されます

### 5. 権限設定（必要に応じて）

初回実行時にセキュリティ許可を求められる場合があります:

1. **システム設定** → **プライバシーとセキュリティ**
2. **Automation** または **Accessibility** で許可を確認

## 使用方法

### 基本的な使い方

1. テキスト選択可能な場所でURLをハイライト（選択）
   - 例: `https://example.com`
2. 右クリック → **サービス** → **URLをChromeプロファイルで開く**
3. プロファイル選択ダイアログが表示されます
4. 開きたいChromeプロファイルを選択
5. 選択したプロファイルでChromeが起動し、URLが開きます

### 対応アプリケーション

- Safari
- メールアプリ
- メモアプリ
- メッセージ
- テキストエディタ（VSCode, Sublime Textなど）
- その他、テキスト選択が可能なすべてのアプリ

### プロファイル名について

スクリプトは以下の情報を読み取ります:
- Chromeの `Preferences` ファイルから実際のプロファイル名を取得
- 例: "Personal", "Work", "Development" などユーザーが設定した名前

## トラブルシューティング

### サービスが表示されない

1. Automatorで保存したサービスを再確認
2. Finderから `~/Library/Services/` を開いて `.workflow` ファイルが存在するか確認
3. macOSを再起動（システムキャッシュの更新）

### プロファイルが表示されない

Chromeのプロファイルディレクトリを確認:

```bash
ls -la ~/Library/Application\ Support/Google/Chrome/
```

以下のようなディレクトリが存在するはず:
- `Default/`
- `Profile 1/`
- `Profile 2/`

### スクリプト実行エラー

スクリプトに実行権限があるか確認:

```bash
ls -l scripts/open-url-in-chrome-profile.sh
```

実行権限がない場合は付与:

```bash
chmod +x scripts/open-url-in-chrome-profile.sh
```

### パス関連のエラー

Automatorワークフロー内のスクリプトパスが正しいか確認してください。

絶対パスを使用する必要があります（`~` は使えません）:

```bash
# ✅ 正しい
/Users/yoshiharusato/MyProducts/WEB/Service/right-clicl-url-opener/scripts/open-url-in-chrome-profile.sh

# ❌ 間違い
~/MyProducts/WEB/Service/right-clicl-url-opener/scripts/open-url-in-chrome-profile.sh
```

## アンインストール

1. `~/Library/Services/` フォルダを開く
2. `URLをChromeプロファイルで開く.workflow` を削除
3. このプロジェクトのフォルダを削除

## 技術詳細

### プロファイル検出の仕組み

1. `~/Library/Application Support/Google/Chrome/` 配下を検索
2. `Default`, `Profile 1` ～ `Profile 10` をチェック
3. 各プロファイルの `Preferences` ファイル（JSON）から `profile.name` を読み取り
4. Python 3でJSONをパースして表示名を取得

### Chrome起動コマンド

```bash
/Applications/Google Chrome.app/Contents/MacOS/Google Chrome \
  --profile-directory="Profile 1" \
  "https://example.com"
```

### 制約事項

- **テキスト選択が必要**: リンク要素の右クリックではなく、URLテキストの選択が必要
- **ブラウザ内リンク**: ブラウザ内のハイパーリンクには直接対応していません（テキストとしてURLをコピーして選択する必要があります）
- **複数URL**: 一度に1つのURLのみ対応

## ライセンス

MIT License

## 貢献

Issue報告やPull Requestを歓迎します。

## 関連プロジェクト

より高機能な実装を希望する場合:
- **Chrome拡張機能版**: ブラウザ内リンク右クリック対応（別途実装が必要）
- **Native Messaging**: バックグラウンドでのプロセス管理

## 更新履歴

### v1.0.0 (2025-11-30)
- 初回リリース
- 基本的なURL → Chromeプロファイル起動機能
- プロファイル自動検出機能
- macOS Automator Quick Action実装
