const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./src/db-mongo');
const { authenticateToken } = require('./src/middleware/auth');
const authRoutes = require('./src/routes/auth');
const QRCode = require('qrcode');
const { ethers } = require('ethers');
const { toPublicId } = require('./src/utils/format');

// Models
const Event = require('./src/models/Event');
const Ticket = require('./src/models/Ticket');
const Purchase = require('./src/models/Purchase');
const User = require('./src/models/User');

dotenv.config();

const app = express();

// CORS configuration - allow all origins in development
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 4001;
const clean = (v) => (v || '').trim();
const ADMIN_WALLET = clean(process.env.ADMIN_WALLET).toLowerCase();
const BLOCKCHAIN_RPC_URL = clean(process.env.BLOCKCHAIN_RPC_URL);
const CONTRACT_ADDRESS = clean(process.env.CONTRACT_ADDRESS || process.env.VITE_CONTRACT_ADDRESS);
const PRIVATE_KEY = clean(process.env.PRIVATE_KEY);

// Basic health
app.get('/health', async (req, res) => {
	try {
		await Event.findOne().limit(1);
		res.json({ ok: true, db: 'up', type: 'mongodb' });
	} catch (err) {
		res.status(500).json({ ok: false, error: 'db_down' });
	}
});

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/config', (req, res) => {
	res.json({ ADMIN_WALLET: ADMIN_WALLET || null, CONTRACT_ADDRESS: CONTRACT_ADDRESS || null });
});

// Performance optimization: In-memory cache for events
const eventsCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const POPULAR_CITIES = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya'];

// Performance optimization: Request debouncing
const pendingRequests = new Map();

// Cache cleanup to prevent memory leaks
setInterval(() => {
	const now = Date.now();
	for (const [key, value] of eventsCache.entries()) {
		if (now - value.timestamp > CACHE_TTL) {
			eventsCache.delete(key);
		}
	}
}, CACHE_TTL); // Run cleanup every 5 minutes

// Helper function to calculate date range based on filter
function calculateDateRange(range) {
	const now = new Date();
	const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
	
	switch(range) {
		case 'this-weekend':
			// Find next Saturday and Sunday
			const dayOfWeek = today.getDay();
			const daysUntilSaturday = (6 - dayOfWeek + 7) % 7;
			const saturday = new Date(today);
			saturday.setDate(today.getDate() + daysUntilSaturday);
			
			const sunday = new Date(saturday);
			sunday.setDate(saturday.getDate() + 1);
			sunday.setHours(23, 59, 59, 999);
			
			return { 
				startDate: saturday.toISOString(), 
				endDate: sunday.toISOString() 
			};
			
		case 'this-month':
			const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
			const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
			
			return { 
				startDate: firstDay.toISOString(), 
				endDate: lastDay.toISOString() 
			};
			
		default:
			return { startDate: null, endDate: null };
	}
}

// Helper function to generate cache key
function generateCacheKey(query) {
	const { city, category, subcategory, dateRange, startDate, endDate, minPrice, maxPrice, featured } = query;
	return JSON.stringify({ city, category, subcategory, dateRange, startDate, endDate, minPrice, maxPrice, featured });
}

// Helper function to check if cache is valid
function isCacheValid(cacheEntry) {
	return cacheEntry && (Date.now() - cacheEntry.timestamp) < CACHE_TTL;
}

// Helper function to invalidate cache when events are modified
function invalidateEventsCache() {
	eventsCache.clear();
	console.log('Events cache invalidated');
}

