// Vercel serverless function to perform one-time admin login using Supabase admin_state
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;
const crypto = require('crypto');

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!SUPABASE_URL || !SUPABASE_KEY) return res.status(500).json({ error: 'Server misconfigured' });
  try {
    const { password } = req.body;
    if (!password) return res.status(400).json({ error: 'password required' });

    const adminRes = await fetch(`${SUPABASE_URL}/rest/v1/admin_state?id=eq.1&select=*`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    });
    const adminRows = await adminRes.json();
    if (!adminRes.ok || !adminRows || !adminRows.length) return res.status(500).json({ error: 'Admin state not found' });
    const admin = adminRows[0];
    if (admin.used) return res.status(403).json({ error: 'Password already used and cannot be reused' });
    if (password !== admin.password) return res.status(401).json({ error: 'Invalid password' });

    const token = crypto.randomBytes(24).toString('hex');
    // update admin_state: set used=true, token
    const updateRes = await fetch(`${SUPABASE_URL}/rest/v1/admin_state?id=eq.1`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      },
      body: JSON.stringify({ used: true, token })
    });
    if (!updateRes.ok) return res.status(500).json({ error: 'Failed to update admin state' });

    // set HttpOnly cookie for admin_token
    res.setHeader('Set-Cookie', `admin_token=${token}; HttpOnly; Path=/; SameSite=Lax`);
    return res.status(200).json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Server error', details: err.message });
  }
}
