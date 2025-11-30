#!/bin/bash
#
# Open URL in Chrome Profile Selector
# Usage: Called from Automator Quick Action with URL as argument
#

# Chrome実行ファイルのパス
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

# 入力URLを取得
URL="$1"

# URLが空の場合はエラー
if [ -z "$URL" ]; then
    osascript -e 'display alert "エラー" message "URLが指定されていません" as critical'
    exit 1
fi

# Chromeプロファイルディレクトリを取得
CHROME_DATA_DIR="$HOME/Library/Application Support/Google/Chrome"

# プロファイルリストを作成
PROFILES=()
PROFILE_NAMES=()

# Defaultプロファイルをチェック
if [ -d "$CHROME_DATA_DIR/Default" ]; then
    PROFILES+=("Default")
    # Preferencesファイルからプロファイル名を取得
    if [ -f "$CHROME_DATA_DIR/Default/Preferences" ]; then
        PROFILE_NAME=$(python3 -c "import json, sys; data=json.load(open('$CHROME_DATA_DIR/Default/Preferences')); print(data.get('profile', {}).get('name', 'Default'))" 2>/dev/null || echo "Default")
        PROFILE_NAMES+=("$PROFILE_NAME")
    else
        PROFILE_NAMES+=("Default")
    fi
fi

# Profile 1, Profile 2, ... をチェック
for i in {1..10}; do
    PROFILE_DIR="$CHROME_DATA_DIR/Profile $i"
    if [ -d "$PROFILE_DIR" ]; then
        PROFILES+=("Profile $i")
        # Preferencesファイルからプロファイル名を取得
        if [ -f "$PROFILE_DIR/Preferences" ]; then
            PROFILE_NAME=$(python3 -c "import json, sys; data=json.load(open('$PROFILE_DIR/Preferences')); print(data.get('profile', {}).get('name', 'Profile $i'))" 2>/dev/null || echo "Profile $i")
            PROFILE_NAMES+=("$PROFILE_NAME")
        else
            PROFILE_NAMES+=("Profile $i")
        fi
    fi
done

# プロファイルが見つからない場合
if [ ${#PROFILES[@]} -eq 0 ]; then
    osascript -e 'display alert "エラー" message "Chromeプロファイルが見つかりません" as critical'
    exit 1
fi

# AppleScript用のリストを作成（表示名）
APPLE_SCRIPT_LIST=$(printf '"%s", ' "${PROFILE_NAMES[@]}")
APPLE_SCRIPT_LIST="{${APPLE_SCRIPT_LIST%, }}"

# プロファイル選択ダイアログを表示
SELECTED_NAME=$(osascript <<EOF
choose from list $APPLE_SCRIPT_LIST with prompt "Chromeプロファイルを選択してください:" with title "URL を開く"
EOF
)

# キャンセルされた場合
if [ "$SELECTED_NAME" = "false" ]; then
    exit 0
fi

# 選択された表示名から実際のプロファイルディレクトリを取得
SELECTED_PROFILE=""
for i in "${!PROFILE_NAMES[@]}"; do
    if [ "${PROFILE_NAMES[$i]}" = "$SELECTED_NAME" ]; then
        SELECTED_PROFILE="${PROFILES[$i]}"
        break
    fi
done

# プロファイルが特定できない場合
if [ -z "$SELECTED_PROFILE" ]; then
    osascript -e 'display alert "エラー" message "プロファイルの特定に失敗しました" as critical'
    exit 1
fi

# Chromeを指定プロファイルで起動
"$CHROME_PATH" --profile-directory="$SELECTED_PROFILE" "$URL" &> /dev/null &

exit 0
