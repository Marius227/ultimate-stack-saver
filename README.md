# Ultimate Stack Saver

Personal finance tracker with multiple users

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 19 + Vite + Tailwind CSS v4 |
| Backend | Cloudflare Workers + Hono |
| Database | Supabase (Postgres) |
| Auth | JWT via Cloudflare Worker |
| Hosting | Vercel (Frontend) + Cloudflare (Worker) |

## Features

- **Transactions** — Add, edit and delete income & expenses
- **Recurring transactions** — Monthly fixed costs (rent, subscriptions etc.), due entries are shown for confirmation on app start
- **Monthly overview** — Income/expenses by category with bar & pie charts, filterable by user
- **Yearly overview** — Month-by-month comparison over the year
- **Categories** — Manageable via settings
- **Onboarding** — Set up categories on first launch

## Local development

```bash
# 1. Create worker secrets file
cp worker/.dev.vars.example worker/.dev.vars
# Fill in .dev.vars with real values

# 2. Install dependencies
cd worker && npm install
cd ../frontend && npm install

# 3. Start (each in a separate terminal)
cd worker && npm run dev     # runs on :8787
cd frontend && npm run dev   # runs on :5173
```

The frontend Vite dev server proxies `/api/*` to the worker automatically.

## Deployment

See [DEPLOY.md](DEPLOY.md) for the full setup guide (Supabase, Cloudflare, Vercel).

## Project structure

```
├── frontend/          # React app
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── hooks/
│       └── lib/api.js
├── worker/            # Cloudflare Worker
│   └── src/index.js
└── supabase/
    └── migrations/
```
