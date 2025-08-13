const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const DB_HOST = process.env.DB_HOST || 'db';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'project_ticketapp';

let pool;
async function getPool() {
	if (!pool) {
		pool = mysql.createPool({
			host: DB_HOST,
			user: DB_USER,
			password: DB_PASSWORD,
			database: DB_NAME,
			waitForConnections: true,
			connectionLimit: 10,
			queueLimit: 0,
		});
	}
	return pool;
}

app.get('/health', async (req, res) => {
	try {
		const p = await getPool();
		await p.query('SELECT 1');
		res.json({ ok: true, db: 'up' });
	} catch (err) {
		res.status(500).json({ ok: false, error: 'db_down' });
	}
});

app.get('/', (req, res) => {
	res.json({ name: 'Ticket_Dapp API' });
});

app.listen(PORT, () => {
	console.log(`API listening on :${PORT}`);
});
