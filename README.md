<p align="center">
  <img src="icons/icon128.png" alt="FlashEdit Logo" width="128" />
</p>

# ⚡ FlashEdit

**Edit with AI. Instantly.**

FlashEdit is an open-source Chrome extension that brings AI-powered text editing directly into your browser. Select text anywhere, give an instruction, and watch your content transform instantly.

## ✨ Features

- 🎯 **Inline Editing**: Edit text directly in any web editor (Notion, Gmail, GitHub, etc.)
- 🤖 **Multi-Provider Support**: Integrates with OpenAI, Google Gemini, OpenRouter, and Groq.
- 🌍 **Multi-Language**: Fully localized in English and Portuguese (PT-BR).
- 🧠 **Context Awareness**: Optional "Expand Context" to let AI read the full page for better edits.
- 📝 **Markdown Support**: Choose between Markdown formatting or plain text output.
- ⚡ **Lightning Fast**: No context switching - edit right where you are.
- 🔒 **Privacy First**: Your API keys stay local in your browser. No telemetry.
- 🎨 **Smart UI**: Draggable overlay, auto-positioning, and model auto-loading.
- ↩️ **Undo Support**: Native undo/redo works in most editors.

## 🚀 Quick Start

### Installation

1. Clone or download this repository.
2. Open Chrome and go to `chrome://extensions/`.
3. Enable **"Developer mode"** (top right).
4. Click **"Load unpacked"** and select the `FlashEdit` folder.

### Setup

1. Click the FlashEdit icon in your toolbar (pin it for easy access).
2. Go to **Options** (right-click icon -> Options, or click and select settings).
3. Select your AI Provider (OpenAI, Google, etc.).
4. Enter your API Key.
5. Click **"Load Models"** to auto-fetch available models.
6. Configure your preferences (Language, Markdown, Temperature).

### Usage

1. **Select** any text on a webpage.
2. Click the **FlashEdit icon** in the toolbar (or set a keyboard shortcut).
3. Enter your instruction (e.g., *"Fix grammar"*, *"Translate to Spanish"*, *"Make it punchy"*).
4. (Optional) Check **"Expand context"** if the AI needs to read the whole page.
5. Click **Preview**.
6. If you like it, click **Apply**.

## 🔧 Configuration

### Supported Providers

- **OpenAI**: GPT-5.1, GPT-4.1, and other models
- **Google**: Gemini 3 Pro, Gemini 3 Flash, and other models
- **OpenRouter**: Access to multiple model providers
- **Groq**: Fast inference with Llama and Mixtral, and other models

### Custom Shortcuts

FlashEdit doesn't enforce a default shortcut to avoid conflicts. To set one:
1. Go to `chrome://extensions/shortcuts`
2. Find **FlashEdit**.
3. Click the pen icon and press your desired combination (e.g., `Alt+J` or `Ctrl+Shift+E`).

## 🛠️ Development

### Project Structure

```
/FlashEdit
  /background       # Service worker & AI providers logic
  /content          # Content scripts (overlay, text selection, DOM manipulation)
  /options          # Settings page (Vue-like vanilla JS + CSS)
  /icons            # App icons
  manifest.json     # Chrome Extension V3 Manifest
```

### Building Not Required
This makes use of standard web technologies (ES6 Modules). No build step (Webpack/Vite) is currently required, making it easy to hack on!

## 🤝 Contributing

Contributions are welcome!
1. Fork the repo.
2. Create a feature branch.
3. Submit a Pull Request.

## 🔒 Privacy & Security

- **No Telemetry**: We don't collect usage data.
- **Local Storage**: API keys are stored in `chrome.storage.local`.
- **Direct Connection**: The extension talks directly to the AI APIs; no middleman server.

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

---

**Made with ⚡ by the FlashEdit team**
