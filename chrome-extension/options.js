// Chrome Profile Opener - Options Script

document.addEventListener('DOMContentLoaded', async () => {
  const profileGrid = document.getElementById('profileGrid');
  const reloadBtn = document.getElementById('reloadBtn');
  const testConnectionBtn = document.getElementById('testConnectionBtn');
  const status = document.getElementById('status');
  const hostStatus = document.getElementById('hostStatus');

  // 初期読み込み
  await loadProfiles();
  await testConnection();

  // リロードボタン
  reloadBtn.addEventListener('click', async () => {
    await loadProfiles();
    showStatus('Profiles reloaded successfully!', false);
  });

  // 接続テストボタン
  testConnectionBtn.addEventListener('click', async () => {
    await testConnection();
  });

  async function loadProfiles() {
    try {
      // ストレージからプロファイル取得
      const result = await chrome.storage.local.get('profiles');
      const profiles = result.profiles || [];

      if (profiles.length === 0) {
        profileGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: #666; padding: 20px;">No profiles found. Please check Native Messaging Host installation.</div>';
        return;
      }

      // プロファイル表示
      profileGrid.innerHTML = '';
      profiles.forEach((profile, index) => {
        const card = document.createElement('div');
        card.className = 'profile-card';

        const header = document.createElement('div');
        header.className = 'profile-card-header';

        const icon = document.createElement('div');
        icon.className = 'profile-icon';
        icon.textContent = profile.name.charAt(0).toUpperCase();

        const info = document.createElement('div');
        info.className = 'profile-info';

        const name = document.createElement('div');
        name.className = 'profile-name';
        name.textContent = profile.name;

        const id = document.createElement('div');
        id.className = 'profile-id';
        id.textContent = profile.id;

        info.appendChild(name);
        info.appendChild(id);
        header.appendChild(icon);
        header.appendChild(info);
        card.appendChild(header);
        profileGrid.appendChild(card);
      });
    } catch (error) {
      console.error('Failed to load profiles:', error);
      profileGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: #c62828; padding: 20px;">Error loading profiles</div>';
    }
  }

  async function testConnection() {
    hostStatus.textContent = 'Testing connection...';

    try {
      // Native Messaging Host への接続テスト
      const port = chrome.runtime.connectNative('com.chrome.profile.opener');

      let messageReceived = false;

      port.onMessage.addListener((response) => {
        messageReceived = true;
        if (response && response.success) {
          hostStatus.innerHTML = '✅ <strong>Connected</strong> - Native Messaging Host is working correctly';
          hostStatus.style.color = '#2e7d32';
        } else {
          hostStatus.innerHTML = '⚠️ <strong>Connected but error</strong> - ' + (response.error || 'Unknown error');
          hostStatus.style.color = '#f57c00';
        }
        port.disconnect();
      });

      port.onDisconnect.addListener(() => {
        if (!messageReceived) {
          if (chrome.runtime.lastError) {
            hostStatus.innerHTML = '❌ <strong>Not Connected</strong> - ' + chrome.runtime.lastError.message;
          } else {
            hostStatus.innerHTML = '❌ <strong>Not Connected</strong> - Native host disconnected unexpectedly';
          }
          hostStatus.style.color = '#c62828';
        }
      });

      // テストメッセージ送信
      port.postMessage({ action: 'getProfiles' });

      // タイムアウト処理
      setTimeout(() => {
        if (!messageReceived) {
          port.disconnect();
          hostStatus.innerHTML = '❌ <strong>Timeout</strong> - No response from Native Messaging Host';
          hostStatus.style.color = '#c62828';
        }
      }, 5000);

    } catch (error) {
      console.error('Connection test failed:', error);
      hostStatus.innerHTML = '❌ <strong>Error</strong> - ' + error.message;
      hostStatus.style.color = '#c62828';
    }
  }

  function showStatus(message, isError) {
    status.textContent = message;
    status.className = 'status ' + (isError ? 'error' : 'success');
    status.style.display = 'block';

    setTimeout(() => {
      status.style.display = 'none';
    }, 3000);
  }
});
