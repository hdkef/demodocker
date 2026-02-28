const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'helloworld',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Get current counter
app.get('/api/counter', async (req, res) => {
  try {
    const result = await pool.query('SELECT count FROM counter WHERE id = 1');
    if (result.rows.length === 0) {
      return res.json({ count: 0 });
    }
    res.json({ count: result.rows[0].count });
  } catch (err) {
    console.error('Error getting counter:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Increment counter
app.post('/api/counter/increment', async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE counter SET count = count + 1, updated_at = NOW() WHERE id = 1 RETURNING count'
    );
    res.json({ count: result.rows[0].count });
  } catch (err) {
    console.error('Error incrementing counter:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reset counter
app.post('/api/counter/reset', async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE counter SET count = 0, updated_at = NOW() WHERE id = 1 RETURNING count'
    );
    res.json({ count: result.rows[0].count });
  } catch (err) {
    console.error('Error resetting counter:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});

module.exports = app;
