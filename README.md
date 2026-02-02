# ⚡ FlashEdit

**Edit with AI. Instantly.**

FlashEdit is an open-source Chrome extension that brings AI-powered text editing directly into your browser. Select text anywhere, give an instruction, and watch your content transform instantly.

## ✨ Features

- 🎯 **Inline Editing**: Edit text directly in any web editor (Notion, Gmail, GitHub, etc.)
- 🤖 **Multi-Provider Support**: Choose between OpenAI, Google Gemini, OpenRouter, or Groq
- ⚡ **Lightning Fast**: No context switching - edit right where you are
- 🔒 **Privacy First**: Your API keys stay local, no telemetry
- 🎨 **Smart Diff**: Preview changes before applying
- ↩️ **Undo Support**: Native undo/redo whenever possible
- 🎛️ **Customizable**: Configure presets, temperature, and more

## 🚀 Quick Start

### Installation

1. Download the latest release
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked" and select the extension folder

### Setup

1. Click the FlashEdit icon in your toolbar
2. Go to Options
3. Select your preferred AI provider
4. Enter your API key
5. Configure your model preferences

### Usage

1. Select any text on a webpage
2. Right-click and choose "Edit with FlashEdit" (or use your custom shortcut)
3. Enter your editing instruction (e.g., "make this more concise")
4. Click **Preview** to see the result
5. Click **Apply** to replace the text

## 🔧 Configuration

### Supported Providers

- **OpenAI**: GPT-5.1, GPT-3.5, and other models
- **Google**: Gemini 3 Pro, Gemini 3 Flash, and other models
- **OpenRouter**: Access to multiple model providers
- **Groq**: Fast inference with Llama and Mixtral, and other models

### Custom Shortcuts

FlashEdit doesn't set a default keyboard shortcut to avoid conflicts. You can set your own:

1. Go to `chrome://extensions/shortcuts`
2. Find FlashEdit
3. Set your preferred shortcut

## 🛠️ Development

### Prerequisites

- Node.js 18+
- npm or pnpm

### Build from Source

```bash
# Clone the repository
git clone https://github.com/yourusername/flashedit.git
cd flashedit

# Install dependencies
npm install

# Build the extension
npm run build

# For development with hot reload
npm run dev
```

### Project Structure

```
/extension
  /content          # Content scripts for selection & overlay
  /background       # Service worker & AI providers
  /options          # Options/settings page
  manifest.json     # Extension manifest
/docs               # Documentation
```

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) first.

## 🔒 Privacy & Security

- **No Telemetry**: We don't collect any usage data
- **Local Keys**: API keys are stored locally in Chrome storage
- **No Third-Party Services**: Your data only goes to your chosen AI provider
- **Open Source**: Audit the code yourself

## 📄 License

MIT License - see [LICENSE](LICENSE) for details

## 🙏 Acknowledgments

Built with modern web technologies and love for productivity.

---

**Made with ⚡ by the FlashEdit team**
