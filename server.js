const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cookieParser = require('cookie-parser');
const app = express();
const DATA_FILE = path.join(__dirname, 'data.json');
const ADMIN_FILE = path.join(__dirname, 'admin.json');

app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Ensure data file exists
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf8');
// Ensure admin file exists with default password and unused
if (!fs.existsSync(ADMIN_FILE)) {
  const admin = { password: 'Brian4843', used: false, token: null };
  fs.writeFileSync(ADMIN_FILE, JSON.stringify(admin, null, 2), 'utf8');
}

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (e) {
    return [];
  }
}
function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}
function readAdmin() {
  try {
    const raw = fs.readFileSync(ADMIN_FILE, 'utf8');
    return JSON.parse(raw || '{}');
  } catch (e) {
    return { password: 'Brian4843', used: false, token: null };
  }
}
function writeAdmin(obj) {
  fs.writeFileSync(ADMIN_FILE, JSON.stringify(obj, null, 2), 'utf8');
}

// Submit entry
app.post('/api/entries', (req, res) => {
  const { name, phone, yas_pin, message } = req.body;
  if (!name || !yas_pin) {
    return res.status(400).json({ error: 'name and yas_pin are required' });
  }
  const entries = readData();
  const entry = {
    id: Date.now(),
    name,
    phone: phone || '',
    yas_pin, // intentionally stored plain (not masked) as requested
    message: message || '',
    created_at: new Date().toISOString()
  };
  entries.push(entry);
  writeData(entries);
  res.json({ success: true, entry });
});

// Admin login (one-time password)
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ error: 'password required' });
  const admin = readAdmin();
  if (admin.used) {
    return res.status(403).json({ error: 'Password already used and cannot be reused' });
  }
  if (password !== admin.password) {
    return res.status(401).json({ error: 'Invalid password' });
  }
  // Password correct and not used yet -> generate token and mark used
  const token = crypto.randomBytes(24).toString('hex');
  admin.token = token;
  admin.used = true; // mark as used so it cannot be reused later
  writeAdmin(admin);
  // Set HttpOnly cookie valid for the browser session
  res.cookie('admin_token', token, { httpOnly: true, sameSite: 'lax' });
  res.json({ success: true });
});

// Admin logout - clears session token (admin cannot login again because used remains true)
app.post('/api/admin/logout', (req, res) => {
  const admin = readAdmin();
  // clear stored token so existing cookie is invalid
  admin.token = null;
  writeAdmin(admin);
  res.clearCookie('admin_token');
  res.json({ success: true });
});

// Admin: list entries (protected)
app.get('/api/entries', (req, res) => {
  const admin = readAdmin();
  const token = req.cookies && req.cookies.admin_token;
  if (!token || !admin.token || token !== admin.token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const entries = readData();
  res.json(entries.reverse()); // newest first
});

// Serve admin dashboard only when authenticated
app.get('/admin/dashboard', (req, res) => {
  const admin = readAdmin();
  const token = req.cookies && req.cookies.admin_token;
  if (!token || !admin.token || token !== admin.token) {
    return res.redirect('/admin.html');
  }
  // send dashboard HTML from templates
  res.sendFile(path.join(__dirname, 'templates', 'admin_dashboard.html'));
});

// Reset endpoint (quick local-only reset). This lets you reset the one-time flag without editing files.
// For safety this endpoint only works when the request originates from localhost (127.0.0.1 or ::1),
// or when the environment variable ALLOW_RESET=true is set.
app.post('/api/admin/reset', (req, res) => {
  const ip = req.ip || (req.connection && req.connection.remoteAddress) || '';
  const isLocal = ip === '::1' || ip.endsWith('127.0.0.1');
  if (!isLocal && process.env.ALLOW_RESET !== 'true') {
    return res.status(403).json({ error: 'Forbidden: reset allowed only from localhost or when ALLOW_RESET=true' });
  }
  const admin = readAdmin();
  admin.used = false;
  admin.token = null;
  writeAdmin(admin);
  res.json({ success: true, message: 'admin reset; password can be used again' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
