# Ticket_Dapp

Simple local-first Web2+Web3 hybrid app scaffold. Minimal and clean. Runs fully with Docker.

## Prerequisites
- Docker Desktop (with `docker compose`)

## Quick start
1. Copy environment file
```bash
cp .env.example .env
```

2. Start local Hardhat node and deploy contract
```bash
# Terminal 1
npx hardhat node
# Terminal 2
cd contracts && npm run deploy
# copy deployed address into .env as CONTRACT_ADDRESS and frontend .env as VITE_CONTRACT_ADDRESS
```

3. Start services
```bash
docker compose up -d --build
```

4. Open the app
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000/health`

## Workspaces
- `frontend`: React + Vite + Tailwind
- `backend`: Express API (Node 20)
- `contracts`: Hardhat (optional)

## Environment
- Configured via root `.env` (see `.env.example`). For local Hardhat:
  - `BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545`
  - `CHAIN_ID=31337`
  - `PRIVATE_KEY` from local node account

## Compose services
- `db`: MySQL 8 with empty root password and DB `project_ticketapp`
- `backend`: Express API on port 4000
- `frontend`: Vite dev server on port 5173

## Common commands
- View logs: `docker compose logs -f --tail=100 backend` or `frontend`
- Rebuild: `docker compose up -d --build`
- Stop: `docker compose down`
