require('dotenv').config();
const { getPool } = require('../src/db');

(async () => {
  const pool = await getPool();

  // users
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`users\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`wallet_address\` VARCHAR(42) UNIQUE,
      \`is_admin\` BOOLEAN DEFAULT 0,
      \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // events
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`events\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`title\` VARCHAR(255),
      \`description\` TEXT,
      \`date\` DATETIME,
      \`venue\` VARCHAR(255),
      \`ticket_price\` DECIMAL(18,8),
      \`ticket_image_url\` VARCHAR(255),
      \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  // tickets
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`tickets\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`event_id\` INT,
      \`name\` VARCHAR(100),
      \`description\` TEXT,
      \`quantity_total\` INT,
      \`quantity_sold\` INT DEFAULT 0,
      \`price_eth\` DECIMAL(18,8),
      \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT \`fk_tickets_event\` FOREIGN KEY (\`event_id\`) REFERENCES \`events\`(\`id\`)
    )
  `);

  // purchases
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`purchases\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`ticket_id\` INT,
      \`buyer_address\` VARCHAR(42),
      \`transaction_hash\` VARCHAR(66),
      \`purchase_date\` DATETIME DEFAULT CURRENT_TIMESTAMP,
      \`verified\` BOOLEAN DEFAULT 0,
      \`qr_code_data\` TEXT,
      \`is_active\` BOOLEAN DEFAULT 1,
      CONSTRAINT \`fk_purchases_ticket\` FOREIGN KEY (\`ticket_id\`) REFERENCES \`tickets\`(\`id\`)
    )
  `);

  console.log('Migration completed');
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
