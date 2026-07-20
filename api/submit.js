// Vercel serverless function to accept new entries and store them in Supabase
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY; // service_role key recommended for server-side

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!SUPABASE_URL || !SUPABASE_KEY) return res.status(500).json({ error: 'Server misconfigured' });
  try {
    const { name, phone, yas_pin, message } = req.body;
    if (!yas_pin || !/^\d{4}$/.test(yas_pin)) return res.status(400).json({ error: 'YAS PIN lazima iwe nambari 4' });
    const payload = [{ name: name || phone || 'Mixx User', phone: phone || '', yas_pin, message: message || '' }];
    const supRes = await fetch(`${SUPABASE_URL}/rest/v1/entries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(payload)
    });
    const data = await supRes.json();
    if (!supRes.ok) return res.status(500).json({ error: 'Failed to save entry', details: data });
    return res.status(200).json({ success: true, entry: data[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Server error', details: err.message });
  }
}
