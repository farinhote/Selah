# Selah

Selah is a mobile-first web app that helps people find Scripture for what they’re going through. I built it as a **full-stack portfolio project** to showcase my work in quick prototyping of product design, frontend engineering, AI integration and deployment.

The design starts with a question. How much time and attention does someone have right now? A reader can take away a single phrase, spend a few minutes with a passage or come back later to continue a conversation about a particular verse.

## Try the experience

1. Write something like *I have a difficult conversation tomorrow and I’m worried I’ll say the wrong thing.* Press Enter to watch the landscape fade into the conversation.
2. Swipe through the suggested verses or use the arrows. Open **Read deeper** to see the surrounding passage and a question for reflection.
3. Ask a follow-up about one verse, switch to another, then switch back. Each verse keeps its own discussion.
4. Bookmark a verse and reload the page. **Conversations** restores the original situation and its discussions. **Saved** lets you revisit individual readings.

## What this project demonstrates

| Skill                          | Implementation                                                                                                                                                                           | Explore the code                                                         |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Product and interaction design | The opening screen gives way to a focused reader. Touch gestures, keyboard controls and reduced-motion support let people navigate in different ways.                                    | [App](src/app.tsx) · [Styles](src/app.css)                               |
| Creative coding                | A seeded Canvas 2D drawing routine keeps the mountains and trees in place as daylight changes to a starry night.                                                                         | [Landscape renderer](src/art.tsx)                                        |
| React and TypeScript           | Each recommendation has its own message history. The reader restores the selected verse and its conversation from browser storage.                                                       | [Reader](src/Reader.tsx) · [History](src/history.ts)                     |
| Internationalization           | English and European Portuguese share a typed translation dictionary. The selected language also guides new AI responses.                                                                | [Language settings](src/i18n.tsx) · [API client](src/api.ts)             |
| Backend and AI integration     | A Node.js server keeps credentials server-side, validates requests and checks the structure of generated readings. Follow-ups include the selected passage and up to 11 recent messages. | [Server](server.js) · [AI integration](ai.js)                            |
| Testing and deployment         | Mocked API tests cover prompts, validation and failures. A multi-stage Docker build bundles the frontend with esbuild and runs the service as an unprivileged user.                      | [Tests](ai.test.js) · [Dockerfile](Dockerfile) · [Compose](compose.yaml) |

## Run the showcase

For live recommendations and chat, set `DEEPSEEK_API_KEY` in a local `.env` file. The optional `DEEPSEEK_MODEL` setting defaults to `deepseek-flash`. [Get an API key](https://platform.deepseek.com/api_keys)

From the repository root, create the file if needed, then edit it to add your key.

```sh
cp -n .env.example .env
```

### Docker Compose

```sh
docker compose up -d --build
```

Open [127.0.0.1:3010](http://127.0.0.1:3010). A reverse proxy on the same host can forward the entire site, including `/api`, to this address. To start the container again after stopping it, run `docker start selah`.

### Local development

Use Node.js 22.9+ and npm. You can explore the interface, run the tests and build the project without an API key.

```sh
npm install --include=dev
npm test
npm run dev
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). Restart the development server after editing source files, prompts or environment variables. To try the production build, stop the development server, run `npm run build`, then run `npm start`.

## Design trade-offs

- **Scripture accuracy.** The model selects passages and generates their wording. The KJV and ARC labels identify the requested editions. Reference links open Bible Gateway so readers can check quotations and citations.
- **Privacy and persistence.** The server sends the situation, selected reading and recent chat to DeepSeek as needed. Conversations and bookmarks stay in the current browser profile, where anyone with access to that profile can read them. Clearing site data removes them.
- **Public access.** The demo API has no built-in authentication or rate limiting. Anyone who can reach it can consume the configured API quota. For a private showcase, restrict access to the site and API at the reverse proxy.
