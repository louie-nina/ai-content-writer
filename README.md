# ✍️ AI Content Writer

Generate platform-tailored content with Claude — drafts for LinkedIn, Twitter, blog posts, and email, written in the tone of your choice and saved to your personal history.

Built with Next.js 16 App Router, MongoDB Atlas, NextAuth, Tailwind, Recharts, and the Anthropic Claude API.

## Features

- 🔐 **Email + password authentication** — bcrypt-hashed passwords, JWT sessions
- ✨ **Streaming generation** — content appears as Claude writes it
- 🎯 **4 platforms** — LinkedIn, Twitter/X, Blog, Email (each with its own length + style rules)
- 🎨 **4 tones** — Professional, Casual, Funny, Inspirational
- 🔁 **Refine in place** — ask Claude to "make it shorter", "add a CTA", "translate to English"
- 📚 **History** — every draft is saved, filtered by platform, with one-click copy
- 📊 **Dashboard stats** — total drafts, finalized count, top platform chart
- 🎨 **Polished UI** — skeleton loaders, empty states, sticky header, hover transitions

## Stack

| Layer        | Tech                                    |
| ------------ | --------------------------------------- |
| Framework    | Next.js 16 (App Router) + React 19      |
| Language     | TypeScript                              |
| Styling      | Tailwind CSS 4                          |
| Database     | MongoDB Atlas (via Mongoose)            |
| Auth         | NextAuth.js (Credentials + JWT)         |
| AI           | Claude (Opus 4.7) via `@anthropic-ai/sdk` |
| Charts       | Recharts                                |
| Hosting      | Vercel                                  |

## Project structure

```
ai-content-writer/
├── lib/
│   ├── mongodb.ts        # cached Mongo connection
│   ├── auth.ts           # NextAuth Credentials config
│   ├── anthropic.ts      # Claude client + prompt builders
│   └── platforms.ts      # platform + tone constants
├── models/
│   ├── User.ts
│   └── Post.ts
├── types/
│   └── next-auth.d.ts    # session type augmentation
└── app/
    ├── layout.tsx
    ├── page.tsx          # landing → redirects to /dashboard if authed
    ├── providers.tsx     # client SessionProvider
    ├── login/page.tsx
    ├── register/page.tsx
    ├── dashboard/
    │   ├── page.tsx          # server, auth-gated
    │   └── DashboardClient.tsx
    └── api/
        ├── auth/[...nextauth]/route.ts
        ├── register/route.ts
        ├── generate/route.ts     # streams Claude output
        └── posts/
            ├── route.ts          # GET, POST
            └── [id]/route.ts     # PATCH, DELETE
```

## Local setup

1. Clone the repo and install:

   ```bash
   npm install
   ```

2. Create `.env.local` with:

   ```
   MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/ai-content-writer?retryWrites=true&w=majority
   ANTHROPIC_API_KEY=sk-ant-...
   NEXTAUTH_SECRET=<openssl rand -base64 32>
   NEXTAUTH_URL=http://localhost:3000
   ```

3. Run the dev server:

   ```bash
   npm run dev
   ```

4. Open <http://localhost:3000> and register a user.

## Deploy to Vercel

1. Push the repo to GitHub.
2. On <https://vercel.com/new>, import the repo.
3. Add the same env vars under **Settings → Environment Variables**.
4. First deploy will assign a URL like `https://ai-content-writer-xxx.vercel.app` — update `NEXTAUTH_URL` to that URL and redeploy.

## Security notes

- Passwords are stored as bcrypt hashes (10 rounds) — never in plaintext.
- All API routes derive `userId` from the JWT session — request bodies are never trusted.
- `.env.local` is gitignored. Never commit secrets.
- The `ANTHROPIC_API_KEY` is server-side only — the browser bundle never sees it.

## Switching the Claude model

Edit `lib/anthropic.ts`:

```ts
export const CLAUDE_MODEL = "claude-opus-4-7";          // most capable
// export const CLAUDE_MODEL = "claude-sonnet-4-6";     // balanced
// export const CLAUDE_MODEL = "claude-haiku-4-5-20251001"; // fastest, cheapest
```

For content-writing tasks, Haiku is usually enough and runs ~10× cheaper than Opus.

## License

MIT
