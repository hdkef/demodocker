const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'helloworld',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function migrate() {
  const client = await pool.connect();
  try {
    console.log('Running database migrations...');

    // Create migrations table
    await client.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Check if migration already applied
    const existing = await client.query(
      "SELECT name FROM migrations WHERE name = '001_create_counter_table'"
    );

    if (existing.rows.length === 0) {
      console.log('Applying migration: 001_create_counter_table');

      await client.query(`
        CREATE TABLE IF NOT EXISTS counter (
          id SERIAL PRIMARY KEY,
          count INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        )
      `);

      await client.query(`
        INSERT INTO counter (id, count) VALUES (1, 0)
        ON CONFLICT (id) DO NOTHING
      `);

      await client.query(
        "INSERT INTO migrations (name) VALUES ('001_create_counter_table')"
      );

      console.log('Migration 001_create_counter_table applied successfully');
    } else {
      console.log('Migration 001_create_counter_table already applied, skipping');
    }

    console.log('All migrations completed successfully!');
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
