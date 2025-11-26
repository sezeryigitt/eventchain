# 🐳 Docker Quick Start Guide

Get EventChain running locally in **under 5 minutes** using Docker!

## Prerequisites

- **Docker Desktop** installed ([Download](https://www.docker.com/products/docker-desktop))
- **Git** installed
- **MetaMask** browser extension (for wallet connection)

## 🚀 Quick Start (One Command)

```bash
# Clone the repository
git clone https://github.com/sezeryigitt/eventchain.git
cd eventchain

# Start everything with one command!
npm run up
```

That's it! The script will:
1. ✅ Create `.env` files from examples
2. ✅ Build Docker images
3. ✅ Start 3 services (frontend, backend, MongoDB)
4. ✅ Seed database with sample data (190 events, 570 tickets)

### Access Your Application

After startup (2-5 minutes), open:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4001
- **API Health Check**: http://localhost:4001/api/health
- **MongoDB**: mongodb://localhost:27018 (for GUI tools like MongoDB Compass)

> **Note**: Services communicate internally via Docker network using `mongodb:27017`, but you can access from your host machine using `localhost:27018`.

## 📋 What Gets Installed

### Services Running

| Service | Container Name | Port | Purpose |
|---------|---------------|------|---------|
| Frontend | `eventchain-frontend` | 3000 | React app (Vite dev server) |
| Backend | `eventchain-backend` | 4001 | Node.js API server |
| MongoDB | `eventchain-mongodb` | 27018 | Database |

### Sample Data

The database is automatically seeded with:
- 📍 **190 Events** across multiple US states
- 🎫 **570 Ticket Types** with various prices
- 👤 **3 Test Users** with wallet addresses
- 🛒 **24 Sample Purchases** for demo

## 🎮 Next Steps

### 1. Setup MetaMask

1. Install [MetaMask](https://metamask.io/) browser extension
2. Create/Import wallet
3. Add Sepolia Testnet:
   - Network Name: `Sepolia Testnet`
   - RPC URL: `https://rpc.sepolia.org`
   - Chain ID: `11155111`
   - Currency: `ETH`

4. Get free test ETH:
   - Visit: https://cloud.google.com/application/web3/faucet/ethereum/sepolia
   - Connect wallet and receive 0.05 ETH instantly

### 2. Connect Wallet

1. Open http://localhost:3000
2. Click "Connect Wallet"
3. Approve MetaMask connection
4. Your wallet address appears in navbar

### 3. Browse & Purchase

1. Browse events by city/category
2. Select an event
3. Choose ticket quantity (max 5 per wallet)
4. Click "Complete Purchase"
5. Approve transaction in MetaMask
6. View your tickets in "My Tickets"

## 🛠️ Useful Commands

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
```

### Stop Services

```bash
# Stop all
docker-compose down

# Stop and remove volumes (deletes database)
docker-compose down -v
```

### Restart Services

```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart backend
```

### Rebuild After Changes

```bash
# Rebuild and restart
docker-compose up --build -d

# Rebuild specific service
docker-compose up --build -d backend
```

### Access MongoDB Shell

```bash
docker exec -it eventchain-mongodb mongosh eventchain
```

### Database Backup

```bash
# Create backup
docker exec eventchain-mongodb mongodump --out=/dump

# Copy backup to host
docker cp eventchain-mongodb:/dump ./backup

# Restore backup
docker exec -i eventchain-mongodb mongorestore /dump
```

## 🐛 Troubleshooting

### Port Already in Use

**Error**: `Bind for 0.0.0.0:3000 failed: port is already allocated`

**Solution**:
```bash
# Find process using the port
# Windows PowerShell:
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess

# macOS/Linux:
lsof -i :3000

# Kill the process or change port in docker-compose.yml
```

### MongoDB Connection Failed

**Error**: `MongooseServerSelectionError: connect ECONNREFUSED`

**Solution**:
```bash
# Check MongoDB is running
docker ps | grep mongodb

# Restart MongoDB
docker-compose restart mongodb

# Check logs
docker-compose logs mongodb
```

### Frontend Not Loading

**Error**: Blank page or `ERR_CONNECTION_REFUSED`

**Solution**:
```bash
# Check frontend logs
docker-compose logs frontend

# Verify backend is accessible
curl http://localhost:4001/api/health

# Rebuild frontend
docker-compose up --build -d frontend
```

### Hot Reload Not Working

**Issue**: Code changes not reflecting in browser

**Solution**:
```bash
# Volumes are already configured for hot reload
# Make sure you're editing files in the correct directory
# Restart if needed:
docker-compose restart frontend
```

### Database Not Seeded

**Issue**: No events showing up

**Solution**:
```bash
# Check if seed ran successfully
docker-compose logs backend | grep "Database seeding"

# Manually seed database
docker exec -it eventchain-backend npm run seed

# Or restart backend (seed runs on startup)
docker-compose restart backend
```

### Docker Desktop Not Starting

**Windows**: Enable WSL 2
- Settings → Update & Security → Windows Features
- Enable "Virtual Machine Platform" and "Windows Subsystem for Linux"
- Restart computer

**macOS**: Check virtualization
- System Preferences → Security & Privacy
- Allow Docker Desktop

**Linux**: Check Docker daemon
```bash
sudo systemctl start docker
sudo systemctl enable docker
```

## 🔧 Configuration

### Environment Variables

Edit `.env` files in root directory to customize:

```env
# Root .env
MONGODB_URI=mongodb://mongodb:27017/eventchain
PORT=4001
VITE_API_BASE_URL=http://localhost:4001
```

After editing, restart services:
```bash
docker-compose down
docker-compose up -d
```

### Change Ports

Edit `docker-compose.yml`:

```yaml
services:
  frontend:
    ports:
      - '8080:5173'  # Change 8080 to your preferred port
  
  backend:
    ports:
      - '5000:4001'  # Change 5000 to your preferred port
```

## 🎯 Development Workflow

### Making Code Changes

1. **Frontend changes**: Edit files in `frontend/src/`
   - Hot reload is enabled
   - Changes appear instantly in browser

2. **Backend changes**: Edit files in `backend/src/`
   - Nodemon restarts server automatically
   - Check logs: `docker-compose logs -f backend`

3. **Database changes**: Modify seed files in `mongo-seed/`
   - Restart backend: `docker-compose restart backend`
   - Or manually seed: `docker exec -it eventchain-backend npm run seed`

### Running Tests

```bash
# Backend tests
docker exec -it eventchain-backend npm test

# Frontend tests
docker exec -it eventchain-frontend npm test
```

### Install New Dependencies

```bash
# Backend
docker exec -it eventchain-backend npm install <package-name>
docker-compose restart backend

# Frontend
docker exec -it eventchain-frontend npm install <package-name>
docker-compose restart frontend
```

## 📊 Monitoring

### Check Service Health

```bash
# All services status
docker-compose ps

# Backend API health
curl http://localhost:4001/api/health

# Frontend accessibility
curl http://localhost:3000
```

### Resource Usage

```bash
# Container stats (CPU, memory)
docker stats eventchain-frontend eventchain-backend eventchain-mongodb
```

## 🧹 Cleanup

### Remove Containers (Keep Data)

```bash
docker-compose down
```

### Remove Everything (Including Data)

```bash
# ⚠️ WARNING: This deletes all data!
docker-compose down -v
```

### Remove Docker Images

```bash
# Remove project images
docker rmi eventchain-frontend eventchain-backend

# Remove all unused images
docker image prune -a
```

## 📚 Additional Resources

- **Full Documentation**: [README.md](./README.md)
- **Production Deployment**: See README "Production Deployment" section
- **API Documentation**: See README "API Documentation" section
- **Troubleshooting Guide**: [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)

## 💡 Tips

1. **First run takes longer**: Docker needs to download images (Node.js, MongoDB)
2. **Subsequent runs are fast**: Docker uses cached images
3. **Data persists**: MongoDB data survives container restarts
4. **Hot reload enabled**: Code changes reflect immediately
5. **Use Docker Desktop GUI**: Easy visual management of containers

## ❓ Need Help?

- 📧 Email: sezeryigit.tr@gmail.com
- 🐙 GitHub Issues: https://github.com/sezeryigitt/eventchain/issues
- 💼 LinkedIn: https://www.linkedin.com/in/sezer-yigit-/

---

**Made with ❤️ and 🐳 by Sezer YİĞİT**
