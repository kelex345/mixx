// Optional reset endpoint - only allowed when ALLOW_RESET=true in environment
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (process.env.ALLOW_RESET !== 'true') return res.status(403).json({ error: 'Reset not allowed' });
  if (!SUPABASE_URL || !SUPABASE_KEY) return res.status(500).json({ error: 'Server misconfigured' });
  try {
    const updateRes = await fetch(`${SUPABASE_URL}/rest/v1/admin_state?id=eq.1`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      },
      body: JSON.stringify({ used: false, token: null })
    });
    if (!updateRes.ok) return res.status(500).json({ error: 'Failed to reset admin state' });
    return res.status(200).json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Server error', details: err.message });
  }
}
