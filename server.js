const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Ensure data file exists
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf8');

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

// Admin: list entries
app.get('/api/entries', (req, res) => {
  const entries = readData();
  res.json(entries.reverse()); // newest first
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
