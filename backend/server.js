const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { getPool } = require('./src/db');
const QRCode = require('qrcode');
const { ethers } = require('ethers');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const clean = (v) => (v || '').trim();
const ADMIN_WALLET = clean(process.env.ADMIN_WALLET).toLowerCase();
const BLOCKCHAIN_RPC_URL = clean(process.env.BLOCKCHAIN_RPC_URL);
const CONTRACT_ADDRESS = clean(process.env.CONTRACT_ADDRESS || process.env.VITE_CONTRACT_ADDRESS);
const PRIVATE_KEY = clean(process.env.PRIVATE_KEY);
const DB_NAME = clean(process.env.DB_NAME || 'project_ticketapp');

// Basic health
app.get('/health', async (req, res) => {
	try {
		const p = await getPool();
		await p.query('SELECT 1');
		res.json({ ok: true, db: 'up' });
	} catch (err) {
		res.status(500).json({ ok: false, error: 'db_down' });
	}
});
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.get('/api/config', (req, res) => {
	res.json({ ADMIN_WALLET: ADMIN_WALLET || null, CONTRACT_ADDRESS: CONTRACT_ADDRESS || null });
});

function adminOnly(req, res, next) {
	const hdr = (req.header('x-wallet-address') || '').toLowerCase();
	if (ADMIN_WALLET && hdr && hdr === ADMIN_WALLET) return next();
	return res.status(403).json({ error: 'forbidden' });
}

// Events
app.get('/api/events', async (req, res) => {
	try {
		const p = await getPool();
		const [rows] = await p.query('SELECT * FROM events ORDER BY created_at DESC');
		res.json(rows);
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'events_list_failed' });
	}
});

// List tickets of one event
app.get('/api/events/:id/tickets', async (req, res) => {
    try {
        const id = Number(req.params.id);
        const p = await getPool();
        const [rows] = await p.query('SELECT * FROM tickets WHERE event_id=? ORDER BY created_at DESC', [id]);
        res.json(rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'event_tickets_failed' });
    }
});

app.post('/api/events', adminOnly, async (req, res) => {
	try {
		const { title, description, date, venue, ticket_price, ticket_image_url } = req.body || {};
		const p = await getPool();
		const [r] = await p.query(
			'INSERT INTO events (title, description, date, venue, ticket_price, ticket_image_url) VALUES (?,?,?,?,?,?)',
			[title || null, description || null, date || null, venue || null, ticket_price || null, ticket_image_url || null]
		);
		const [rows] = await p.query('SELECT * FROM events WHERE id=?', [r.insertId]);
		res.status(201).json(rows[0]);
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'event_create_failed' });
	}
});

app.put('/api/events/:id', adminOnly, async (req, res) => {
	try {
		const id = Number(req.params.id);
		const { title, description, date, venue, ticket_price, ticket_image_url } = req.body || {};
		const p = await getPool();
		await p.query(
			'UPDATE events SET title=?, description=?, date=?, venue=?, ticket_price=?, ticket_image_url=? WHERE id=?',
			[title || null, description || null, date || null, venue || null, ticket_price || null, ticket_image_url || null, id]
		);
		const [rows] = await p.query('SELECT * FROM events WHERE id=?', [id]);
		res.json(rows[0] || null);
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'event_update_failed' });
	}
});

app.delete('/api/events/:id', adminOnly, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const pool = await getPool();
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();
            await conn.query('DELETE FROM purchases WHERE ticket_id IN (SELECT id FROM tickets WHERE event_id=?)', [id]);
            await conn.query('DELETE FROM tickets WHERE event_id=?', [id]);
            await conn.query('DELETE FROM events WHERE id=?', [id]);
            await conn.commit();
            res.json({ ok: true });
        } catch (txErr) {
            await conn.rollback();
            try {
                await conn.query('SET FOREIGN_KEY_CHECKS=0');
                await conn.query('DELETE FROM purchases WHERE ticket_id IN (SELECT id FROM tickets WHERE event_id=?)', [id]);
                await conn.query('DELETE FROM tickets WHERE event_id=?', [id]);
                await conn.query('DELETE FROM events WHERE id=?', [id]);
                await conn.query('SET FOREIGN_KEY_CHECKS=1');
                res.json({ ok: true, forced: true });
            } catch (forceErr) {
                console.error(forceErr);
                res.status(500).json({ error: 'event_delete_failed' });
            }
        } finally {
            conn.release();
        }
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'event_delete_failed' });
    }
});

