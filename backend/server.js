const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { connectDB } = require("./src/db-mongo");
const { authenticateToken } = require("./src/middleware/auth");
const authRoutes = require("./src/routes/auth");
const QRCode = require("qrcode");
const { ethers } = require("ethers");
const { toPublicId } = require("./src/utils/format");

const Event = require("./src/models/Event");
const Ticket = require("./src/models/Ticket");
const Purchase = require("./src/models/Purchase");
const User = require("./src/models/User");

dotenv.config();

const app = express();

// CORS configuration - allow all origins in development
app.use(
  cors({
    origin: "*",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 4001;
const clean = (v) => (v || "").trim();
const ADMIN_WALLET = clean(process.env.ADMIN_WALLET).toLowerCase();
const BLOCKCHAIN_RPC_URL = clean(process.env.BLOCKCHAIN_RPC_URL);
const CONTRACT_ADDRESS = clean(
  process.env.CONTRACT_ADDRESS || process.env.VITE_CONTRACT_ADDRESS
);
const PRIVATE_KEY = clean(process.env.PRIVATE_KEY);

app.get("/health", async (req, res) => {
  try {
    await Event.findOne().limit(1);
    res.json({ ok: true, db: "up", type: "mongodb" });
  } catch (err) {
    res.status(500).json({ ok: false, error: "db_down" });
  }
});

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.get("/api/config", (req, res) => {
  res.json({
    ADMIN_WALLET: ADMIN_WALLET || null,
    CONTRACT_ADDRESS: CONTRACT_ADDRESS || null,
  });
});

app.get("/api/test-state", async (req, res) => {
  try {
    const stateCode = req.query.state || "NY";
    
    const regexQuery = { city: { $regex: `, ${stateCode}$` } };
    const events = await Event.find(regexQuery).lean();
    const cities = [...new Set(events.map(e => e.city))];
    
    res.json({
      stateCode,
      regex: `, ${stateCode}$`,
      totalEvents: events.length,
      cities: cities.sort(),
      sample: events.slice(0, 3).map(e => ({ title: e.title, city: e.city }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const POPULAR_CITIES = [
  "New York",
  "Los Angeles",
  "Chicago",
  "Houston",
  "Miami",
];

// Helper function to calculate date range based on filter
function calculateDateRange(range) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  switch (range) {
    case "this-weekend":
      const dayOfWeek = today.getDay();
      const daysUntilSaturday = (6 - dayOfWeek + 7) % 7;
      const saturday = new Date(today);
      saturday.setDate(today.getDate() + daysUntilSaturday);

      const sunday = new Date(saturday);
      sunday.setDate(saturday.getDate() + 1);
      sunday.setHours(23, 59, 59, 999);

      return {
        startDate: saturday.toISOString(),
        endDate: sunday.toISOString(),
      };

    case "this-month":
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0,
        23,
        59,
        59,
        999
      );

      return {
        startDate: firstDay.toISOString(),
        endDate: lastDay.toISOString(),
      };

    default:
      return { startDate: null, endDate: null };
  }
}

app.get("/api/events", async (req, res) => {
  try {
    const {
      city,
      category,
      subcategory,
      dateRange,
      startDate,
      endDate,
      minPrice,
      maxPrice,
      featured,
    } = req.query;

    const validDateRanges = ["all", "this-weekend", "this-month"];
    if (dateRange && !validDateRanges.includes(dateRange)) {
      return res.status(400).json({
        error: "invalid_date_range",
        message: "Invalid date range parameter",
        valid_values: validDateRanges,
      });
    }

    (async () => {
      const query = {};

      if (city && city !== "all") {
        // Check if it's explicitly marked as a state filter with STATE: prefix
        let isStateFilter = false;
        let cityName, stateCode;
        
        if (city.startsWith("STATE:")) {
          const stateString = city.substring(6);
          const parts = stateString.split(", ");
          cityName = parts[0];
          stateCode = parts[1];
          isStateFilter = true;
        } else {
          const US_STATES = {
            "California": "CA",
            "Florida": "FL",
            "Texas": "TX",
            "Illinois": "IL",
            "Nevada": "NV",
            "Massachusetts": "MA",
            "Colorado": "CO",
            "Pennsylvania": "PA",
            "Louisiana": "LA",
            "Arizona": "AZ",
            "Oregon": "OR"
          };
          
          const cityParts = city.split(", ");
          cityName = cityParts[0];
          stateCode = cityParts[1];
          
          if (cityParts.length === 2 && stateCode && stateCode.length === 2) {
            if (US_STATES[cityName] === stateCode) {
              isStateFilter = true;
            }
          }
        }
        
        if (isStateFilter) {
          query.city = { $regex: `, ${stateCode}$` };
        } else {
          const validCities = await Event.distinct("city", {
            city: { $ne: null, $ne: "" },
          });

          if (!validCities.includes(city)) {
            throw {
              status: 400,
              error: "invalid_city_parameter",
              message: "The specified city does not exist in our database",
              valid_cities: validCities.sort(),
            };
          }

          query.city = city;
        }
      }

      if (category && category !== "all") {
        query.category = category;
      }

      if (subcategory && subcategory !== "all") {
        query.subcategory = subcategory;
      }

      if (dateRange && dateRange !== "all") {
        const { startDate: calcStart, endDate: calcEnd } =
          calculateDateRange(dateRange);
        if (calcStart) query.date = { $gte: new Date(calcStart) };
        if (calcEnd) query.date = { ...query.date, $lte: new Date(calcEnd) };
      } else if (startDate || endDate) {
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

      if (featured === "true") {
        query.is_featured = true;
      }

      const events = await Event.find(query)
        .sort({ is_featured: -1, date: 1, created_at: -1 })
        .lean();

      const formattedEvents = events.map(toPublicId);
      res.json(formattedEvents);
    })().catch((error) => {
      if (error.status) {
        res.status(error.status).json({
          error: error.error,
          message: error.message,
          valid_cities: error.valid_cities,
        });
      } else {
        throw error;
      }
    });
  } catch (e) {
    console.error("Events API error:", e);
    res
      .status(500)
      .json({ error: "events_list_failed", message: "Failed to fetch events" });
  }
});

app.get("/api/cities", async (req, res) => {
  try {
    const cities = await Event.distinct("city", {
      city: { $ne: null, $ne: "" },
    });
    res.json(cities.sort());
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "cities_list_failed" });
  }
});

app.get("/api/categories", async (req, res) => {
  try {
    const categories = await Event.distinct("category", {
      category: { $ne: null, $ne: "" },
    });
    res.json(categories.sort());
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "categories_list_failed" });
  }
});

app.get("/api/subcategories", async (req, res) => {
  try {
    const { category } = req.query;

    const query = {
      subcategory: { $ne: null, $ne: "" },
    };

    if (category && category !== "all") {
      query.category = category;
    }

    const subcategories = await Event.distinct("subcategory", query);
    res.json(subcategories.sort());
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "subcategories_list_failed" });
  }
});


app.get("/api/events/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const event = await Event.findById(id).lean();

    if (!event) {
      return res.status(404).json(null);
    }

    res.json(toPublicId(event));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "event_get_failed" });
  }
});

