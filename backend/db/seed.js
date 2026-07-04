/**
 * Seed script - creates a default Admin account.
 * Run with: node db/seed.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');

async function seed() {
  try {
    const passwordHash = await bcrypt.hash('Admin@123', 10);

    const existing = await pool.query('SELECT id FROM users WHERE phone = $1', ['9999999999']);

    if (existing.rows.length > 0) {
      console.log('Admin already exists. Skipping.');
    } else {
      await pool.query(
        `INSERT INTO users (name, phone, email, password_hash, role)
         VALUES ($1, $2, $3, $4, $5)`,
        ['Gowtham Admin', '9999999999', '[email protected]', passwordHash, 'admin']
      );
      console.log('✅ Default admin created:');
      console.log('   Phone: 9999999999');
      console.log('   Password: Admin@123');
    }
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    await pool.end();
  }
}

seed();
