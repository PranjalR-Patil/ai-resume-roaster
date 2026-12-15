# Setup tutorial

You need Node.js 20.9 or newer. Everything below is free to set up. Keep all keys private: they go in `.env.local`, which Git ignores.

## 1. Install

```bash
npm install
cp .env.example .env.local
```

Open `.env.local` in an editor. You will fill it in over the next steps.

## 2. AI key (Claude)

**Option A: Vercel AI Gateway (what this project expects)**
1. In the Vercel dashboard open **AI Gateway** and go to **API Keys**.
2. Create a key and paste it as `AI_GATEWAY_API_KEY`.
3. The default model is `anthropic/claude-sonnet-5`. To use another one from the AI Gateway model list, set `CLAUDE_MODEL`.
4. Check the AI Gateway page for your credits and billing.

**Option B: an Anthropic key.** Leave `AI_GATEWAY_API_KEY` empty and set `ANTHROPIC_API_KEY` from console.anthropic.com.

**Backup (optional):** a free Gemini key from https://aistudio.google.com/apikey as `GEMINI_API_KEY`. It is used automatically if Claude is not configured or fails.

## 3. Google sign-in (NextAuth)

1. Go to https://console.cloud.google.com and create a project.
2. Open **APIs & Services** (or **Google Auth Platform**) and set up the **OAuth consent screen**: app name, your email, audience **External**. While the app is in "Testing", add your own Google account under **Test users**, or sign-in will be refused.
3. Go to **Credentials**, then **Create credentials**, then **OAuth client ID**, type **Web application**.
4. Under **Authorized redirect URIs** add `http://localhost:3000/api/auth/callback/google`. Add your Vercel one too when you deploy: `https://YOUR-APP.vercel.app/api/auth/callback/google`.
5. Copy the client ID and secret into `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
6. Set `NEXTAUTH_URL=http://localhost:3000` and make a secret for `NEXTAUTH_SECRET` with `openssl rand -base64 32`.

The labels in Google's console change now and then, but the three things you need are always the consent screen, test users, and the redirect URI.

## 4. Supabase (database)

1. Create a project at https://supabase.com.
2. Open **SQL Editor**, click **New query**, paste the whole of `supabase/schema.sql`, and click **Run**. This creates the `roasts` table.
3. Open **Project Settings**, then **API** (or **API Keys**). Copy the **Project URL** into `SUPABASE_URL`, and the **service_role** (secret) key into `SUPABASE_SERVICE_ROLE_KEY`.

The service key stays on the server. Never give it a `NEXT_PUBLIC_` name. The table has row level security on, so the browser cannot read it directly.

## 5. Run

```bash
npm run dev
```

Open http://localhost:3000, sign in with Google, upload a PDF and click **Roast My Resume**.

## 6. Deploy to Vercel (one project)

1. Push this folder to a GitHub repo (the repo root must contain `package.json`).
2. In Vercel: **Add New**, **Project**, import the repo. Leave **Root Directory** empty. The framework is detected as Next.js.
3. Add every variable from `.env.local` under **Environment Variables**. Set `NEXTAUTH_URL` to your final Vercel address, for example `https://your-app.vercel.app`, with no slash at the end.
4. Add the matching redirect URI in Google Cloud (step 3.4) and deploy.
5. If you change a variable later, redeploy so it takes effect.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Google says `redirect_uri_mismatch` | The redirect URI in Google Cloud does not exactly match your site address. |
| Google says access blocked / not a test user | Add your account under Test users on the consent screen. |
| "The server is not configured with an AI key yet." | Neither `AI_GATEWAY_API_KEY`, `ANTHROPIC_API_KEY` nor `GEMINI_API_KEY` is set. Restart `npm run dev` after editing `.env.local`. |
| "The AI request failed" | The terminal running `npm run dev` prints the real reason (bad key, wrong model name). |
| "Couldn't load your past roasts" or "Something went wrong saving" | Supabase URL or key is wrong, or `schema.sql` has not been run. |
| "No text found in this PDF" | The PDF is a scan (an image). Export a text PDF or paste the text. |
