#!/bin/bash
#
# Native Messaging Host インストールスクリプト
#

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MANIFEST_FILE="$SCRIPT_DIR/com.chrome.profile.opener.json"
HOST_SCRIPT="$SCRIPT_DIR/chrome-profile-opener.py"
NATIVE_MESSAGING_DIR="$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts"

echo "🔧 Chrome Profile Opener - Native Messaging Host インストール"
echo ""

# ディレクトリ作成
echo "📁 ディレクトリを作成..."
mkdir -p "$NATIVE_MESSAGING_DIR"

# マニフェストファイルのパスを更新
echo "📝 マニフェストファイルを更新..."
TEMP_MANIFEST=$(mktemp)
sed "s|/Users/yoshiharusato/MyProducts/WEB/Service/right-clicl-url-opener/chrome-extension/native-host/chrome-profile-opener.py|$HOST_SCRIPT|g" "$MANIFEST_FILE" > "$TEMP_MANIFEST"

# 拡張機能IDを入力
echo ""
echo "⚠️  Chrome拡張機能のIDを入力してください"
echo "   (chrome://extensions/ で「デベロッパーモード」を有効にして確認)"
echo ""
read -p "拡張機能ID: " EXTENSION_ID

if [ -z "$EXTENSION_ID" ]; then
    echo "❌ 拡張機能IDが入力されていません"
    rm "$TEMP_MANIFEST"
    exit 1
fi

# 拡張機能IDを更新
sed "s|EXTENSION_ID_HERE|$EXTENSION_ID|g" "$TEMP_MANIFEST" > "$NATIVE_MESSAGING_DIR/com.chrome.profile.opener.json"
rm "$TEMP_MANIFEST"

# 実行権限を付与
echo "🔐 実行権限を付与..."
chmod +x "$HOST_SCRIPT"

echo ""
echo "✅ インストール完了!"
echo ""
echo "📍 インストール場所:"
echo "   $NATIVE_MESSAGING_DIR/com.chrome.profile.opener.json"
echo ""
echo "🔄 次のステップ:"
echo "   1. Chromeを再起動"
echo "   2. 拡張機能をリロード"
echo "   3. リンクを右クリックしてテスト"
echo ""
