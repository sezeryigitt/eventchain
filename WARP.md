# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

Project overview
- Monorepo with three apps:
  - frontend: React + Vite + Tailwind + Vitest test runner
  - backend: Node.js (Express) + MongoDB (Mongoose)
  - contracts: Solidity smart contracts using Hardhat
- Local development favors a Hardhat local chain (chainId 31337) and a local MongoDB instance.
- Key integration flows:
  - Frontend buys on-chain via ethers, then POSTs purchase to backend for persistence and optional on-chain verification.
  - Backend can also best-effort sync ticket metadata on-chain when creating tickets (setTicket) if env is configured.
  - Mapping between MongoDB ticket IDs and on-chain IDs uses the last 8 hex chars of the Mongo ObjectId (both frontend and backend derive the same number).

Commands you will commonly use

Root via Docker Compose (recommended all-in-one dev)
- Start all services (frontend on http://localhost:3000, backend on http://localhost:4001, Hardhat on http://127.0.0.1:8545)
  docker-compose up -d
- Stop services
  docker-compose down

Frontend (React app)
- Install deps
  cd frontend && npm install
- Dev server (Vite)
  npm run dev
- Build
  npm run build
- Preview production build
  npm run preview
- Run tests once (Vitest)
  npm test
- Watch tests (interactive)
  npm run test:watch
- Run a single test file
  npx vitest run src/test/Events.urlState.test.jsx
- Run tests matching a name
  npx vitest -t "MapPage"

Backend (Express API)
- Install deps
  cd backend && npm install
- Start in dev (nodemon)
  npm run dev
- Start in prod
  npm start
- Seed database (creates admin user if ADMIN_WALLET is set; resets events/tickets)
  node backend/scripts/seed-mongodb.js
- Verify MongoDB connection and sample data
  node backend/scripts/verify-mongodb.js
- Restore backup into local MongoDB
  node backend/scripts/restore-to-local-mongodb.js
- Health check endpoint
  GET http://localhost:4001/health

Contracts (Hardhat)
- Install deps
  cd contracts && npm install
- Start local chain (if not using docker-compose hardhat service)
  npx hardhat node --hostname 0.0.0.0
- Compile
  npm run compile
- Run all tests (Mocha via Hardhat)
  npm test
- Run a single test file
  npx hardhat test test/ticket.test.js
- Run tests matching a name
  npx hardhat test --grep "allows a buy"
- Deploy to localhost network (requires a local hardhat node)
  npm run deploy
- Set a sample ticket on deployed contract (uses env for address and params)
  npx hardhat run scripts/setTicket.js --network localhost

Environments and configuration
- .env at repo root is read by both backend and frontend (via Docker), and Hardhat scripts:
  - MONGODB_URI: mongodb://localhost:27017/ticketDapp (backend connects via backend/src/db-mongo.js)
  - PORT: backend HTTP port (default 4001)
  - ADMIN_WALLET: optional wallet address to seed as admin
  - BLOCKCHAIN_RPC_URL: JSON-RPC URL (Hardhat local by default)
  - PRIVATE_KEY: signer for backend’s on-chain setTicket best-effort sync
  - VITE_API_BASE_URL: used by frontend axios client (default http://localhost:4001)
  - VITE_CONTRACT_ADDRESS: on-chain TicketDapp address used by frontend buy flow
- Ports when using docker-compose:
  - Frontend: http://localhost:3000 (proxied to Vite’s 5173)
  - Backend: http://localhost:4001
  - Hardhat JSON-RPC: http://127.0.0.1:8545

High-level architecture and code structure
- Frontend (frontend/)
  - Routing and app shell defined in src/main.jsx. Providers: AuthProvider, WalletProvider, CityProvider, SearchProvider.
  - WalletContext handles MetaMask connection, chain switching (targets Hardhat local 31337), and basic address state.
  - AuthContext stores a JWT in localStorage after /api/auth/login; ProtectedRoute gates /admin/* routes.
  - Map-first UX (src/pages/Map.jsx):
    - Loads city-scoped events from backend /api/events with query params.
    - Derives map-ready coordinates for events lacking explicit location using a deterministic fallback per city.
    - Supports client-side filters (search/category/price) and selection to load tickets for an event.
    - buyTicket() uses ethers with VITE_CONTRACT_ADDRESS to call contract.buy(id) then POST /api/purchases to persist.
  - Axios client (src/api/client.js) is pre-configured using VITE_API_BASE_URL.
  - Vitest configured in vite.config.mjs with jsdom and src/test/setup.js (router mocks, jest-dom).

- Backend (backend/)
  - Express server (server.js) provides REST APIs for events, tickets, purchases, users, and auth.
  - Data layer via Mongoose models: Event, Ticket, Purchase, User in src/models/* with sensible indexes.
  - Auth: POST /api/auth/login issues JWT (env ADMIN_USERNAME/ADMIN_PASSWORD if set; defaults exist); middleware in src/middleware/auth.js protects admin endpoints.
  - Purchases: POST /api/purchases records on-chain transactions and attempts on-chain verification against CONTRACT_ADDRESS and BLOCKCHAIN_RPC_URL if provided.
  - On ticket creation, best-effort on-chain setTicket is attempted if CONTRACT_ADDRESS, PRIVATE_KEY, and BLOCKCHAIN_RPC_URL exist.
  - Mongo connection logic (src/db-mongo.js) tries multiple URIs and emits actionable diagnostics if unavailable.

- Contracts (contracts/)
  - TicketDapp.sol exposes setTicket, buy, buyMany with a simple mapping of id -> Ticket{priceWei, quantityTotal, quantitySold} and a TicketPurchased event.
  - Hardhat config (hardhat.config.js) targets localhost network by default.
  - Scripts: scripts/deploy.js deploys TicketDapp; scripts/setTicket.js configures a ticket using env for contract address and sample params.
  - Tests (test/ticket.test.js) cover basic buy flow and emitted events.

Notes and gotchas specific to this repo
- Ticket ID mapping: Frontend’s getContractTicketId() and backend’s setTicket() derive an on-chain integer id from the last 8 hex chars of the MongoDB ObjectId. Ensure tickets used for on-chain buys have been set on-chain with that derived id.
- City scoping: UI expects a “City, ST” format for valid U.S. cities; CityContext enforces a modal selection and stores it in localStorage.
- Admin: Auth-protected admin pages under /admin/* require a JWT obtained from /api/auth/login; the backend default credentials can be overridden via env.
- Data bootstrapping: Use restore-to-local-mongodb.js for loading backup data, or seed-mongodb.js to generate a curated event set; then verify with verify-mongodb.js.

Related docs in this repo
- MONGODB_SETUP.md: OS-specific installation, service management, and troubleshooting for running MongoDB locally.
- docker-compose.yml: Orchestrates backend, frontend, and a Hardhat node for a turnkey dev environment.
