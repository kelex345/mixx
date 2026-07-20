// Vercel serverless function to list entries (protected by admin_token cookie stored in Supabase admin_state)
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

function parseCookies(cookieHeader) {
  const list = {};
  if (!cookieHeader) return list;
  cookieHeader.split(';').forEach(function(cookie) {
    const parts = cookie.split('=');
    const name = parts.shift().trim();
    const value = decodeURIComponent(parts.join('='));
    list[name] = value;
  });
  return list;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (!SUPABASE_URL || !SUPABASE_KEY) return res.status(500).json({ error: 'Server misconfigured' });
  try {
    const cookies = parseCookies(req.headers.cookie || '');
    const token = cookies.admin_token;
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    // fetch admin state
    const adminRes = await fetch(`${SUPABASE_URL}/rest/v1/admin_state?id=eq.1&select=*`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    });
    const adminRows = await adminRes.json();
    if (!adminRes.ok || !adminRows || !adminRows.length) return res.status(401).json({ error: 'Unauthorized' });
    const admin = adminRows[0];
    if (!admin.used || !admin.token || admin.token !== token) return res.status(401).json({ error: 'Unauthorized' });

    // fetch entries
    const entriesRes = await fetch(`${SUPABASE_URL}/rest/v1/entries?select=*&order=created_at.desc`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    });
    const entries = await entriesRes.json();
    if (!entriesRes.ok) return res.status(500).json({ error: 'Failed to fetch entries' });
    return res.status(200).json(entries);
  } catch (err) {
    return res.status(500).json({ error: 'Server error', details: err.message });
  }
}