// Events
app.get('/api/events', async (req, res) => {
	try {
		const { city, category, subcategory, dateRange, startDate, endDate, minPrice, maxPrice, featured } = req.query;
		
		// Generate cache key for this request
		const cacheKey = generateCacheKey(req.query);
		
		// Check if we have a valid cached result
		const cachedResult = eventsCache.get(cacheKey);
		if (isCacheValid(cachedResult)) {
			console.log(`Cache hit for key: ${cacheKey}`);
			return res.json(cachedResult.data);
		}
		
		// Check if there's already a pending request for the same query (debouncing)
		if (pendingRequests.has(cacheKey)) {
			console.log(`Debouncing request for key: ${cacheKey}`);
			try {
				const result = await pendingRequests.get(cacheKey);
				return res.json(result);
			} catch (error) {
				// If the pending request failed, continue with new request
				pendingRequests.delete(cacheKey);
			}
		}
		
		// Validate dateRange parameter
		const validDateRanges = ['all', 'this-weekend', 'this-month'];
		if (dateRange && !validDateRanges.includes(dateRange)) {
			return res.status(400).json({ 
				error: 'invalid_date_range',
				message: 'Invalid date range parameter',
				valid_values: validDateRanges 
			});
		}
		
		// Create a promise for this request to enable debouncing
		const requestPromise = (async () => {
			const query = {};
			
			// City filtering with validation
			if (city && city !== 'all') {
				// Validate city parameter - ensure it exists in the database
				const validCities = await Event.distinct('city', { city: { $ne: null, $ne: '' } });
				
				if (!validCities.includes(city)) {
					throw {
						status: 400,
						error: 'invalid_city_parameter',
						message: 'The specified city does not exist in our database',
						valid_cities: validCities.sort()
					};
				}
				
				query.city = city;
			}
			
			if (category && category !== 'all') {
				query.category = category;
			}
			
			// Subcategory filtering
			if (subcategory && subcategory !== 'all') {
				query.subcategory = subcategory;
			}
			
			// Date range filtering
			if (dateRange && dateRange !== 'all') {
				const { startDate: calcStart, endDate: calcEnd } = calculateDateRange(dateRange);
				if (calcStart) query.date = { $gte: new Date(calcStart) };
				if (calcEnd) query.date = { ...query.date, $lte: new Date(calcEnd) };
			} else if (startDate || endDate) {
				// Manual date range (backward compatibility)
				if (startDate) {
					query.date = { $gte: new Date(startDate) };
				}
				
				if (endDate) {
					query.date = { ...query.date, $lte: new Date(endDate) };
				}
			}
			
			if (minPrice) {
				query.min_price = { $gte: parseFloat(minPrice) };
			}
			
			if (maxPrice) {
				query.max_price = { $lte: parseFloat(maxPrice) };
			}
			
			if (featured === 'true') {
				query.is_featured = true;
			}
			
			// Optimize MongoDB query using indexes
			// Use hint to ensure the compound index is used for city queries
			let mongoQuery = Event.find(query);
			
			if (query.city) {
				// Use the compound index (city, category, subcategory, date) for better performance
				mongoQuery = mongoQuery.hint({ city: 1, category: 1, subcategory: 1, date: 1 });
			} else if (query.category && query.subcategory) {
				// Use category-subcategory index
				mongoQuery = mongoQuery.hint({ category: 1, subcategory: 1 });
			} else if (query.category) {
				// Use category index if no city filter
				mongoQuery = mongoQuery.hint({ category: 1 });
			} else if (query.is_featured) {
				// Use featured index for featured queries
				mongoQuery = mongoQuery.hint({ is_featured: -1, date: 1 });
			}
			
			const events = await mongoQuery
				.sort({ is_featured: -1, date: 1, created_at: -1 })
				.lean();
			
			const formattedEvents = events.map(toPublicId);
			
			// Cache the result, especially for popular cities
			const shouldCache = !city || city === 'all' || POPULAR_CITIES.includes(city);
			if (shouldCache) {
				eventsCache.set(cacheKey, {
					data: formattedEvents,
					timestamp: Date.now()
				});
				console.log(`Cached result for key: ${cacheKey}`);
			}
			
			return formattedEvents;
		})();
		
		// Store the promise for debouncing
		pendingRequests.set(cacheKey, requestPromise);
		
		try {
			const result = await requestPromise;
			res.json(result);
		} catch (error) {
			if (error.status) {
				// Validation error
				res.status(error.status).json({
					error: error.error,
					message: error.message,
					valid_cities: error.valid_cities
				});
			} else {
				throw error;
			}
		} finally {
			// Clean up the pending request
			pendingRequests.delete(cacheKey);
		}
		
	} catch (e) {
		console.error('Events API error:', e);
		res.status(500).json({ error: 'events_list_failed', message: 'Failed to fetch events' });
	}
});

