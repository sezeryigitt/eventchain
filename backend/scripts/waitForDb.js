require('dotenv').config();
const { getPool } = require('../src/db');

const MAX_ATTEMPTS = 30;
const DELAY_MS = 1000;

(async () => {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const pool = await getPool();
      await pool.query('SELECT 1');
      console.log('DB is ready');
      process.exit(0);
    } catch (e) {
      console.log(`Waiting for DB... attempt ${attempt}/${MAX_ATTEMPTS}`);
      await new Promise((r) => setTimeout(r, DELAY_MS));
    }
  }
  console.error('DB did not become ready in time');
  process.exit(1);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
