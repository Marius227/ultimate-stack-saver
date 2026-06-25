# Deployment-Anleitung

## 1. Supabase

1. Projekt anlegen auf [supabase.com](https://supabase.com) (Free Tier reicht)
2. Im **SQL Editor** die Migration ausführen:
   ```
   supabase/migrations/001_initial.sql
   ```
3. Unter **Settings → API** notieren:
   - **Project URL** → `SUPABASE_URL`
   - **service_role** Key (nicht anon!) → `SUPABASE_SERVICE_KEY`

## 2. Cloudflare Worker

```bash
cd worker
npm install
wrangler login

# Secrets setzen
wrangler secret put MARIUS_PASSWORD
wrangler secret put NELE_PASSWORD
wrangler secret put JWT_SECRET        # mindestens 32 zufällige Zeichen
wrangler secret put SUPABASE_URL
wrangler secret put SUPABASE_SERVICE_KEY

# Deployen
npm run deploy
```

Die Worker-URL sieht so aus: `https://ultimate-stack-saver.<subdomain>.workers.dev`

Nach dem ersten Deploy: Worker-URL in `worker/src/index.js` in der CORS-Konfiguration eintragen (Vercel-URL).

## 3. Vercel

1. Repo zu GitHub pushen
2. Projekt auf [vercel.com](https://vercel.com) importieren:
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. Environment Variable setzen:
   - `VITE_API_URL` = `https://ultimate-stack-saver.<subdomain>.workers.dev`
4. Deploy

## 4. CORS finalisieren

Nach dem Vercel-Deploy: Vercel-URL (`https://xxx.vercel.app`) in `worker/src/index.js` in die CORS-`origin`-Liste eintragen und den Worker neu deployen:

```bash
cd worker && npm run deploy
```

## Lokale Entwicklung

```bash
# .dev.vars anlegen (aus .dev.vars.example kopieren und ausfüllen)
cp worker/.dev.vars.example worker/.dev.vars

# Terminal 1 — Worker (Port 8787)
cd worker && npm install && npm run dev

# Terminal 2 — Frontend (Port 5173)
cd frontend && npm install && npm run dev
```

Das Frontend-Vite-Dev-Server proxied `/api/*` automatisch zu `:8787`.
