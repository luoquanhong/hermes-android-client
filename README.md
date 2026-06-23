# Hermes Android Client (牧歌 · Muge)

AI-powered personal assistant Android client for Hermes Agent. A single-page web app packaged as an Android APK via Capacitor, providing a chat interface with SSE streaming, tool call visualization, and multi-theme support.

## Architecture

```text
Android APK (Capacitor WebView)
  └── index.html (vanilla JS, zero dependencies)
        └── Hermes Agent API (SSE streaming)
              └── Smart Router → Multiple LLM providers
```

The client is a WebView-based Android app. Native UI rewrite is planned.

## Features

- Chat interface with SSE streaming (real-time model responses)
- Tool call visualization (Terminal, Browser, Code, WebSearch)
- Multi-theme (Mint / Sky / Amber)
- Session management (create, edit title, clear, delete)
- Markdown rendering with tables and code blocks
- PWA support (installable to home screen)
- Model info display (model name, intent, provider, latency)

## Setup

### Prerequisites

- Node.js 18+
- Android SDK 34+ (for APK build)
- JDK 21
- A running Hermes Agent API server

### Configuration

Copy example configs and edit with your server details:

```bash
# 1. Capacitor config (server IP for allowNavigation)
cp capacitor.config.example.json capacitor.config.json
# Edit: replace YOUR_SERVER_IP with your server address

# 2. App runtime config (server URL)
cp web/app.config.example.js web/app.config.js
# Edit: replace YOUR_SERVER_IP with your server address

# 3. Android network security config (cleartext domains)
cp android/app/src/main/res/xml/network_security_config.example.xml \
   android/app/src/main/res/xml/network_security_config.xml
# Edit: replace YOUR_SERVER_IP with your server address
```

### Development (Web Preview)

```bash
# Start a local web server
cd web && python3 -m http.server 8080
# Open http://localhost:8080/index.html
```

### Build APK

```bash
npm install
npx cap sync android
cd android && ./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

## Project Structure

```text
web/
  index.html               # Main single-page app (vanilla JS, zero deps)
  app.config.example.js    # Runtime config template (server URL, origins)
  sw.js                    # Service Worker
  manifest.json            # PWA manifest
capacitor.config.example.json  # Capacitor build config template
android/                       # Android native project (Capacitor)
  app/src/                     # Android source + resources
tests/                         # Playwright E2E tests
```

## License

MIT