app.get("/api/events/:id/tickets", async (req, res) => {
  try {
    const id = req.params.id;
    const tickets = await Ticket.find({ event_id: id })
      .sort({ created_at: -1 })
      .lean();

    const formattedTickets = tickets.map((ticket) => ({
      ...ticket,
      id: ticket._id.toString(),
      event_id: ticket.event_id.toString(),
      _id: undefined,
    }));

    res.json(formattedTickets);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "event_tickets_failed" });
  }
});

app.post("/api/events", authenticateToken, async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      venue,
      city,
      category,
      min_price,
      max_price,
      ticket_price,
      ticket_image_url,
      is_featured,
      location,
    } = req.body || {};

    const eventData = {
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
    };

    if (location && location.lat !== undefined && location.lng !== undefined) {
      eventData.location = {
        lat: location.lat,
        lng: location.lng,
      };
    }

    const event = new Event(eventData);

    await event.save();
    res.status(201).json(toPublicId(event));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "event_create_failed" });
  }
});

app.put("/api/events/:id", authenticateToken, async (req, res) => {
  try {
    const id = req.params.id;
    const {
      title,
      description,
      date,
      venue,
      city,
      category,
      min_price,
      max_price,
      ticket_price,
      ticket_image_url,
      is_featured,
      location,
    } = req.body || {};

    const updateData = {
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
      updated_at: new Date(),
    };

    if (location && location.lat !== undefined && location.lng !== undefined) {
      updateData.location = {
        lat: location.lat,
        lng: location.lng,
      };
    }

    const event = await Event.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).lean();

    if (!event) {
      return res.status(404).json(null);
    }

    res.json({
      ...event,
      id: event._id.toString(),
      _id: undefined,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "event_update_failed" });
  }
});

