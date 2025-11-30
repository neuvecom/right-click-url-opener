# Chrome Profile Link Opener - Chrome Extension

ブラウザ内のリンクを右クリックして、指定したChromeプロファイルで開くChrome拡張機能です。

## 機能

- **リンク右クリック対応**: ブラウザ内のあらゆるリンクから直接動作
- **動的プロファイルメニュー**: Chromeプロファイルを自動検出してメニュー表示
- **ユーザーフレンドリー**: プロファイル名を表示（ディレクトリ名ではない）
- **ポップアップUI**: 現在のプロファイル状態を確認可能
- **設定画面**: プロファイル管理とNative Messaging Host接続テスト

## システム要件

- macOS 10.14以降
- Google Chrome
- Python 3（macOSに標準インストール済み）

## プロジェクト構造

```
chrome-extension/
├── manifest.json                          # 拡張機能マニフェスト
├── background.js                          # Service Worker（メインロジック）
├── popup.html                             # ポップアップUI
├── popup.js                               # ポップアップスクリプト
├── options.html                           # 設定ページUI
├── options.js                             # 設定ページスクリプト
├── icons/                                 # アイコン画像（16x16, 48x48, 128x128）
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── native-host/                           # Native Messaging Host
    ├── chrome-profile-opener.py           # Python ホストスクリプト
    ├── com.chrome.profile.opener.json     # マニフェスト
    └── install.sh                         # インストールスクリプト
```

## インストール手順

### 1. アイコン画像の準備

拡張機能には3つのサイズのアイコンが必要です:

```bash
cd chrome-extension/icons/

# 以下のサイズでアイコン画像を用意:
# - icon16.png (16x16px)
# - icon48.png (48x48px)
# - icon128.png (128x128px)
```

