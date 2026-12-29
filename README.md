# SANDESH AI — Ultra Edition

A polished AI chat starter with a premium responsive interface.

## Features
- Real AI chat through the OpenAI Responses API
- Sandesh Genius and Sandesh Fast model presets (availability depends on your API account)
- Dark/light themes and settings panel
- Local chat history and history search
- Suggested prompts, image uploads and text/Markdown/CSV/JSON file context
- Response formatting, copy controls and conversation export
- Browser speech-to-text input where supported
- Responsive mobile sidebar

## Run locally
Requires Node.js 20+ and an OpenAI API key. Extract the ZIP, open a terminal in this folder, set `OPENAI_API_KEY` as an environment variable, run `npm start`, then visit http://localhost:3000. You can optionally set `OPENAI_MODEL` (default `gpt-5`). No extra npm packages are required.

The API key stays on the server. This is a local starter app, not a deployed public website. Web search and image generation are not connected. Browser speech recognition varies by browser. Chat history is saved in local browser storage. API usage may incur charges.

## Extra features in this edition
- Pin, rename (double-click a chat title), search, and delete individual chats.
- Stop an in-progress answer with the square stop button or Escape.
- Regenerate the latest answer, copy it, or download it as Markdown.
- Quick prompt starters for explaining, brainstorming, planning, and improving text.
- Choose response style and reply language; add custom response instructions.
- Export conversations as Markdown; settings and chat history are stored in this browser.
- Keyboard shortcuts: Ctrl/Cmd+K for a new chat, Ctrl/Cmd+F to search chats, Escape to close/stop.

The app still requires a valid API key and a compatible model enabled for that key. The browser-only history is not synced between devices.