app.delete("/api/events/:id", authenticateToken, async (req, res) => {
  try {
    const id = req.params.id;

    const tickets = await Ticket.find({ event_id: id });
    const ticketIds = tickets.map((t) => t._id);
    await Purchase.deleteMany({ ticket_id: { $in: ticketIds } });
    await Ticket.deleteMany({ event_id: id });
    await Event.findByIdAndDelete(id);

    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "event_delete_failed" });
  }
});

app.post("/api/events/cleanup", authenticateToken, async (req, res) => {
  try {
    await Purchase.deleteMany({});
    await Ticket.deleteMany({});
    await Event.deleteMany({});

    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "events_cleanup_failed" });
  }
});

app.get("/api/tickets", async (req, res) => {
  try {
    const tickets = await Ticket.find()
      .populate("event_id", "title ticket_image_url")
      .sort({ created_at: -1 })
      .lean();

    const formattedTickets = tickets.map((ticket) => {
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
    res.status(500).json({ error: "tickets_list_failed" });
  }
});

app.post("/api/tickets", authenticateToken, async (req, res) => {
  try {
    const { event_id, name, description, quantity_total, price_eth } =
      req.body || {};

    if (!event_id) return res.status(400).json({ error: "missing_event_id" });
    if (!quantity_total || Number(quantity_total) <= 0)
      return res.status(400).json({ error: "invalid_quantity" });
    if (!price_eth || Number(price_eth) <= 0)
      return res.status(400).json({ error: "invalid_price" });

    const ticket = new Ticket({
      event_id,
      name,
      description,
      quantity_total,
      price_eth,
    });

    await ticket.save();

    // Try to sync on-chain ticket mapping (best-effort)
    try {
      if (BLOCKCHAIN_RPC_URL && CONTRACT_ADDRESS && PRIVATE_KEY) {
        const provider = new ethers.JsonRpcProvider(BLOCKCHAIN_RPC_URL);
        const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
        const abi = [
          "function setTicket(uint256 id, uint256 priceWei, uint256 quantityTotal)",
        ];
        const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);
        const priceWei = ethers.parseEther(String(price_eth || 0));
        // Use MongoDB ObjectId as string for blockchain
        const ticketIdNum = parseInt(ticket._id.toString().slice(-8), 16);
        const tx = await contract.setTicket(
          ticketIdNum,
          priceWei,
          Number(quantity_total || 0)
        );
        await tx.wait();
      } else {
        console.warn(
          "On-chain sync skipped: missing CONTRACT_ADDRESS/PRIVATE_KEY/BLOCKCHAIN_RPC_URL"
        );
      }
    } catch (chainErr) {
      console.warn("On-chain setTicket failed:", chainErr?.message || chainErr);
    }

    res.status(201).json({
      ...toPublicId(ticket),
      event_id: ticket.event_id.toString(),
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "ticket_create_failed" });
  }
});

app.put("/api/tickets/:id", authenticateToken, async (req, res) => {
  try {
    const id = req.params.id;
    const { name, description, quantity_total, price_eth } = req.body || {};

    if (quantity_total != null && Number(quantity_total) < 0)
      return res.status(400).json({ error: "invalid_quantity" });
    if (price_eth != null && Number(price_eth) < 0)
      return res.status(400).json({ error: "invalid_price" });

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (quantity_total !== undefined)
      updateData.quantity_total = quantity_total;
    if (price_eth !== undefined) updateData.price_eth = price_eth;
    updateData.updated_at = new Date();

    const ticket = await Ticket.findByIdAndUpdate(id, updateData, {
      new: true,
    }).lean();

    if (!ticket) {
      return res.status(404).json(null);
    }

    res.json({
      ...toPublicId(ticket),
      event_id: ticket.event_id.toString(),
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "ticket_update_failed" });
  }
});

app.delete("/api/tickets/:id", authenticateToken, async (req, res) => {
  try {
    const id = req.params.id;

    await Purchase.deleteMany({ ticket_id: id });
    await Ticket.findByIdAndDelete(id);

    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "ticket_delete_failed" });
  }
});


