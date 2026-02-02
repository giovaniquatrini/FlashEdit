import { OpenAIProvider } from './providers/openai.js';
import { OpenRouterProvider } from './providers/openrouter.js';
import { GroqProvider } from './providers/groq.js';
import { GoogleProvider } from './providers/google.js';

const providers = {
  openai: new OpenAIProvider(),
  openrouter: new OpenRouterProvider(),
  groq: new GroqProvider(),
  google: new GoogleProvider()
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "edit-with-ai",
    title: "Edit with AI...",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "edit-with-ai") {
    chrome.tabs.sendMessage(tab.id, { action: "open-overlay" });
  }
});

// Handle click on extension icon
chrome.action.onClicked.addListener((tab) => {
  chrome.tabs.sendMessage(tab.id, { action: "open-overlay" });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "process-text") {
    handleProcessText(request.payload).then(sendResponse);
    return true; // Keep channel open for async response
  }
});

async function handleProcessText(payload) {
  const { instruction, selectedText, contextText } = payload;
  const settings = (await chrome.storage.local.get('settings')).settings || {};
  
  const providerKey = settings.provider || 'openai';
  const provider = providers[providerKey];
  
  if (!provider) {
    return { error: `Provider ${providerKey} not found.` };
  }

  try {
    const result = await provider.process(instruction, selectedText, contextText, settings);
    return { outputText: result };
  } catch (error) {
    console.error('AI Processing Error:', error);
    return { error: error.message || 'Failed to process text with AI.' };
  }
}
