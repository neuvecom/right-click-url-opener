#!/usr/bin/env python3
"""
Chrome Profile Opener - Native Messaging Host
Handles communication between Chrome Extension and macOS system
"""

import sys
import json
import struct
import subprocess
import os
from pathlib import Path

# Chrome実行ファイルのパス
CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
CHROME_DATA_DIR = os.path.expanduser("~/Library/Application Support/Google/Chrome")


def send_message(message):
    """拡張機能にメッセージを送信"""
    encoded_message = json.dumps(message).encode('utf-8')
    sys.stdout.buffer.write(struct.pack('I', len(encoded_message)))
    sys.stdout.buffer.write(encoded_message)
    sys.stdout.buffer.flush()


def read_message():
    """拡張機能からメッセージを受信"""
    text_length_bytes = sys.stdin.buffer.read(4)

    if len(text_length_bytes) == 0:
        return None

    text_length = struct.unpack('I', text_length_bytes)[0]
    text = sys.stdin.buffer.read(text_length).decode('utf-8')

    return json.loads(text)


def get_chrome_profiles():
    """Chromeプロファイル情報を取得"""
    profiles = []

    # Defaultプロファイル
    default_dir = Path(CHROME_DATA_DIR) / "Default"
    if default_dir.exists():
        profile_name = get_profile_name(default_dir)
        profiles.append({
            'id': 'Default',
            'name': profile_name or 'Default Profile'
        })

    # Profile 1, Profile 2, ...
    for i in range(1, 11):
        profile_dir = Path(CHROME_DATA_DIR) / f"Profile {i}"
        if profile_dir.exists():
            profile_name = get_profile_name(profile_dir)
            profiles.append({
                'id': f'Profile {i}',
                'name': profile_name or f'Profile {i}'
            })

    return profiles


def get_profile_name(profile_dir):
    """Preferencesファイルからプロファイル名を取得"""
    prefs_file = profile_dir / "Preferences"

    if not prefs_file.exists():
        return None

    try:
        with open(prefs_file, 'r', encoding='utf-8') as f:
            prefs = json.load(f)
            return prefs.get('profile', {}).get('name')
    except Exception as e:
        print(f"Error reading preferences: {e}", file=sys.stderr)
        return None


def open_url_in_profile(url, profile_id):
    """指定プロファイルでURLを開く"""
    try:
        # Chromeを起動
        subprocess.Popen(
            [CHROME_PATH, f"--profile-directory={profile_id}", url],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )
        return True, None
    except Exception as e:
        return False, str(e)


def main():
    """メイン処理"""
    # ログファイル設定（デバッグ用）
    log_file = os.path.expanduser("~/Library/Logs/chrome-profile-opener.log")

    try:
        # メッセージを受信
        message = read_message()

        if message is None:
            return

        action = message.get('action')

        # プロファイル取得
        if action == 'getProfiles':
            profiles = get_chrome_profiles()
            send_message({
                'success': True,
                'profiles': profiles
            })

        # URL を開く
        elif action == 'openUrl':
            url = message.get('url')
            profile_id = message.get('profileId')

            if not url or not profile_id:
                send_message({
                    'success': False,
                    'error': 'Missing url or profileId'
                })
                return

            success, error = open_url_in_profile(url, profile_id)

            if success:
                send_message({
                    'success': True,
                    'message': f'Opened {url} in {profile_id}'
                })
            else:
                send_message({
                    'success': False,
                    'error': error
                })

        # 不明なアクション
        else:
            send_message({
                'success': False,
                'error': f'Unknown action: {action}'
            })

    except Exception as e:
        # エラーログ
        with open(log_file, 'a') as f:
            f.write(f"Error: {str(e)}\n")

        send_message({
            'success': False,
            'error': str(e)
        })


if __name__ == '__main__':
    main()