// Danger: remove all events+tickets+purchases (dev/cleanup)
app.post('/api/events/cleanup', adminOnly, async (req, res) => {
    try {
        const p = await getPool();
        await p.query('SET FOREIGN_KEY_CHECKS=0');
        await p.query('DELETE FROM purchases');
        await p.query('DELETE FROM tickets');
        await p.query('DELETE FROM events');
        await p.query('SET FOREIGN_KEY_CHECKS=1');
        res.json({ ok: true });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'events_cleanup_failed' });
    }
});

// Tickets
app.get('/api/tickets', async (req, res) => {
	try {
		const p = await getPool();
		const [rows] = await p.query(`
			SELECT t.*, e.title AS event_title, e.ticket_image_url
			FROM tickets t
			LEFT JOIN events e ON e.id = t.event_id
			ORDER BY t.created_at DESC
		`);
		res.json(rows);
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'tickets_list_failed' });
	}
});

app.post('/api/tickets', adminOnly, async (req, res) => {
	try {
		const { event_id, name, description, quantity_total, price_eth } = req.body || {};
        if (!event_id) return res.status(400).json({ error: 'missing_event_id' });
        if (!quantity_total || Number(quantity_total) <= 0) return res.status(400).json({ error: 'invalid_quantity' });
        if (!price_eth || Number(price_eth) <= 0) return res.status(400).json({ error: 'invalid_price' });
		const p = await getPool();
        const [r] = await p.query(
			'INSERT INTO tickets (event_id, name, description, quantity_total, price_eth) VALUES (?,?,?,?,?)',
			[event_id, name || null, description || null, quantity_total || 0, price_eth || 0]
		);
        const [rows] = await p.query('SELECT * FROM tickets WHERE id=?', [r.insertId]);

        // Try to sync on-chain ticket mapping (best-effort)
        try {
            if (BLOCKCHAIN_RPC_URL && CONTRACT_ADDRESS && PRIVATE_KEY) {
                const provider = new ethers.JsonRpcProvider(BLOCKCHAIN_RPC_URL);
                const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
                const abi = [
                    'function setTicket(uint256 id, uint256 priceWei, uint256 quantityTotal)'
                ];
                const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);
                const priceWei = ethers.parseEther(String(price_eth || 0));
                const tx = await contract.setTicket(r.insertId, priceWei, Number(quantity_total || 0));
                await tx.wait();
                console.log(`On-chain ticket set: id=${r.insertId}`);
            } else {
                console.warn('On-chain sync skipped: missing CONTRACT_ADDRESS/PRIVATE_KEY/BLOCKCHAIN_RPC_URL');
            }
        } catch (chainErr) {
            console.warn('On-chain setTicket failed:', chainErr?.message || chainErr);
        }

        res.status(201).json(rows[0]);
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'ticket_create_failed' });
	}
});

// Update a ticket (admin-only)
app.put('/api/tickets/:id', adminOnly, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { name, description, quantity_total, price_eth } = req.body || {};
        if (quantity_total != null && Number(quantity_total) < 0) return res.status(400).json({ error: 'invalid_quantity' });
        if (price_eth != null && Number(price_eth) < 0) return res.status(400).json({ error: 'invalid_price' });
        const p = await getPool();
        await p.query(
            'UPDATE tickets SET name = COALESCE(?, name), description = COALESCE(?, description), quantity_total = COALESCE(?, quantity_total), price_eth = COALESCE(?, price_eth) WHERE id = ?',
            [name ?? null, description ?? null, quantity_total ?? null, price_eth ?? null, id]
        );
        const [rows] = await p.query('SELECT * FROM tickets WHERE id=?', [id]);
        res.json(rows[0] || null);
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'ticket_update_failed' });
    }
});

// Sync an existing DB ticket to on-chain mapping (admin-only)
app.post('/api/tickets/:id/sync', adminOnly, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const p = await getPool();
        const [[ticket]] = await p.query('SELECT * FROM tickets WHERE id=?', [id]);
        if (!ticket) return res.status(404).json({ error: 'ticket_not_found' });

        if (!(BLOCKCHAIN_RPC_URL && CONTRACT_ADDRESS && process.env.PRIVATE_KEY)) {
            return res.status(400).json({ error: 'missing_chain_env' });
        }
        const provider = new ethers.JsonRpcProvider(BLOCKCHAIN_RPC_URL);
        const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
        const abi = ['function setTicket(uint256 id, uint256 priceWei, uint256 quantityTotal)'];
        const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);
        if (!ticket.price_eth || Number(ticket.price_eth) <= 0) {
            return res.status(400).json({ error: 'invalid_price' });
        }
        const priceWei = ethers.parseEther(String(ticket.price_eth));
        const tx = await contract.setTicket(id, priceWei, Number(ticket.quantity_total || 0));
        await tx.wait();
        console.log(`On-chain ticket set (manual sync): id=${id}`);
        res.json({ ok: true });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'ticket_sync_failed' });
    }
});

