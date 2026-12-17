# Selah

Selah is a mobile-first React and TypeScript web app for exploring scripture with DeepSeek. A small Node server keeps the API key out of the browser. There is no verse database or offline selection.

## Run locally

Use Node.js 22.9+ and npm. From a fresh checkout, run these commands.

```sh
npm install
cp .env.example .env
```

Set `DEEPSEEK_API_KEY` in `.env` using a [DeepSeek API key](https://platform.deepseek.com/api_keys). You can override `DEEPSEEK_MODEL` with a compatible chat model. See the [provider documentation](https://api-docs.deepseek.com/).

Run `npm run dev` and open [localhost:3000](http://localhost:3000). Restart after source or configuration changes. The UI loads without a key, but choosing a mood, submitting text, exploring a topic and chatting all require a working DeepSeek connection.

## Use

Write a situation or tap a feeling or topic. Swipe between recommendations or use the arrow buttons. Each one has a short original phrase, a KJV quote, optional deeper reading and a separate conversation. Reference links open Bible Gateway for comparison. AI quotations and citations can be inaccurate.

## Checks and deployment

- `npm test` exercises the AI boundary using mocked responses.
- `npm run build` type-checks and bundles the browser app into `dist/`.
- `npm start` serves an existing build and the API. The server defaults to loopback and accepts `HOST` and `PORT`. A static file host alone cannot serve the API.
- This is a local app. Before exposing it publicly, restrict API access, set usage limits, use HTTPS and review provider privacy terms and crisis response behavior.

The server forwards descriptions, selected readings and recent chat to DeepSeek. It does not persist requests. Browser bookmarks store the complete generated reading, which can include personal context. Removing a bookmark deletes that local record. The Conversations tab lists successful reflections and completed exchanges stored in this browser, newest first. Reopening restores the selected verse and the separate chat for each passage. Deleting a conversation leaves bookmarks intact. Anyone with access to this browser profile can read this history.