app.get("/api/purchases", async (req, res) => {
  try {
    const buyer = (req.query.buyer || "").toLowerCase();

    const query = buyer ? { buyer_address: buyer } : {};

    const purchases = await Purchase.find(query)
      .populate({
        path: "ticket_id",
        populate: { path: "event_id" },
      })
      .sort({ purchase_date: -1 })
      .lean();

    const formattedPurchases = purchases.map((purchase) => {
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
        event_image_url: purchase.ticket_id?.event_id?.ticket_image_url,
      };
    });

    res.json(formattedPurchases);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "purchases_list_failed" });
  }
});

app.get("/api/purchases/:id/qr", async (req, res) => {
  try {
    const id = req.params.id;
    const purchase = await Purchase.findById(id).lean();

    if (!purchase) {
      return res.status(404).json({ error: "not_found" });
    }

    let payload = purchase.qr_code_data;
    if (!payload) {
      payload = JSON.stringify({
        ticket_id: purchase.ticket_id.toString(),
        buyer_address: purchase.buyer_address,
        transaction_hash: purchase.transaction_hash,
      });
      await Purchase.findByIdAndUpdate(id, { qr_code_data: payload });
    }

    const buf = await QRCode.toBuffer(payload, { type: "png" });
    res.setHeader("Content-Type", "image/png");
    return res.send(buf);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "qr_failed" });
  }
});

