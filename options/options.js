// Translations
const i18n = {
  pt: {
    settings_title: 'Configurações do FlashEdit',
    language_label: 'Idioma',
    provider_label: 'Provedor de IA',
    api_key_label: 'Chave da API',
    model_label: 'Modelo',
    temperature_label: 'Temperatura (0.0 - 1.0)',
    temperature_hint: 'Valores mais altos tornam a saída mais criativa, valores menores mais determinísticos.',
    output_format_label: 'Formato de Saída',
    use_markdown: 'Gerar texto em Markdown',
    markdown_hint: 'Quando ativado, a IA formatará o texto usando Markdown. Desativado = texto plano.',
    shortcuts_title: 'Atalhos',
    shortcuts_desc: 'Para configurar um atalho de teclado, acesse:',
    save_button: 'Salvar Configurações',
    saved_message: 'Configurações salvas!'
  },
  en: {
    settings_title: 'FlashEdit Settings',
    language_label: 'Language',
    provider_label: 'AI Provider',
    api_key_label: 'API Key',
    model_label: 'Model',
    temperature_label: 'Temperature (0.0 - 1.0)',
    temperature_hint: 'Higher values make output more creative, lower values more deterministic.',
    output_format_label: 'Output Format',
    use_markdown: 'Generate text in Markdown',
    markdown_hint: 'When enabled, AI will format text using Markdown. Disabled = plain text.',
    shortcuts_title: 'Shortcuts',
    shortcuts_desc: 'To configure a keyboard shortcut, go to:',
    save_button: 'Save Settings',
    saved_message: 'Settings saved!'
  }
};

let currentLang = 'pt';

function applyTranslations(lang) {
  currentLang = lang;
  const translations = i18n[lang] || i18n.pt;
  
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[key]) {
      el.textContent = translations[key];
    }
  });
  
  // Update page title
  document.title = lang === 'pt' ? 'FlashEdit - Configurações' : 'FlashEdit - Settings';
}

document.getElementById('language').addEventListener('change', (e) => {
  applyTranslations(e.target.value);
});

document.getElementById('provider').addEventListener('change', (e) => {
  const provider = e.target.value;
  document.querySelectorAll('.provider-config').forEach(el => el.style.display = 'none');
  document.getElementById(`config-${provider}`).style.display = 'block';
});

function saveOptions() {
  const settings = {
    language: document.getElementById('language').value,
    provider: document.getElementById('provider').value,
    openaiKey: document.getElementById('openaiKey').value,
    openaiModel: document.getElementById('openaiModel').value,
    openrouterKey: document.getElementById('openrouterKey').value,
    openrouterModel: document.getElementById('openrouterModel').value,
    groqKey: document.getElementById('groqKey').value,
    groqModel: document.getElementById('groqModel').value,
    googleKey: document.getElementById('googleKey').value,
    googleModel: document.getElementById('googleModel').value,
    temperature: document.getElementById('temperature').value || '0.7',
    useMarkdown: document.getElementById('useMarkdown').checked
  };

  chrome.storage.local.set({ settings }, () => {
    const status = document.getElementById('status');
    status.textContent = i18n[currentLang].saved_message;
    setTimeout(() => { status.textContent = ''; }, 2000);
  });
}

function restoreOptions() {
  chrome.storage.local.get('settings', (data) => {
    const s = data.settings || {};
    
    // Restore language (default: pt)
    const lang = s.language || 'pt';
    document.getElementById('language').value = lang;
    applyTranslations(lang);
    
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
    document.getElementById('useMarkdown').checked = s.useMarkdown || false;

    // Trigger change to show correct config
    document.getElementById('provider').dispatchEvent(new Event('change'));
  });
}

document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('save').addEventListener('click', saveOptions);
