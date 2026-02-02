// Translations
const i18n = {
  pt: {
    settings_title: 'FlashEdit',
    settings_subtitle: 'Configure sua experiência de edição com IA',
    language_label: 'Idioma',
    provider_label: 'Provedor de IA',
    api_key_label: 'Chave da API',
    model_label: 'Modelo',
    settings_card_title: 'Configurações',
    temperature_label: 'Temperatura',
    temperature_hint: 'Valores entre 0.0 e 1.0. Mais alto = mais criativo.',
    use_markdown: 'Gerar em Markdown',
    markdown_hint: 'Formata a saída com títulos, listas e negrito',
    shortcuts_title: 'Atalhos',
    shortcuts_desc: 'Para configurar um atalho de teclado, acesse:',
    save_button: 'Salvar Configurações',
    saved_message: 'Configurações salvas com sucesso!',
    load_models: 'Carregar Modelos',
    loading: 'Carregando...',
    models_loaded: 'modelos carregados',
    load_error: 'Erro ao carregar: ',
    api_key_required: 'Insira a chave da API primeiro'
  },
  en: {
    settings_title: 'FlashEdit',
    settings_subtitle: 'Configure your AI editing experience',
    language_label: 'Language',
    provider_label: 'AI Provider',
    api_key_label: 'API Key',
    model_label: 'Model',
    settings_card_title: 'Settings',
    temperature_label: 'Temperature',
    temperature_hint: 'Values between 0.0 and 1.0. Higher = more creative.',
    use_markdown: 'Generate in Markdown',
    markdown_hint: 'Formats output with headings, lists and bold',
    shortcuts_title: 'Shortcuts',
    shortcuts_desc: 'To configure a keyboard shortcut, go to:',
    save_button: 'Save Settings',
    saved_message: 'Settings saved successfully!',
    load_models: 'Load Models',
    loading: 'Loading...',
    models_loaded: 'models loaded',
    load_error: 'Error loading: ',
    api_key_required: 'Enter API key first'
  }
};

let currentLang = 'pt';
let currentProvider = 'openai';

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
  
  // Update language buttons
  document.querySelectorAll('.language-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
}

// Language buttons
document.querySelectorAll('.language-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    applyTranslations(btn.dataset.lang);
  });
});

// Provider tabs
document.querySelectorAll('.provider-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    currentProvider = tab.dataset.provider;
    
    // Update tabs
    document.querySelectorAll('.provider-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    
    // Update configs
    document.querySelectorAll('.provider-config').forEach(c => c.classList.remove('active'));
    document.getElementById(`config-${currentProvider}`).classList.add('active');
  });
});

function showStatus(message, type = 'success') {
  const el = document.getElementById('status-message');
  el.textContent = message;
  el.className = `status-message show ${type}`;
  
  setTimeout(() => {
    el.classList.remove('show');
  }, 3000);
}

function populateDatalist(listId, models) {
  const datalist = document.getElementById(listId);
  datalist.innerHTML = '';
  models.forEach(model => {
    const option = document.createElement('option');
    option.value = model;
    datalist.appendChild(option);
  });
}

function updateModelStatus(provider, status, message, count = 0) {
  const statusEl = document.getElementById(`${provider}ModelStatus`);
  const btn = document.getElementById(`load${provider.charAt(0).toUpperCase() + provider.slice(1)}Models`);
  
  if (status === 'loading') {
    statusEl.innerHTML = '<div class="loading-spinner"></div> ' + i18n[currentLang].loading;
    statusEl.className = 'model-status';
    btn.disabled = true;
  } else if (status === 'success') {
    statusEl.innerHTML = `✓ ${count} ${i18n[currentLang].models_loaded}`;
    statusEl.className = 'model-status success';
    btn.disabled = false;
  } else if (status === 'error') {
    statusEl.innerHTML = `✗ ${message}`;
    statusEl.className = 'model-status error';
    btn.disabled = false;
  } else {
    statusEl.innerHTML = '';
    btn.disabled = false;
  }
}

