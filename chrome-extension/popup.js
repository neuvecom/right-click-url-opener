// Chrome Profile Opener - Popup Script

document.addEventListener('DOMContentLoaded', async () => {
  const loading = document.getElementById('loading');
  const content = document.getElementById('content');
  const profileList = document.getElementById('profileList');
  const reloadBtn = document.getElementById('reloadBtn');
  const status = document.getElementById('status');

  // プロファイルを読み込み
  await loadProfiles();

  // リロードボタン
  reloadBtn.addEventListener('click', async () => {
    await loadProfiles();
    showStatus('Profiles reloaded!', false);
  });

  async function loadProfiles() {
    try {
      loading.style.display = 'block';
      content.style.display = 'none';

      // ストレージからプロファイル取得
      const result = await chrome.storage.local.get('profiles');
      const profiles = result.profiles || [];

      if (profiles.length === 0) {
        showStatus('No profiles found. Please check Native Messaging Host.', true);
        return;
      }

      // プロファイル表示
      profileList.innerHTML = '';
      profiles.forEach((profile, index) => {
        const item = document.createElement('div');
        item.className = 'profile-item';

        const icon = document.createElement('div');
        icon.className = 'profile-icon';
        icon.textContent = profile.name.charAt(0).toUpperCase();

        const name = document.createElement('div');
        name.className = 'profile-name';
        name.textContent = profile.name;

        item.appendChild(icon);
        item.appendChild(name);
        profileList.appendChild(item);
      });

      loading.style.display = 'none';
      content.style.display = 'block';
    } catch (error) {
      console.error('Failed to load profiles:', error);
      showStatus('Error loading profiles', true);
    }
  }

  function showStatus(message, isError) {
    status.textContent = message;
    status.className = isError ? 'status error' : 'status';
    status.style.display = 'block';

    setTimeout(() => {
      status.style.display = 'none';
    }, 3000);
  }
});
