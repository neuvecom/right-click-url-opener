// Chrome Profile Link Opener - Background Service Worker
// Handles context menu creation and Native Messaging communication

const NATIVE_HOST_NAME = 'com.chrome.profile.opener';
let profiles = [];

// 拡張機能インストール時の初期化
chrome.runtime.onInstalled.addListener(async () => {
  console.log('Chrome Profile Link Opener installed');

  // プロファイル情報を取得
  await loadProfiles();

  // コンテキストメニューを作成
  createContextMenus();
});

// 拡張機能起動時
chrome.runtime.onStartup.addListener(async () => {
  console.log('Chrome Profile Link Opener started');
  await loadProfiles();
  createContextMenus();
});

// Native Messaging経由でプロファイル情報を取得
async function loadProfiles() {
  try {
    const response = await sendNativeMessage({ action: 'getProfiles' });

    if (response && response.profiles) {
      profiles = response.profiles;
      console.log('Loaded profiles:', profiles);

      // ストレージに保存
      await chrome.storage.local.set({ profiles: profiles });
    } else {
      // フォールバック: デフォルト設定
      profiles = [
        { id: 'Default', name: 'Default Profile' },
        { id: 'Profile 1', name: 'Profile 1' },
        { id: 'Profile 2', name: 'Profile 2' }
      ];
      console.warn('Using fallback profiles');
    }
  } catch (error) {
    console.error('Failed to load profiles:', error);

    // ストレージから読み込み
    const stored = await chrome.storage.local.get('profiles');
    if (stored.profiles) {
      profiles = stored.profiles;
    } else {
      // フォールバック
      profiles = [
        { id: 'Default', name: 'Default Profile' }
      ];
    }
  }
}

// Native Messageを送信
function sendNativeMessage(message) {
  return new Promise((resolve, reject) => {
    try {
      const port = chrome.runtime.connectNative(NATIVE_HOST_NAME);

      port.onMessage.addListener((response) => {
        resolve(response);
        port.disconnect();
      });

      port.onDisconnect.addListener(() => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          reject(new Error('Native host disconnected'));
        }
      });

      port.postMessage(message);
    } catch (error) {
      reject(error);
    }
  });
}

// コンテキストメニューを作成
function createContextMenus() {
  // 既存のメニューをクリア
  chrome.contextMenus.removeAll(() => {
    // 親メニュー
    chrome.contextMenus.create({
      id: 'profile-opener-parent',
      title: 'Open in Chrome Profile',
      contexts: ['link']
    });

    // プロファイル別のサブメニュー
    profiles.forEach((profile, index) => {
      chrome.contextMenus.create({
        id: `profile-${profile.id}`,
        parentId: 'profile-opener-parent',
        title: profile.name,
        contexts: ['link']
      });
    });

    // セパレーター
    chrome.contextMenus.create({
      id: 'separator',
      parentId: 'profile-opener-parent',
      type: 'separator',
      contexts: ['link']
    });

    // プロファイル再読み込み
    chrome.contextMenus.create({
      id: 'reload-profiles',
      parentId: 'profile-opener-parent',
      title: '🔄 Reload Profiles',
      contexts: ['link']
    });

    console.log('Context menus created for', profiles.length, 'profiles');
  });
}

// コンテキストメニュークリック時の処理
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!info.linkUrl) {
    return;
  }

  // プロファイル再読み込み
  if (info.menuItemId === 'reload-profiles') {
    await loadProfiles();
    createContextMenus();

    // 通知
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: 'Profiles Reloaded',
      message: `Found ${profiles.length} profile(s)`,
      priority: 1
    });
    return;
  }

  // プロファイルIDを抽出
  const profileId = info.menuItemId.replace('profile-', '');
  const profile = profiles.find(p => p.id === profileId);

  if (!profile) {
    console.error('Profile not found:', profileId);
    return;
  }

  console.log('Opening URL in profile:', profile.name, info.linkUrl);

  // Native Messaging経由でURLを開く
  try {
    const response = await sendNativeMessage({
      action: 'openUrl',
      url: info.linkUrl,
      profileId: profile.id
    });

    if (response && response.success) {
      console.log('URL opened successfully');
    } else {
      console.error('Failed to open URL:', response?.error);

      // エラー通知
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: 'Error',
        message: response?.error || 'Failed to open URL',
        priority: 2
      });
    }
  } catch (error) {
    console.error('Native messaging error:', error);

    // フォールバック: 新しいタブで開く（同じプロファイル内）
    chrome.tabs.create({ url: info.linkUrl });

    // エラー通知
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: 'Native Host Error',
      message: 'Opening in current profile instead',
      priority: 2
    });
  }
});

// ストレージ変更監視（設定画面からの更新対応）
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.profiles) {
    profiles = changes.profiles.newValue || [];
    createContextMenus();
  }
});
