# cf_ai_voice_code_reviewer
Voice + chat AI code reviewer built on Cloudflare Workers AI


# cf_ai_voice_code_reviewer

A voice + chat AI code reviewer built on Cloudflare Workers AI. Ask coding questions or paste code by typing or speaking — the AI reviews it and remembers your conversation.

## Live Demo
🔗 (https://cf-ai-voice-code-reviewer.sanjana-shinde.workers.dev)

## Features
- 🎤 Voice input via Whisper (speech-to-text)
- 💬 Chat input for typing code or questions
- 🧠 Conversation memory per session via Durable Objects
- 🤖 Powered by Llama 3.3 on Cloudflare Workers AI
- 🎨 Clean dark UI hosted on Cloudflare Pages

## Architecture
```
Browser (Cloudflare Pages)
        │
        ▼
Cloudflare Worker
        │
        ├──▶ Workers AI Whisper   (voice → text)
        ├──▶ Workers AI Llama 3.3 (text → response)
        └──▶ Durable Object       (conversation memory)
```

## Tech Stack
- Cloudflare Workers — backend API
- Cloudflare Workers AI — Llama 3.3 + Whisper
- Cloudflare Durable Objects — session memory
- Cloudflare Pages — frontend hosting
- Vanilla HTML/CSS/JS — frontend

## Getting Started

### Prerequisites
- Node.js v18+
- Cloudflare account (free)
- Wrangler CLI

### Install Wrangler
```bash
npm install -g wrangler
wrangler login
```

### Clone and Run Locally
```bash
git clone https://github.com/Sanj026/cf_ai_voice_code_reviewer.git
cd cf_ai_voice_code_reviewer
wrangler dev
```
Then open http://localhost:8787 in your browser.

### Deploy to Cloudflare
```bash
wrangler deploy
```

## Project Structure
```
cf_ai_voice_code_reviewer/
├── src/
│   ├── worker.js          # Main Worker, API routes
│   ├── chatHistory.js     # Durable Object for memory
├── public/
│   ├── index.html         # Chat UI
│   ├── app.js             # Frontend logic + voice recording
│   ├── style.css          # Styling
├── wrangler.toml          # Cloudflare config
├── PROMPTS.md             # AI prompts used during development
└── README.md
```

## Usage
1. Open the app
2. Type a coding question or paste code and hit **Send**
3. Or click **🎤 Speak**, ask your question, click **⏹ Stop**
4. AI responds with feedback
5. Conversation is remembered for the session
6. Click **Clear Conversation** to start fresh