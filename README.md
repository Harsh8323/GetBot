# GetBot

GetBot builds embeddable support chatbots from public business websites. Start with a URL, refine the draft in plain English, test its answers, and publish it with a JavaScript snippet.

[Live app](https://getbot-studio.vercel.app) · [Chatbot studio](https://getbot-studio.vercel.app/studio)

## What you can do

- **Create a bot** from a public website URL or pasted page content.
- **Manage knowledge** by adding, refreshing, or removing source pages and editing the bot’s business reference.
- **Refine and test** the greeting, tone, and instructions. Use the draft preview to try conversations or the Test tab to check answers for expected facts.
- **Publish and embed** the bot on your website. Draft edits go live when you publish again.
- **Receive contact requests** in your workspace. Visitors can chat or leave a message without signing in.

## How answers are generated

GetBot uses retrieval-augmented generation (RAG). It splits source text into passages, generates embeddings with Gemini, and combines semantic similarity with keyword matching to select relevant passages for each question. It passes those passages to Gemini and streams the reply to the studio preview or embedded widget.

Each published bot includes a snapshot of its settings and knowledge. If a page is inaccessible to Gemini or doesn’t expose enough text, you can paste the relevant content into the studio.

## Tech stack

- **App** — Next.js App Router, React, TypeScript, and Zod
- **AI** — Google Gemini API for website analysis, embeddings, and response generation
- **Data and auth** — Supabase Auth, PostgreSQL, and pgvector
- **Email and hosting** — Mailjet SMTP and Vercel

## Run locally

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the environment

Copy `.env.example` to `.env.local` and fill in the values below.

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Server-side key for Gemini generation and embeddings |
| `GEMINI_MODEL` | Optional generation model override. Use a model that supports URL Context for website analysis. |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable or anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side Supabase secret or service role key |

Keep `.env.local` out of Git and keep the Gemini API key and Supabase service role key on the server.

### 3. Set up Supabase

For a new database, run [`schema.sql`](schema.sql) and then [`knowledge.sql`](knowledge.sql) in the Supabase SQL Editor. The first file creates the bot and contact-request tables. The second enables pgvector ranking and shared rate limits.

Enable email sign-in in Supabase Auth and add `http://localhost:3000` to the allowed redirect URLs. For a hosted instance, set the Auth Site URL to your production origin and add that origin to the redirect allowlist.

### 4. Start the app

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000). To check types or run a production build locally:

```bash
npm run typecheck
npm run build
npm start
```

## Embed a bot

In the studio, open your bot’s **Install** tab, publish the draft, and copy the generated snippet into your website. Use the snippet from your deployed GetBot instance so visitors can load it over HTTPS.

```html
<script
  defer
  src="https://getbot-studio.vercel.app/embed.js"
  data-bot="YOUR_BOT_ID"
></script>
```