// Get all cities for dropdown
app.get('/api/cities', async (req, res) => {
	try {
		const cities = await Event.distinct('city', { city: { $ne: null, $ne: '' } });
		res.json(cities.sort());
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'cities_list_failed' });
	}
});

// Get all categories for dropdown
app.get('/api/categories', async (req, res) => {
	try {
		const categories = await Event.distinct('category', { category: { $ne: null, $ne: '' } });
		res.json(categories.sort());
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'categories_list_failed' });
	}
});

// Get all subcategories for dropdown (optionally filtered by category)
app.get('/api/subcategories', async (req, res) => {
	try {
		const { category } = req.query;
		
		const query = { 
			subcategory: { $ne: null, $ne: '' } 
		};
		
		if (category && category !== 'all') {
			query.category = category;
		}
		
		const subcategories = await Event.distinct('subcategory', query);
		res.json(subcategories.sort());
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'subcategories_list_failed' });
	}
});

// Get events by popular cities
app.get('/api/events/by-cities', async (req, res) => {
	try {
		const popularCities = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya'];
		const cityEvents = {};
		
		for (const city of popularCities) {
			const events = await Event.find({ city })
				.sort({ is_featured: -1, date: 1 })
				.limit(4)
				.lean();
			
			if (events.length > 0) {
				cityEvents[city] = events.map(event => ({
					...event,
					id: event._id.toString(),
					_id: undefined
				}));
			}
		}
		
		res.json(cityEvents);
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'events_by_cities_failed' });
	}
});

// Single event by id
app.get('/api/events/:id', async (req, res) => {
	try {
		const id = req.params.id;
		const event = await Event.findById(id).lean();
		
		if (!event) {
			return res.status(404).json(null);
		}
		
		res.json(toPublicId(event));
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'event_get_failed' });
	}
});

// List tickets of one event
app.get('/api/events/:id/tickets', async (req, res) => {
	try {
		const id = req.params.id;
		const tickets = await Ticket.find({ event_id: id })
			.sort({ created_at: -1 })
			.lean();
		
		const formattedTickets = tickets.map(ticket => ({
			...ticket,
			id: ticket._id.toString(),
			event_id: ticket.event_id.toString(),
			_id: undefined
		}));
		
		res.json(formattedTickets);
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'event_tickets_failed' });
	}
});

app.post('/api/events', authenticateToken, async (req, res) => {
	try {
		const { title, description, date, venue, city, category, min_price, max_price, ticket_price, ticket_image_url, is_featured } = req.body || {};
		
		const event = new Event({
			title,
			description,
			date,
			venue,
			city,
			category,
			min_price: min_price || 0,
			max_price: max_price || 0,
			ticket_price,
			ticket_image_url,
			is_featured: is_featured || false
		});
		
		await event.save();
		
		// Invalidate cache when new event is created
		invalidateEventsCache();
		
		res.status(201).json(toPublicId(event));
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'event_create_failed' });
	}
});

app.put('/api/events/:id', authenticateToken, async (req, res) => {
	try {
		const id = req.params.id;
		const { title, description, date, venue, city, category, min_price, max_price, ticket_price, ticket_image_url, is_featured } = req.body || {};
		
		const event = await Event.findByIdAndUpdate(
			id,
			{
				title,
				description,
				date,
				venue,
				city,
				category,
				min_price: min_price || 0,
				max_price: max_price || 0,
				ticket_price,
				ticket_image_url,
				is_featured: is_featured || false,
				updated_at: new Date()
			},
			{ new: true }
		).lean();
		
		if (!event) {
			return res.status(404).json(null);
		}
		
		// Invalidate cache when event is updated
		invalidateEventsCache();
		
		res.json({
			...event,
			id: event._id.toString(),
			_id: undefined
		});
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'event_update_failed' });
	}
});

app.delete('/api/events/:id', authenticateToken, async (req, res) => {
	try {
		const id = req.params.id;
		
		// Delete all tickets for this event
		const tickets = await Ticket.find({ event_id: id });
		const ticketIds = tickets.map(t => t._id);
		
		// Delete all purchases for these tickets
		await Purchase.deleteMany({ ticket_id: { $in: ticketIds } });
		
		// Delete all tickets
		await Ticket.deleteMany({ event_id: id });
		
		// Delete the event
		await Event.findByIdAndDelete(id);
		
		// Invalidate cache when event is deleted
		invalidateEventsCache();
		
		res.json({ ok: true });
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'event_delete_failed' });
	}
});