**簡易アイコン生成**（オンラインツールを使用）:
- [Favicon Generator](https://favicon.io/)
- [Real Favicon Generator](https://realfavicongenerator.net/)

または、**プレースホルダー画像を作成**:

```bash
# ImageMagickを使用（インストール済みの場合）
convert -size 16x16 xc:#1a73e8 icon16.png
convert -size 48x48 xc:#1a73e8 icon48.png
convert -size 128x128 xc:#1a73e8 icon128.png
```

### 2. Chrome拡張機能のインストール

1. Chromeを開いて `chrome://extensions/` にアクセス
2. 右上の **「デベロッパーモード」** を有効化
3. **「パッケージ化されていない拡張機能を読み込む」** をクリック
4. `chrome-extension/` フォルダを選択

### 3. 拡張機能IDの確認

1. `chrome://extensions/` で拡張機能カードを確認
2. **ID** をコピー（例: `abcdefghijklmnopqrstuvwxyz123456`）

### 4. Native Messaging Hostのインストール

```bash
cd chrome-extension/native-host/
./install.sh
```

インストールスクリプトが以下を実行します:
1. 拡張機能IDの入力を求める
2. マニフェストファイルを更新
3. `~/Library/Application Support/Google/Chrome/NativeMessagingHosts/` にインストール

### 5. Chromeを再起動

```bash
# Chromeを完全に終了して再起動
```

### 6. 動作確認

1. 拡張機能アイコンをクリック → プロファイル一覧が表示されることを確認
2. 適当なリンクを右クリック → **"Open in Chrome Profile"** メニューが表示されることを確認
3. プロファイルを選択 → 新しいChromeウィンドウが開くことを確認

## 使用方法

### 基本的な使い方

1. **ブラウザ内のリンク**を右クリック
2. コンテキストメニューから **"Open in Chrome Profile"** → 開きたいプロファイルを選択
3. 選択したプロファイルで新しいChromeウィンドウが起動し、リンクが開きます

### ポップアップUI

拡張機能アイコンをクリックすると:
- 検出されたプロファイルの一覧表示
- **"🔄 Reload Profiles"** ボタンでプロファイル再読み込み

### 設定画面

拡張機能の設定を開くには:
1. `chrome://extensions/` にアクセス
2. この拡張機能の **"詳細"** をクリック
3. **"拡張機能のオプション"** をクリック

設定画面でできること:
- プロファイル一覧の確認
- Native Messaging Host接続テスト
- インストール手順の確認

## トラブルシューティング

### メニューが表示されない

**原因**: Native Messaging Hostがインストールされていない

**解決策**:
```bash
cd chrome-extension/native-host/
./install.sh
```

拡張機能IDを正しく入力してください。

### プロファイルが表示されない

**確認事項**:

1. **拡張機能IDの確認**:
   ```bash
   cat ~/Library/Application\ Support/Google/Chrome/NativeMessagingHosts/com.chrome.profile.opener.json
   ```
   `allowed_origins` に正しい拡張機能IDが含まれているか確認

2. **Pythonスクリプトの実行権限**:
   ```bash
   ls -l chrome-extension/native-host/chrome-profile-opener.py
   # 実行権限があることを確認（-rwxr-xr-x）
   ```

3. **Chromeプロファイルの存在確認**:
   ```bash
   ls -la ~/Library/Application\ Support/Google/Chrome/
   # Default, Profile 1, Profile 2 などが存在するか確認
   ```

### Native Messaging Host接続エラー

**ログ確認**:
```bash
tail -f ~/Library/Logs/chrome-profile-opener.log
```

**再インストール**:
```bash
# 既存のマニフェストを削除
rm ~/Library/Application\ Support/Google/Chrome/NativeMessagingHosts/com.chrome.profile.opener.json

# 再インストール
cd chrome-extension/native-host/
./install.sh
```

### リンクが開かない

**デバッグ方法**:

1. `chrome://extensions/` で拡張機能の **"Service Worker"** をクリック
2. DevToolsでコンソールログを確認
3. エラーメッセージを確認

**一般的なエラー**:

- `Native host has exited`: Python スクリプトが正常に動作していない
- `Specified native messaging host not found`: マニフェストファイルのパスが間違っている
- `Access to the specified native messaging host is forbidden`: 拡張機能IDが一致していない

## 技術詳細

### Native Messaging の仕組み

```
Chrome Extension (JavaScript)
    ↕ Native Messaging Protocol (JSON over stdin/stdout)
Python Script (Native Host)
    ↕ subprocess.Popen
Google Chrome (別プロファイル)
```

### メッセージフォーマット

**プロファイル取得**:
```json
// Request
{ "action": "getProfiles" }

// Response
{
  "success": true,
  "profiles": [
    { "id": "Default", "name": "Personal" },
    { "id": "Profile 1", "name": "Work" }
  ]
}
```

**URL起動**:
```json
// Request
{
  "action": "openUrl",
  "url": "https://example.com",
  "profileId": "Profile 1"
}

// Response
{
  "success": true,
  "message": "Opened https://example.com in Profile 1"
}
```

### セキュリティ

- **allowed_origins**: 拡張機能IDで制限
- **stdio通信**: ローカルプロセス間通信のみ
- **プロファイル検証**: 既存プロファイルのみ対応

## アンインストール

### 1. Chrome拡張機能の削除

1. `chrome://extensions/` にアクセス
2. この拡張機能の **"削除"** をクリック

### 2. Native Messaging Hostの削除

```bash
rm ~/Library/Application\ Support/Google/Chrome/NativeMessagingHosts/com.chrome.profile.opener.json
```

### 3. プロジェクトフォルダの削除

```bash
cd /Users/yoshiharusato/MyProducts/WEB/Service/
rm -rf right-clicl-url-opener/
```

## 開発

### デバッグモード

1. `chrome://extensions/` で **"Service Worker"** をクリック
2. DevToolsでブレークポイント設定・ログ確認

### ホットリロード

コードを変更したら:
1. `chrome://extensions/` にアクセス
2. 拡張機能の **"🔄"（リロード）** をクリック

### ログ確認

**拡張機能ログ**:
- DevTools Console (Service Worker)

**Native Hostログ**:
```bash
tail -f ~/Library/Logs/chrome-profile-opener.log
```

## よくある質問

### Q: Automatorサービス版と何が違う?

**A**:

| 項目 | Automator | Chrome拡張 |
|------|-----------|-----------|
| リンク右クリック | ❌ | ✅ |
| テキストURL | ✅ | ❌ |
| 動的メニュー | ⚠️ | ✅ |
| インストール難易度 | 簡単 | 中程度 |
| ブラウザ外対応 | ✅ | ❌ |

### Q: Chrome以外のブラウザで動作する?

**A**: いいえ。この拡張機能はChrome専用です。他のブラウザ（Firefox、Safari、Edgeなど）では動作しません。

### Q: プロファイルを追加したら自動で反映される?

**A**: はい。拡張機能を起動するたびにプロファイルを自動検出します。ポップアップの **"🔄 Reload Profiles"** で手動更新も可能です。

### Q: 複数のURLを一度に開ける?

**A**: いいえ。一度に1つのリンクのみ対応しています。

## ライセンス

MIT License

## 貢献

Issue報告やPull Requestを歓迎します。

## 関連ドキュメント

- [Chrome Extension Manifest V3](https://developer.chrome.com/docs/extensions/mv3/)
- [Native Messaging](https://developer.chrome.com/docs/extensions/mv3/nativeMessaging/)
- [Context Menus API](https://developer.chrome.com/docs/extensions/reference/contextMenus/)

## 更新履歴

### v1.0.0 (2025-11-30)
- 初回リリース
- リンク右クリックメニュー対応
- 動的プロファイル検出
- Native Messaging実装
- ポップアップUI
- 設定画面
