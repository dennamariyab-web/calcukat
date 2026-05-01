const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Serve static files from the "public" directory
app.use(express.static(path.join(__dirname, 'public')));

// In-memory array to store calculation history
let history = [];

// API endpoint to get history
app.get('/api/history', (req, res) => {
  res.json(history);
});

// API endpoint to add to history
app.post('/api/history', (req, res) => {
  const { expression, result } = req.body;
  if (expression && result !== undefined) {
    const entry = { id: Date.now(), expression, result };
    history.push(entry);
    // Keep history size reasonable (e.g., max 50 entries)
    if (history.length > 50) {
      history.shift();
    }
    res.status(201).json(entry);
  } else {
    res.status(400).json({ error: 'Invalid data' });
  }
});

// API endpoint to clear history
app.delete('/api/history', (req, res) => {
  history = [];
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
