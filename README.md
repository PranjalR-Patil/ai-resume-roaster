# AI Resume Roaster

Upload a PDF resume (or paste the text) and get a witty, brutally honest, genuinely useful roast: a score out of 100, what works, what hurts, and exactly three concrete fixes. Every roast is saved to your account.

**Stack:** Next.js (pages router) · NextAuth with Google sign-in · Supabase (Postgres) · Claude via the Anthropic SDK (Vercel AI Gateway) with Gemini as an automatic backup · Tailwind CSS · JavaScript only.

## Features

- Sign in with Google (NextAuth). Roasting and history need an account.
- Upload a PDF; the server extracts the text (`pdf-parse`). Scanned PDFs are detected and explained.
- Structured AI output: the prompt has role, context, task, rules and output-format layers, and the reply is parsed and validated as JSON (score, headline, roast, strengths, weaknesses, exactly 3 suggestions).
- Roast history per user, stored in Supabase, with a page for each saved roast.
- Safety: input limits (200 to 20,000 characters, 4 MB PDFs), a per-user hourly limit, retries when the AI is busy, secrets only on the server.

## Project structure

```
pages/
  index.js                   Landing page + Google sign-in
  upload.js                  Upload/paste a resume + your past roasts
  feedback/[id].js           One saved roast (score, roast, strengths, weaknesses, 3 fixes)
  api/auth/[...newAuth].js   NextAuth (Google)
  api/upload.js              PDF -> text
  api/roast.js               Validate -> AI -> save to Supabase
components/                  Header, UploadDropzone, ScoreCircle, FeedbackCard
lib/
  claude.js                  Claude through the Anthropic SDK (AI Gateway or direct key)
  gemini.js                  Backup AI
  ai.js                      Picks the provider, retries, falls back
  prompt.js                  The prompt + JSON parsing/validation
  pdfParser.js               PDF text extraction
  db.js                      Supabase queries
  auth.js                    NextAuth settings + session helper
  constants.js               Shared limits
supabase/schema.sql          Creates the roasts table (run once in Supabase)
prisma/schema.prisma         Documents the data model (the app itself uses Supabase)
```

## Run it

See **TUTORIAL.md** for the full step-by-step (Google, Supabase and AI keys, local run, deploy).

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```