// Model Loading Functions
async function loadOpenAIModels() {
  const apiKey = document.getElementById('openaiKey').value;
  if (!apiKey) {
    showStatus(i18n[currentLang].api_key_required, 'error');
    return;
  }
  
  updateModelStatus('openai', 'loading');
  try {
    const res = await fetch('https://api.openai.com/v1/models', {
      headers: { 'Authorization': `Bearer ${apiKey}` }
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error.message);
    
    const models = data.data
      .filter(m => m.id.includes('gpt') || m.id.includes('o1') || m.id.includes('o3'))
      .map(m => m.id)
      .sort();
      
    populateDatalist('openaiModelsList', models);
    updateModelStatus('openai', 'success', null, models.length);
  } catch (error) {
    updateModelStatus('openai', 'error', error.message);
  }
}

async function loadOpenRouterModels() {
  updateModelStatus('openrouter', 'loading');
  try {
    const res = await fetch('https://openrouter.ai/api/v1/models');
    const data = await res.json();
    if (data.error) throw new Error(data.error.message);
    
    const models = data.data.map(m => m.id).sort();
    populateDatalist('openrouterModelsList', models);
    updateModelStatus('openrouter', 'success', null, models.length);
  } catch (error) {
    updateModelStatus('openrouter', 'error', error.message);
  }
}

async function loadGroqModels() {
  const apiKey = document.getElementById('groqKey').value;
  if (!apiKey) {
    showStatus(i18n[currentLang].api_key_required, 'error');
    return;
  }
  
  updateModelStatus('groq', 'loading');
  try {
    const res = await fetch('https://api.groq.com/openai/v1/models', {
      headers: { 'Authorization': `Bearer ${apiKey}` }
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    
    const models = data.data.map(m => m.id).sort();
    populateDatalist('groqModelsList', models);
    updateModelStatus('groq', 'success', null, models.length);
  } catch (error) {
    updateModelStatus('groq', 'error', error.message);
  }
}

async function loadGoogleModels() {
  const apiKey = document.getElementById('googleKey').value;
  if (!apiKey) {
    showStatus(i18n[currentLang].api_key_required, 'error');
    return;
  }

  updateModelStatus('google', 'loading');
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await res.json();
    if (data.error) throw new Error(data.error.message);
    
    const models = data.models
      .filter(m => m.name.includes('gemini'))
      .map(m => m.name.replace('models/', ''))
      .sort();
      
    populateDatalist('googleModelsList', models);
    updateModelStatus('google', 'success', null, models.length);
  } catch (error) {
    updateModelStatus('google', 'error', error.message);
  }
}

// Event Listeners for Load Buttons
document.getElementById('loadOpenAIModels').addEventListener('click', loadOpenAIModels);
document.getElementById('loadOpenRouterModels').addEventListener('click', loadOpenRouterModels);
document.getElementById('loadGroqModels').addEventListener('click', loadGroqModels);
document.getElementById('loadGoogleModels').addEventListener('click', loadGoogleModels);

function saveOptions() {
  const settings = {
    language: currentLang,
    provider: currentProvider,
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
    showStatus(i18n[currentLang].saved_message, 'success');
  });
}

function restoreOptions() {
  chrome.storage.local.get('settings', (data) => {
    const s = data.settings || {};
    
    // Restore language
    currentLang = s.language || 'pt';
    applyTranslations(currentLang);
    
    // Restore provider
    currentProvider = s.provider || 'openai';
    document.querySelectorAll('.provider-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.provider === currentProvider);
    });
    document.querySelectorAll('.provider-config').forEach(c => {
      c.classList.toggle('active', c.id === `config-${currentProvider}`);
    });
    
    // Restore values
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
  });
}

document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('save').addEventListener('click', saveOptions);
