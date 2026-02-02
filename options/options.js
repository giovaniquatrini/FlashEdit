document.getElementById('provider').addEventListener('change', (e) => {
  const provider = e.target.value;
  document.querySelectorAll('.provider-config').forEach(el => el.style.display = 'none');
  document.getElementById(`config-${provider}`).style.display = 'block';
});

function saveOptions() {
  const settings = {
    provider: document.getElementById('provider').value,
    openaiKey: document.getElementById('openaiKey').value,
    openaiModel: document.getElementById('openaiModel').value,
    openrouterKey: document.getElementById('openrouterKey').value,
    openrouterModel: document.getElementById('openrouterModel').value,
    groqKey: document.getElementById('groqKey').value,
    groqModel: document.getElementById('groqModel').value,
    googleKey: document.getElementById('googleKey').value,
    googleModel: document.getElementById('googleModel').value,
    temperature: document.getElementById('temperature').value || '0.7'
  };

  chrome.storage.local.set({ settings }, () => {
    const status = document.getElementById('status');
    status.textContent = 'Settings saved!';
    setTimeout(() => { status.textContent = ''; }, 2000);
  });
}

function restoreOptions() {
  chrome.storage.local.get('settings', (data) => {
    if (!data.settings) return;
    const s = data.settings;
    
    document.getElementById('provider').value = s.provider || 'openai';
    document.getElementById('openaiKey').value = s.openaiKey || '';
    document.getElementById('openaiModel').value = s.openaiModel || '';
    document.getElementById('openrouterKey').value = s.openrouterKey || '';
    document.getElementById('openrouterModel').value = s.openrouterModel || '';
    document.getElementById('groqKey').value = s.groqKey || '';
    document.getElementById('groqModel').value = s.groqModel || '';
    document.getElementById('googleKey').value = s.googleKey || '';
    document.getElementById('googleModel').value = s.googleModel || '';
    document.getElementById('temperature').value = s.temperature || '0.7';

    // Trigger change to show correct config
    document.getElementById('provider').dispatchEvent(new Event('change'));
  });
}

document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('save').addEventListener('click', saveOptions);
