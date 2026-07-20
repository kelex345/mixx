Vercel + Supabase deployment instructions

This repo is prepared for deployment to Vercel using Supabase for persistent storage.

Quick steps (GUI)

1) Create a Supabase project
   - Go to https://app.supabase.com/ and create a new project (free tier is fine).
   - In the Supabase SQL editor, run the SQL in supabase_init.sql in this repo (it creates the entries table).

2) Copy Supabase credentials
   - In Supabase: Settings → API
     - SUPABASE_URL = Project URL (e.g. https://abcd1234.supabase.co)
     - SUPABASE_KEY = Service Role key (keep secret, server-side only)

3) Import repo to Vercel
   - Go to: https://vercel.com/new/git/external?repository-url=https://github.com/kelex345/mixx
   - Import the repository and choose default settings.

4) Add environment variables in Vercel
   - Project Settings → Environment Variables
     - SUPABASE_URL = <your SUPABASE_URL>
     - SUPABASE_KEY = <your SUPABASE service_role key>
   - Set these for Production (and Preview if desired).

5) Deploy
   - Trigger a deploy in Vercel; after build your site will be live.

Notes
- The client-side form submits to /api/submit which is implemented as a serverless function in api/submit.js.
- The admin UI hits /api/entries to list entries.
- SUPABASE_KEY (service_role) must never be exposed client-side.

Local testing without Supabase
- The repo still contains server.js which uses a local SQLite DB for local development.
- To test locally: npm install && npm start

