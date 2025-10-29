# TicketDapp - Decentralized Ticket Platform

A blockchain-based ticket platform built with React, Node.js, MongoDB, and Hardhat.

## Prerequisites

- Docker & Docker Compose
- Node.js (v20 or higher)
- Git

## Quick Start

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd ticketDapp
   ```

2. **Run the magic command:**
   ```bash
   npm run up
   ```
   This single command will:
   - Create all `.env` files from `.env.example` templates
   - Build all Docker images (first time takes 5-10 minutes)
   - Start all services in background (Frontend, Backend, MongoDB, Hardhat)

   **Note:** First-time setup downloads npm packages and takes time. Be patient!

3. **Check service status:**
   ```bash
   docker ps
   ```
   All 4 containers should show "Up" status.

4. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:4001
   - MongoDB: localhost:27018
   - Hardhat Network: http://localhost:8545

**That's it!** Your entire development environment is ready with sample data automatically loaded!

## MongoDB Connection

The Docker MongoDB runs on port **27018** (not 27017) to avoid conflicts with local MongoDB installations.

To connect with MongoDB Compass:
```
mongodb://localhost:27018
```

Database name: `ticketDapp`

## Available Scripts

- `npm run up` - **Magic command!** Setup + Build + Start everything (background mode)
- `npm run up:watch` - Same as `up` but shows live logs (watch mode)
- `npm run setup` - Only create .env files from templates
- `npm run docker:up` - Start containers (without building)
- `npm run docker:down` - Stop all Docker containers
- `npm run docker:logs` - View container logs

## Project Structure

```
ticketDapp/
├── backend/          # Node.js API server
├── frontend/         # React application
├── contracts/        # Hardhat smart contracts
├── data/             # Persistent data (gitignored)
│   └── mongodb/      # MongoDB data directory
├── docker-compose.yml
├── .env.example      # Environment variables template
└── setup.js          # Setup automation script
```

## MongoDB Data Persistence

MongoDB data is persisted in `./data/mongodb` directory. This ensures:
- Data survives container restarts
- Changes made in MongoDB Compass are immediately reflected in the application
- Data is shared between all containers and local connections

## Database Seeding (Auto)

The project includes sample data in `mongo-seed/` directory (787 documents):
- 190 events
- 570 tickets
- 24 purchases
- 3 users

**This data is automatically loaded on first run!**

When MongoDB starts with an empty database, it automatically runs the init script that imports all seed data. No manual steps required!

### Re-seeding the Database

If you need to reset the database to initial state:

1. **Completely reset (clears all data and re-seeds):**
   ```bash
   docker-compose down -v
   docker-compose up -d
   ```

2. **Manual seed (keeps container running):**
   ```bash
   docker exec ticketdapp-mongodb mongosh ticketDapp --eval "db.dropDatabase()"
   docker exec ticketdapp-mongodb mongorestore --db ticketDapp /docker-entrypoint-initdb.d/seed/
   ```

### Updating Seed Data

To export current database state as new seed data:
```bash
docker exec ticketdapp-mongodb mongodump --db=ticketDapp --out=/dump
docker cp ticketdapp-mongodb:/dump/ticketDapp ./mongo-seed
```

## Troubleshooting

### First-Time Setup Taking Too Long

If `npm run up` seems stuck:

1. **It's probably normal!** First build takes 5-15 minutes:
   - Downloading Docker images
   - Installing npm packages for frontend & hardhat
   - Building containers

2. **Check what's happening:**
   ```bash
   docker-compose logs -f
   ```
   Or check specific service:
   ```bash
   docker-compose logs -f frontend
   docker-compose logs -f hardhat
   ```

3. **If truly stuck (no new logs for 5+ minutes):**
   ```bash
   Ctrl+C  # Stop the process
   docker-compose down
   npm run up
   ```

### Port Conflicts

If you get port conflicts:
- MongoDB: Check if another MongoDB is running on port 27018
- Frontend: Port 3000 might be in use
- Backend: Port 4001 might be in use
- Hardhat: Port 8545 might be in use

### MongoDB Connection Issues

1. Verify MongoDB is running:
   ```bash
   docker ps | grep mongodb
   ```

2. Check MongoDB logs:
   ```bash
   docker logs ticketdapp-mongodb
   ```

3. Ensure you're connecting to port 27018 (not 27017)

## Contributing

1. Make your changes
2. Test locally with `npm run docker:up`
3. Commit and push to GitHub
4. Create a pull request
