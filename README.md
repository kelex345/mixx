Updated README with Supabase + Vercel deployment steps

Steps to deploy to Vercel with Supabase persistence

1) Create a Supabase project (free tier) at https://app.supabase.com/
2) Create a new database and go to the SQL editor. Run the SQL in `supabase_init.sql` (this creates the entries and admin_state tables and inserts the initial admin password Brian4843).
3) Get service_role key
   - In Supabase project, go to Settings -> API and copy the Service Role key. This key must be kept secret (server-side only).
4) Add environment variables to Vercel (project settings -> Environment Variables):
   - SUPABASE_URL: your Supabase URL (example: https://abcd1234.supabase.co)
   - SUPABASE_KEY: your Supabase service_role key (keep this secret)
   - (Optional) ALLOW_RESET: true (if you want the /api/admin_reset endpoint to be enabled)
5) Deploy to Vercel
   - Connect your GitHub repo to Vercel and deploy. Vercel will serve the static files and use the serverless functions under /api.
6) After deployment
   - User form: https://<your-deployment>.vercel.app/
   - Admin login: https://<your-deployment>.vercel.app/admin.html (enter Brian4843 the first time)

Notes & security
- Use the Supabase Service Role key only on server-side (Vercel functions). Do not put it into client-side code.
- The one-time admin password is stored in Supabase admin_state and is marked used after first successful login. To re-enable without editing DB directly, set ALLOW_RESET=true and call /api/admin_reset from a secure source.

Local testing
- You can still use the local Express server in this repo for quick testing (file storage), but for Vercel deployment you should use the serverless functions and Supabase as described.

