// Vercel serverless function to list entries from Supabase (open admin)
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (!SUPABASE_URL || !SUPABASE_KEY) return res.status(500).json({ error: 'Server misconfigured' });
  try {
    const entriesRes = await fetch(`${SUPABASE_URL}/rest/v1/entries?select=*&order=created_at.desc`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    });
    const entries = await entriesRes.json();
    if (!entriesRes.ok) return res.status(500).json({ error: 'Failed to fetch entries', details: entries });
    return res.status(200).json(entries);
  } catch (err) {
    return res.status(500).json({ error: 'Server error', details: err.message });
  }
}
