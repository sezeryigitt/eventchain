require('dotenv').config();
const { getPool } = require('../src/db');

(async () => {
  const pool = await getPool();
  const adminWallet = (process.env.ADMIN_WALLET || '').trim();

  if (adminWallet) {
    await pool.query(
      'INSERT IGNORE INTO users (wallet_address, is_admin) VALUES (?, 1)',
      [adminWallet]
    );
  }

  // Create one sample event (future date)
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // +7 days
  const toMysql = (d) => d.toISOString().slice(0, 19).replace('T', ' ');
  const [eventResult] = await pool.query(
    'INSERT INTO events (title, description, date, venue, ticket_price, ticket_image_url) VALUES (?,?,?,?,?,?)',
    [
      'Sample Event',
      'A simple sample event for testing.',
      toMysql(futureDate),
      'Sample Venue',
      0.01,
      'https://placehold.co/600x400'
    ]
  );
  const eventId = eventResult.insertId;

  // Create one sample ticket
  await pool.query(
    'INSERT INTO tickets (event_id, name, description, quantity_total, quantity_sold, price_eth) VALUES (?,?,?,?,?,?)',
    [eventId, 'General Admission', 'Standard ticket', 50, 0, 0.01]
  );

  console.log('Seed completed');
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