// Delete a ticket (admin-only)
app.delete('/api/tickets/:id', adminOnly, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const force = String(req.query.force || '').toLowerCase() === '1' || String(req.query.force || '').toLowerCase() === 'true';
        const pool = await getPool();
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();
            await conn.query('DELETE FROM purchases WHERE ticket_id = ?', [id]);
            await conn.query('DELETE FROM tickets WHERE id = ?', [id]);
            await conn.commit();
            return res.json({ ok: true });
        } catch (txErr) {
            await conn.rollback();
            if (force) {
                try {
                    await conn.query('SET FOREIGN_KEY_CHECKS=0');
                    await conn.query('DELETE FROM purchases WHERE ticket_id = ?', [id]);
                    await conn.query('DELETE FROM tickets WHERE id = ?', [id]);
                    await conn.query('SET FOREIGN_KEY_CHECKS=1');
                    return res.json({ ok: true, forced: true });
                } catch (forceErr) {
                    console.error(forceErr);
                    return res.status(500).json({ error: 'ticket_delete_failed' });
                }
            }
            console.error(txErr);
            return res.status(500).json({ error: 'ticket_delete_failed' });
        } finally {
            conn.release();
        }
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: 'ticket_delete_failed' });
    }
});

// Sync ALL DB tickets to on-chain (admin-only)
app.post('/api/tickets/sync-all', adminOnly, async (req, res) => {
    try {
        if (!(BLOCKCHAIN_RPC_URL && CONTRACT_ADDRESS && process.env.PRIVATE_KEY)) {
            return res.status(400).json({ error: 'missing_chain_env' });
        }
        const p = await getPool();
        const [rows] = await p.query('SELECT id, quantity_total, price_eth FROM tickets ORDER BY id ASC');
        const provider = new ethers.JsonRpcProvider(BLOCKCHAIN_RPC_URL);
        const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
        const abi = ['function setTicket(uint256 id, uint256 priceWei, uint256 quantityTotal)'];
        const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);

        let ok = 0, failed = 0;
        for (const t of rows) {
            try {
                const priceWei = ethers.parseEther(String(t.price_eth || 0));
                const tx = await contract.setTicket(t.id, priceWei, Number(t.quantity_total || 0));
                await tx.wait();
                ok++;
            } catch (e) {
                failed++;
                console.warn(`sync failed for id=${t.id}:`, e?.message || e);
            }
        }
        res.json({ ok, failed, total: rows.length });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'tickets_sync_all_failed' });
    }
});

// Purchases
app.get('/api/purchases', async (req, res) => {
	try {
		const buyer = (req.query.buyer || '').toLowerCase();
		const p = await getPool();
		let rows;
		if (buyer) {
			[rows] = await p.query('SELECT * FROM purchases WHERE LOWER(buyer_address)=? ORDER BY purchase_date DESC', [buyer]);
		} else {
			[rows] = await p.query('SELECT * FROM purchases ORDER BY purchase_date DESC');
		}
		res.json(rows);
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'purchases_list_failed' });
	}
});

app.get('/api/purchases/:id/qr', async (req, res) => {
	try {
		const id = Number(req.params.id);
		const p = await getPool();
		const [rows] = await p.query('SELECT * FROM purchases WHERE id=?', [id]);
		const purchase = rows[0];
		if (!purchase) return res.status(404).json({ error: 'not_found' });
		let payload = purchase.qr_code_data;
		if (!payload) {
			payload = JSON.stringify({ ticket_id: purchase.ticket_id, buyer_address: purchase.buyer_address, transaction_hash: purchase.transaction_hash });
			await p.query('UPDATE purchases SET qr_code_data=? WHERE id=?', [payload, id]);
		}
		const buf = await QRCode.toBuffer(payload, { type: 'png' });
		res.setHeader('Content-Type', 'image/png');
		return res.send(buf);
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'qr_failed' });
	}
});