// Danger: remove all events+tickets+purchases (dev/cleanup)
app.post('/api/events/cleanup', authenticateToken, async (req, res) => {
	try {
		await Purchase.deleteMany({});
		await Ticket.deleteMany({});
		await Event.deleteMany({});
		
		// Invalidate cache when all events are deleted
		invalidateEventsCache();
		
		res.json({ ok: true });
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'events_cleanup_failed' });
	}
});

// Tickets
app.get('/api/tickets', async (req, res) => {
	try {
		const tickets = await Ticket.find()
			.populate('event_id', 'title ticket_image_url')
			.sort({ created_at: -1 })
			.lean();
		
		const formattedTickets = tickets.map(ticket => {
			const base = toPublicId(ticket);
			return {
				...base,
				event_id: ticket.event_id?._id?.toString() || ticket.event_id,
				event_title: ticket.event_id?.title,
				ticket_image_url: ticket.event_id?.ticket_image_url,
			};
		});
		
		res.json(formattedTickets);
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'tickets_list_failed' });
	}
});

app.post('/api/tickets', authenticateToken, async (req, res) => {
	try {
		const { event_id, name, description, quantity_total, price_eth } = req.body || {};
		
		if (!event_id) return res.status(400).json({ error: 'missing_event_id' });
		if (!quantity_total || Number(quantity_total) <= 0) return res.status(400).json({ error: 'invalid_quantity' });
		if (!price_eth || Number(price_eth) <= 0) return res.status(400).json({ error: 'invalid_price' });
		
		const ticket = new Ticket({
			event_id,
			name,
			description,
			quantity_total,
			price_eth
		});
		
		await ticket.save();
		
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
				// Use MongoDB ObjectId as string for blockchain
				const ticketIdNum = parseInt(ticket._id.toString().slice(-8), 16);
				const tx = await contract.setTicket(ticketIdNum, priceWei, Number(quantity_total || 0));
				await tx.wait();
				console.log(`On-chain ticket set: id=${ticket._id}`);
			} else {
				console.warn('On-chain sync skipped: missing CONTRACT_ADDRESS/PRIVATE_KEY/BLOCKCHAIN_RPC_URL');
			}
		} catch (chainErr) {
			console.warn('On-chain setTicket failed:', chainErr?.message || chainErr);
		}
		
		res.status(201).json({
			...toPublicId(ticket),
			event_id: ticket.event_id.toString()
		});
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'ticket_create_failed' });
	}
});

app.put('/api/tickets/:id', authenticateToken, async (req, res) => {
	try {
		const id = req.params.id;
		const { name, description, quantity_total, price_eth } = req.body || {};
		
		if (quantity_total != null && Number(quantity_total) < 0) return res.status(400).json({ error: 'invalid_quantity' });
		if (price_eth != null && Number(price_eth) < 0) return res.status(400).json({ error: 'invalid_price' });
		
		const updateData = {};
		if (name !== undefined) updateData.name = name;
		if (description !== undefined) updateData.description = description;
		if (quantity_total !== undefined) updateData.quantity_total = quantity_total;
		if (price_eth !== undefined) updateData.price_eth = price_eth;
		updateData.updated_at = new Date();
		
		const ticket = await Ticket.findByIdAndUpdate(id, updateData, { new: true }).lean();
		
		if (!ticket) {
			return res.status(404).json(null);
		}
		
		res.json({
			...toPublicId(ticket),
			event_id: ticket.event_id.toString()
		});
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'ticket_update_failed' });
	}
});

app.delete('/api/tickets/:id', authenticateToken, async (req, res) => {
	try {
		const id = req.params.id;
		
		// Delete all purchases for this ticket
		await Purchase.deleteMany({ ticket_id: id });
		
		// Delete the ticket
		await Ticket.findByIdAndDelete(id);
		
		res.json({ ok: true });
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'ticket_delete_failed' });
	}
});