app.post("/api/purchases", async (req, res) => {
  try {
    const { ticket_id, buyer_address, transaction_hash, quantity } =
      req.body || {};

    if (!ticket_id || !buyer_address || !transaction_hash) {
      return res.status(400).json({ error: "missing_fields" });
    }

    const qty = Math.max(1, Math.min(5, Number(quantity || 1)));

    const ticket = await Ticket.findById(ticket_id);
    if (!ticket) {
      return res.status(404).json({ error: "ticket_not_found" });
    }

    // Check if buyer already has 5 tickets of this type
    const existingPurchases = await Purchase.countDocuments({
      ticket_id: ticket_id,
      buyer_address: buyer_address.toLowerCase(),
    });

    if (existingPurchases + qty > 5) {
      return res.status(400).json({
        error: "max_tickets_per_wallet",
        message: `Purchase blocked: You already own ${existingPurchases} ticket(s) of this type. To prevent ticket scalping and ensure fair distribution, we limit purchases to 5 tickets per wallet address.`,
        already_purchased: existingPurchases,
      });
    }

    if (
      Number(ticket.quantity_sold || 0) + qty >
      Number(ticket.quantity_total || 0)
    ) {
      return res.status(400).json({ error: "sold_out" });
    }

    let verified = 0;
    try {
      if (BLOCKCHAIN_RPC_URL && CONTRACT_ADDRESS) {
        const provider = new ethers.JsonRpcProvider(BLOCKCHAIN_RPC_URL);
        const tx = await provider.getTransaction(transaction_hash);
        if (!tx) throw new Error("tx_not_found");
        const from = ethers.getAddress(tx.from);
        const to = tx.to ? ethers.getAddress(tx.to) : "";
        const expectedTo = ethers.getAddress(CONTRACT_ADDRESS);
        const unitWei = ethers.parseEther(String(ticket.price_eth || 0));
        const expectedValue = unitWei * BigInt(qty);
        if (from.toLowerCase() !== buyer_address.toLowerCase())
          throw new Error("from_mismatch");
        if (to.toLowerCase() !== expectedTo.toLowerCase())
          throw new Error("to_mismatch");
        if (tx.value !== expectedValue) throw new Error("value_mismatch");
        verified = 1;
      } else {
        console.warn("Sepolia env missing, skipping on-chain verification");
      }
    } catch (verr) {
      console.warn("on-chain verification failed:", verr.message || verr);
    }

    const payload = JSON.stringify({
      ticket_id,
      buyer_address,
      transaction_hash,
      quantity: qty,
    });

    const ids = [];
    for (let i = 0; i < qty; i++) {
      const purchase = new Purchase({
        ticket_id,
        buyer_address: buyer_address.toLowerCase(),
        transaction_hash,
        verified: !!verified,
        qr_code_data: payload,
      });
      await purchase.save();
      ids.push(purchase._id.toString());
    }

    await Ticket.findByIdAndUpdate(ticket_id, {
      $inc: { quantity_sold: qty },
    });

    res.status(201).json({ ids, verified: !!verified });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "purchase_failed" });
  }
});

app.post("/api/users/connect", async (req, res) => {
  try {
    const { wallet_address } = req.body;
    
    if (!wallet_address) {
      return res.status(400).json({ error: "wallet_address_required" });
    }

    const normalizedAddress = wallet_address.toLowerCase().trim();

    let user = await User.findOne({ wallet_address: normalizedAddress });

    if (user) {
      user.last_seen = new Date();
      await user.save();
    } else {
      user = await User.create({
        wallet_address: normalizedAddress,
        is_admin: false,
        created_at: new Date(),
        last_seen: new Date()
      });
    }

    res.json(toPublicId(user));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "user_connect_failed" });
  }
});

app.get("/api/users", async (req, res) => {
  try {
    const users = await User.find()
      .sort({ last_seen: -1 })
      .limit(100)
      .lean();


    const formatted = users.map(u => ({
      ...toPublicId(u),
      address: u.wallet_address,
      name: `${u.wallet_address.slice(0, 6)}...${u.wallet_address.slice(-4)}`
    }));
    
    res.json(formatted);
  } catch (e) {
    console.error("Error in /api/users:", e);
    res.status(500).json({ error: "users_fetch_failed" });
  }
});

app.post("/api/transfer", async (req, res) => {
  try {
    const { purchaseId, recipient } = req.body;

    if (!purchaseId || !recipient) {
      return res.status(400).json({ error: "missing_parameters" });
    }

    const normalizedRecipient = recipient.toLowerCase().trim();

    const purchase = await Purchase.findById(purchaseId);
    
    if (!purchase) {
      return res.status(404).json({ error: "purchase_not_found" });
    }

    purchase.buyer_address = normalizedRecipient;
    await purchase.save();

    let user = await User.findOne({ wallet_address: normalizedRecipient });
    if (!user) {
      await User.create({
        wallet_address: normalizedRecipient,
        is_admin: false,
        created_at: new Date(),
        last_seen: new Date()
      });
    } else {
      user.last_seen = new Date();
      await user.save();
    }

    res.json({ 
      success: true, 
      message: "Transfer completed",
      purchase: toPublicId(purchase)
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "transfer_failed" });
  }
});

app.get("/", (req, res) => {
  res.json({ name: "Ticket_Dapp API", database: "MongoDB" });
});

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