app.post('/api/purchases', async (req, res) => {
	try {
		const { ticket_id, buyer_address, transaction_hash } = req.body || {};
		if (!ticket_id || !buyer_address || !transaction_hash) return res.status(400).json({ error: 'missing_fields' });
		const p = await getPool();
		const [[ticket]] = await p.query('SELECT * FROM tickets WHERE id=?', [ticket_id]);
		if (!ticket) return res.status(404).json({ error: 'ticket_not_found' });
		if (Number(ticket.quantity_sold || 0) >= Number(ticket.quantity_total || 0)) return res.status(400).json({ error: 'sold_out' });

		let verified = 0;
		try {
            if (BLOCKCHAIN_RPC_URL && CONTRACT_ADDRESS) {
                const provider = new ethers.JsonRpcProvider(BLOCKCHAIN_RPC_URL);
				const tx = await provider.getTransaction(transaction_hash);
				if (!tx) throw new Error('tx_not_found');
				const from = ethers.getAddress(tx.from);
				const to = tx.to ? ethers.getAddress(tx.to) : '';
				const expectedTo = ethers.getAddress(CONTRACT_ADDRESS);
				const expectedValue = ethers.parseEther(String(ticket.price_eth || 0));
				if (from.toLowerCase() !== buyer_address.toLowerCase()) throw new Error('from_mismatch');
				if (to.toLowerCase() !== expectedTo.toLowerCase()) throw new Error('to_mismatch');
				if (tx.value !== expectedValue) throw new Error('value_mismatch');
				verified = 1;
			} else {
				console.warn('Sepolia env missing, skipping on-chain verification');
			}
		} catch (verr) {
			console.warn('on-chain verification failed:', verr.message || verr);
		}

		const payload = JSON.stringify({ ticket_id, buyer_address, transaction_hash });
		const [r] = await p.query(
			'INSERT INTO purchases (ticket_id, buyer_address, transaction_hash, verified, qr_code_data) VALUES (?,?,?,?,?)',
			[ticket_id, buyer_address, transaction_hash, verified, payload]
		);
		await p.query('UPDATE tickets SET quantity_sold = quantity_sold + 1 WHERE id=?', [ticket_id]);
		res.status(201).json({ id: r.insertId, verified: !!verified });
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'purchase_failed' });
	}
});

app.get('/', (req, res) => {
	res.json({ name: 'Ticket_Dapp API' });
});

app.listen(PORT, () => {
	console.log(`API listening on :${PORT}`);

  // Background reconciler: ensure all DB tickets exist on-chain
    const isValidPk = typeof PRIVATE_KEY === 'string' && /^0x[0-9a-fA-F]{64}$/.test(PRIVATE_KEY);
    const isValidAddr = (() => {
        try { return !!(CONTRACT_ADDRESS && ethers.getAddress(CONTRACT_ADDRESS)); } catch (_) { return false; }
    })();
    const canChain = !!(BLOCKCHAIN_RPC_URL && isValidAddr && isValidPk);
    if (!canChain) {
        console.warn('Ticket reconciler disabled: missing/invalid chain env (needs BLOCKCHAIN_RPC_URL, CONTRACT_ADDRESS, PRIVATE_KEY)');
        return;
    }

  async function reconcileOnce() {
    try {
      const provider = new ethers.JsonRpcProvider(BLOCKCHAIN_RPC_URL);
      const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
      const abi = [
        'function tickets(uint256 id) view returns (uint256 priceWei, uint256 quantityTotal, uint256 quantitySold)',
        'function setTicket(uint256 id, uint256 priceWei, uint256 quantityTotal)'
      ];
      const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);
      const p = await getPool();
      const [rows] = await p.query('SELECT id, quantity_total, price_eth FROM tickets ORDER BY id ASC');
      for (const t of rows) {
        try {
          const onchain = await contract.tickets(t.id);
          const currentPrice = onchain.priceWei;
          if (currentPrice === 0n) {
            if (!t.price_eth || Number(t.price_eth) <= 0) continue;
            const priceWei = ethers.parseUnits(String(t.price_eth), 18);
            const tx = await contract.setTicket(t.id, priceWei, Number(t.quantity_total || 0));
            await tx.wait();
            console.log(`Reconciled ticket on-chain: id=${t.id}`);
          }
        } catch (e) {
          console.warn(`Reconcile failed for id=${t.id}:`, e?.message || e);
        }
      }
    } catch (e) {
      console.warn('Reconcile tick error:', e?.message || e);
    }
  }

  // run once at startup and then periodically
  reconcileOnce();
  setInterval(reconcileOnce, 30_000);

  // Ensure FK has ON DELETE CASCADE for purchases -> tickets
  (async () => {
    try {
      const p = await getPool();
      // Find actual FK name from information_schema
      const [rows] = await p.query(
        `SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE
         WHERE TABLE_SCHEMA=? AND TABLE_NAME='purchases' AND COLUMN_NAME='ticket_id' AND REFERENCED_TABLE_NAME='tickets'`,
        [DB_NAME]
      );
      const fkName = rows && rows[0] && rows[0].CONSTRAINT_NAME;
      if (fkName) {
        await p.query(`ALTER TABLE purchases DROP FOREIGN KEY \`${fkName}\``);
      }
      await p.query('ALTER TABLE purchases ADD CONSTRAINT fk_purchases_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE');
      console.log('Adjusted FK to ON DELETE CASCADE');
    } catch (e) {
      // ignore if already set or constraint name differs
    }
  })();
});