// Purchases
app.get('/api/purchases', async (req, res) => {
	try {
		const buyer = (req.query.buyer || '').toLowerCase();
		
		const query = buyer ? { buyer_address: buyer } : {};
		
		const purchases = await Purchase.find(query)
			.populate({
				path: 'ticket_id',
				populate: { path: 'event_id' }
			})
			.sort({ purchase_date: -1 })
			.lean();
		
		const formattedPurchases = purchases.map(purchase => {
			const base = toPublicId(purchase);
			return {
				...base,
				ticket_id: purchase.ticket_id?._id?.toString() || purchase.ticket_id,
				ticket_name: purchase.ticket_id?.name,
				ticket_description: purchase.ticket_id?.description,
				price_eth: purchase.ticket_id?.price_eth,
				event_id: purchase.ticket_id?.event_id?._id?.toString(),
				event_title: purchase.ticket_id?.event_id?.title,
				event_date: purchase.ticket_id?.event_id?.date,
				event_venue: purchase.ticket_id?.event_id?.venue,
				event_image_url: purchase.ticket_id?.event_id?.ticket_image_url
			};
		});
		
		res.json(formattedPurchases);
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'purchases_list_failed' });
	}
});

app.get('/api/purchases/:id/qr', async (req, res) => {
	try {
		const id = req.params.id;
		const purchase = await Purchase.findById(id).lean();
		
		if (!purchase) {
			return res.status(404).json({ error: 'not_found' });
		}
		
		let payload = purchase.qr_code_data;
		if (!payload) {
			payload = JSON.stringify({
				ticket_id: purchase.ticket_id.toString(),
				buyer_address: purchase.buyer_address,
				transaction_hash: purchase.transaction_hash
			});
			await Purchase.findByIdAndUpdate(id, { qr_code_data: payload });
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
		const { ticket_id, buyer_address, transaction_hash, quantity } = req.body || {};
		
		if (!ticket_id || !buyer_address || !transaction_hash) {
			return res.status(400).json({ error: 'missing_fields' });
		}
		
		const qty = Math.max(1, Math.min(5, Number(quantity || 1)));
		
		const ticket = await Ticket.findById(ticket_id);
		if (!ticket) {
			return res.status(404).json({ error: 'ticket_not_found' });
		}
		
		if (Number(ticket.quantity_sold || 0) + qty > Number(ticket.quantity_total || 0)) {
			return res.status(400).json({ error: 'sold_out' });
		}
		
		let verified = 0;
		try {
			if (BLOCKCHAIN_RPC_URL && CONTRACT_ADDRESS) {
				const provider = new ethers.JsonRpcProvider(BLOCKCHAIN_RPC_URL);
				const tx = await provider.getTransaction(transaction_hash);
				if (!tx) throw new Error('tx_not_found');
				const from = ethers.getAddress(tx.from);
				const to = tx.to ? ethers.getAddress(tx.to) : '';
				const expectedTo = ethers.getAddress(CONTRACT_ADDRESS);
				const unitWei = ethers.parseEther(String(ticket.price_eth || 0));
				const expectedValue = unitWei * BigInt(qty);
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
		
		const payload = JSON.stringify({ ticket_id, buyer_address, transaction_hash, quantity: qty });
		
		const ids = [];
		for (let i = 0; i < qty; i++) {
			const purchase = new Purchase({
				ticket_id,
				buyer_address: buyer_address.toLowerCase(),
				transaction_hash,
				verified: !!verified,
				qr_code_data: payload
			});
			await purchase.save();
			ids.push(purchase._id.toString());
		}
		
		// Update ticket quantity_sold
		await Ticket.findByIdAndUpdate(ticket_id, {
			$inc: { quantity_sold: qty }
		});
		
		res.status(201).json({ ids, verified: !!verified });
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: 'purchase_failed' });
	}
});

app.get('/', (req, res) => {
	res.json({ name: 'Ticket_Dapp API', database: 'MongoDB' });
});

// Start server
async function startServer() {
	try {
		// Connect to MongoDB
		await connectDB();
		
		// Start Express server
		app.listen(PORT, '0.0.0.0', () => {
			console.log(`  API listening on :${PORT}`);
			console.log(`  Database: MongoDB`);
			console.log(`  Health check: http://localhost:${PORT}/health`);
		});
	} catch (error) {
		console.error('Failed to start server:', error);
		process.exit(1);
	}
}

startServer();
