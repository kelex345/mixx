# Mixx - Simple Entry App

This is a minimal app to accept entries from a user-facing form and show them on an admin panel.

How to run:

1. Install dependencies:

   npm install

2. Start the server:

   npm start

3. Open http://localhost:3000/ to see the user form. Open http://localhost:3000/admin.html to view submissions.

Admin login details:
- Password: Brian4843 (one-time use)
- After the first successful login the password is marked used and cannot be reused. Logout clears the session token but does NOT re-enable the password.

Quick reset (if you want to re-enable the password without editing files):
- For convenience I added a local-only reset endpoint. It only works when called from the same machine (localhost).
- Run this command on the machine running the server:

  curl -X POST http://localhost:3000/api/admin/reset

- After that the admin password will be reusable again.

Notes:
- YAS PIN is stored and shown in full (not masked) as requested.
- Data is saved to data.json in the repository root.
- This is a minimal example for local use. For production you should add authentication for the admin panel and a proper database.
