# Kotha AI

A personal ChatGPT-style text chat app, with a responsive interface, Bengali/English/Banglish prompts, streamed responses, stop generation, browser-local history and search, deletion, copy, Markdown export, code blocks, and light/dark themes. Requires Node.js 24+. No dependencies.

## GitHub Pages

Visit https://abdurrohimanabrar-bit.github.io/Kotha-Ai/ . GitHub Pages serves the root `index.html`, which loads assets with relative paths so the repository subpath works. `.nojekyll` prevents README/theme rendering.

The Pages version is a browser-only, rule-based bot: greetings, two-number arithmetic, and prepared learning/coding/planning tips. It requires no API key or backend and makes no AI API requests. It is not a generative AI model. Chat history, copy, stop, search, themes and export work in the browser. Keep Pages configured to deploy from `main` → `/ (root)`.

`public/index.html` remains the Node-server entry point; root `index.html` selects local mode and loads `public/local.js`. Update both entry points when changing shared markup.

## Run

1. Run `npm start`.
2. Open http://localhost:3000 on the same computer.
3. Without an API key, the app shows clearly labelled prepared demo responses.

## Enable real AI

Copy `.env.example` to `.env`, set `OPENAI_API_KEY` privately and choose an available `OPENAI_MODEL`. Restart with `npm start`. The default is `gpt-4.1-mini`; model access depends on your OpenAI account. API usage may require billing separately from your ChatGPT plan. Never paste a key into a chat or commit it to source control.

The browser sends conversation history to the app server. The server calls OpenAI's Responses API, requests streaming with `store:false`, and relays events to the browser. Credentials never leave the server for the browser. Replies use the language of the prompt. The live API path needs your key and has not been verified against a paid account.

## Scope

Personal prototype, intended for a local machine or authenticated owner-only Cloud preview. It has no public-user authentication, account sync, persistent server database, per-user rate limiting, web search, image generation, file upload, or voice. Add authentication, rate limits and spending controls before public deployment. Browser storage is not encrypted and is shared by users of the same browser profile. Lasting model memory is not implemented; submitted conversation context is capped at 100 messages and 120,000 characters. Stop cancels the stream, though a provider may still bill work already performed. Markdown rendering supports bold text and fenced code, not full Markdown.

## Validation

Run `npm test` for request validation, demo streaming, origin enforcement, and static secret-file protection.

## Research notes

Reviewed official resources before implementation:

- Google Gemini overview: https://gemini.google/overview/ — describes the conversational interface to an LLM, writing, coding, learning and planning use cases, and factual limitations.
- OpenAI text generation: https://developers.openai.com/api/docs/guides/text — documents the Responses API, inputs, model selection and instructions.
- Tried the ChatGPT overview and Anthropic/Claude overview and documentation; their pages returned HTTP 403 in this environment. No claim of hands-on comparison of those products is made.

Design conclusions: keep the composer central, preserve multi-turn context, make loading and interruption visible, separate browser history from model context, and label demo output honestly. This app recreates common chat interactions; it is not OpenAI's proprietary ChatGPT product or a newly trained foundation model.

## WordPress plugin

Download [wordpress/kotha-ai.zip](wordpress/kotha-ai.zip) and install via **Plugins → Add New Plugin → Upload Plugin**, then activate. Add a **Shortcode** block with `[kotha_ai]` to a page (Elementor: Shortcode widget). Optional height: `[kotha_ai height="900"]`. Use a full-width page template if desired.

Plugin source is in `wordpress/kotha-ai/`. This packages the API-free, rule-based browser version, isolated from theme styling in a same-origin iframe. No Node server is needed. Browser embedding, asset loading, local replies and saved history were tested; activation on a real WordPress installation has not been tested in this environment. Custom plugin installation must be available on your hosting plan.

## WordPress theme

Download [wordpress/kotha-ai-theme.zip](wordpress/kotha-ai-theme.zip). In WordPress use **Appearance → Themes → Add New Theme → Upload Theme → Install Now → Activate**. The homepage shows the chatbot directly, without a shortcode or plugin. Activating it changes your site's theme appearance; other posts/pages use a basic content layout. Existing content is retained. Custom theme uploads must be supported by your hosting plan.

Theme source: `wordpress/kotha-ai-theme/`. It includes the same API-free, limited rule-based chatbot. Actual WordPress theme activation has not been tested here.
