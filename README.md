<div align="center">

# 🎫 EventChain

### Decentralized Event Ticket Platform on Ethereum


[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue)](https://www.docker.com/)
[![Ethereum](https://img.shields.io/badge/Ethereum-Sepolia-purple)](https://sepolia.etherscan.io/)
[![Test Coverage](https://img.shields.io/badge/coverage-coming_soon-lightgrey)](https://github.com/sezeryigitt/eventchain)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**[Report Bug](https://github.com/sezeryigitt/eventchain/issues) • [Request Feature](https://github.com/sezeryigitt/eventchain/issues)**

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Screenshots](#-screenshots)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
- [Production Deployment](#-production-deployment)
- [Usage Guide](#-usage-guide)
- [API Documentation](#-api-documentation)
- [Blockchain Integration](#-blockchain-integration)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [License](#-license)
- [Contact](#-contact)

---

## 🌟 Overview

**EventChain** is a production-ready decentralized application (dApp) for buying, selling, and managing event tickets on the Ethereum blockchain. Built with modern web technologies and Web3 integration, it solves real-world problems like ticket fraud, scalping, and secure peer-to-peer transfers.

### 🎯 Problem Statement

Traditional ticket platforms suffer from:
- ❌ Counterfeit tickets and fraud
- ❌ Price manipulation by scalpers
- ❌ Lack of transparent transaction history
- ❌ Complex refund and transfer processes

### ✅ Our Solution

EventChain provides:
- ✅ **Blockchain-verified tickets** - Every purchase is recorded on Ethereum
- ✅ **Transparent pricing** - All transactions visible on-chain
- ✅ **Secure transfers** - Wallet-to-wallet ticket transfers with QR codes
- ✅ **Anti-scalping measures** - 5 tickets per wallet limit
- ✅ **Instant payments** - Direct ETH transfers via MetaMask

---

## ✨ Key Features

### 🎟️ For Users

- **🔍 Event Discovery**
  - Browse 190+ events across multiple US states
  - Interactive map view with clustering
  - Advanced filtering (city, category, date, price)
  - Calendar view with event timeline

- **💳 Secure Payments**
  - MetaMask wallet integration
  - Direct ETH transfers on Sepolia testnet
  - Real-time transaction confirmation
  - Etherscan transaction tracking

- **🎫 Ticket Management**
  - Digital ticket storage in user dashboard
  - QR code generation for event entry
  - Purchase history and analytics
  - Ticket gifting to other wallets

- **🔒 Security**
  - Blockchain transaction verification
  - Purchase limits (5 tickets per wallet per event)
  - Fraud prevention mechanisms
  - Secure wallet authentication

### 🛠️ For Developers

- **📦 Dockerized Setup**
  - One-command deployment (`npm run up`)
  - Automatic database seeding
  - Hot-reload development environment

- **🏗️ Scalable Architecture**
  - RESTful API with 20+ endpoints
  - Feature-based folder structure
  - Microservices-ready design

- **📊 Data Management**
  - MongoDB with 787+ sample documents
  - Automated backup scripts
  - Persistent data volumes

---

## 🛠️ Tech Stack

### Frontend
![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.4.2-646CFF?logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4.10-38B2AC?logo=tailwind-css&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-6.26.2-CA4245?logo=react-router&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900?logo=leaflet&logoColor=white)

- **React 18** with hooks and context API
- **Vite** for blazing-fast development
- **TailwindCSS** for modern, responsive UI
- **React Router v6** for client-side routing
- **Leaflet** for interactive maps
- **Ethers.js v6** for Web3 integration
- **React Hot Toast** for notifications

### Backend
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.19.2-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8.0-47A248?logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-8.0-880000?logo=mongoose&logoColor=white)

- **Node.js v20+** runtime
- **Express.js** RESTful API framework
- **MongoDB** NoSQL database
- **Mongoose** ODM with schema validation
- **Ethers.js** for blockchain interaction
- **QRCode** for ticket generation
- **Express Rate Limit** for API protection

### Blockchain
![Ethereum](https://img.shields.io/badge/Ethereum-Sepolia-3C3C3D?logo=ethereum&logoColor=white)
![Ethers.js](https://img.shields.io/badge/Ethers.js-v6-2535A0?logo=ethereum&logoColor=white)
![MetaMask](https://img.shields.io/badge/MetaMask-Integrated-F6851B?logo=metamask&logoColor=white)

- **Sepolia Testnet** - Ethereum's official testing network for dApp development
- **Ethers.js v6** - Web3 library for blockchain interaction
- **MetaMask** - Browser wallet for user authentication
- **Direct ETH transfers** - Peer-to-peer payments without smart contracts
- **Sepolia Etherscan** - Transaction explorer and verification

### DevOps
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Git](https://img.shields.io/badge/Git-Version_Control-F05032?logo=git&logoColor=white)

- **Docker & Docker Compose** for containerization
- **Multi-stage builds** for optimization
- **MongoDB persistent volumes**
- **Hot-reload development** with nodemon & Vite
- **Automated setup scripts**

---

## 📸 Screenshots

### 🏠 Homepage - Event Discovery
![Homepage](./docs/screenshots/homepage.jpeg)
*Browse events with advanced filtering and search*

### 🗺️ Interactive Map View
![Map View](./docs/screenshots/map-view.jpeg)
*Explore events geographically with marker clustering*

### 🎟️ Event Details & Purchase
![Event Detail](./docs/screenshots/event-detail.jpeg)
*View event information and purchase tickets securely*

### 🎉 Purchase Success
![Success Modal](./docs/screenshots/success-modal.png)
*Celebration screen with transaction confirmation*

### 📱 My Tickets Dashboard
![My Tickets](./docs/screenshots/my-tickets.jpeg)
*Manage all purchased tickets with QR codes*

### 📅 Calendar View
![Calendar](./docs/screenshots/calendar.jpeg)
*Timeline view of your upcoming events*

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   FRONTEND (React + Vite)                 │
│  ┌──────────────┐  ┌──────────────┐  ┌─────────────────┐ │
│  │ Event Pages  │  │ Wallet Auth  │  │ Ticket Manager  │ │
│  └──────────────┘  └──────────────┘  └─────────────────┘ │
│         │                   │                   │           │
└─────────┴───────────────────┴───────────────────┴───────────┘
          │                   │                   │
          │                   │                   │
          │        REST API    │                   │
          ▼   (Express+Node)  ▼      [MetaMask]     ▼
    ┌──────────┐              │       Wallet    ┌──────────────┐
    │ MongoDB  │              │                  │   Ethereum   │
    │ Database │              └──────────────────►   (Sepolia)  │
    │          │                 ETH Transfers   │   Testnet    │
    └──────────┘                                 └──────────────┘
         │                                              │
         ▼                                              ▼
   [Docker Volume]                              [Sepolia Etherscan]
  (Persistent Data)                            (Transaction Explorer)
```

### Data Flow

1. **User connects MetaMask wallet** → Frontend authenticates
2. **User selects tickets** → Frontend validates availability
3. **User confirms purchase** → MetaMask prompts for payment
4. **ETH transferred to platform** → Blockchain confirms transaction
5. **Backend records purchase** → MongoDB stores ticket data
6. **QR code generated** → User receives digital ticket
7. **Event organizer scans QR** → Validates ticket ownership

---

## 🚀 Getting Started

### Prerequisites

- **Docker Desktop** (required for containerized setup)
- **Node.js v20+** (for local development)
- **MetaMask** browser extension
- **Git** for version control

### Option 1: Quick Start (Recommended)

**One command to rule them all!**

```bash
# Clone the repository
git clone https://github.com/sezeryigitt/eventchain.git
cd eventchain

# Magic command - Sets up everything!
npm run up
```

**What happens behind the scenes:**

1. **Setup Script (`setup.js`)** automatically runs:
   - Creates `.env` files from `.env.example` templates (root, backend, frontend)
   - Validates all configuration files exist
   - Displays setup summary

2. **Docker Compose** builds and starts 3 services:
   - Frontend (React + Vite) → Port 3000
   - Backend (Node.js + Express) → Port 4001
   - MongoDB (Database) → Port 27018

3. **Database Seeding** happens automatically:
   - 190 events across multiple US cities
   - 570 ticket types with varying prices
   - 24 sample purchases for demo
   - 3 test users with wallet addresses

⏱️ **First run:** 5-10 minutes (building images)  
⏱️ **Subsequent runs:** 30-60 seconds (using cache)

**That's it!** Your app is ready at:
- 🌐 Frontend: http://localhost:3000
- 🔌 Backend API: http://localhost:4001
- 🗄️ MongoDB: mongodb://localhost:27018 (for MongoDB Compass or other GUI tools)

> **Note:** The backend service connects to MongoDB using `mongodb://mongodb:27017` (internal Docker network), while you connect from your host machine using `localhost:27018`.

### Option 2: Manual Setup

<details>
<summary>Click to expand manual installation steps</summary>

#### 1. Clone and Install

```bash
git clone https://github.com/sezeryigitt/eventchain.git
cd eventchain
npm install
```

#### 2. Environment Setup

Copy `.env.example` files to `.env` in root, backend, and frontend directories:

```bash
# Root
cp .env.example .env

# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

#### 3. Configure Environment Variables

**Backend (.env)**
```env
PORT=4001
MONGODB_URI=mongodb://mongodb:27017/eventchain  # Internal Docker network
BLOCKCHAIN_RPC_URL=https://rpc.sepolia.org
PLATFORM_WALLET_ADDRESS=<your_platform_wallet_address>
```

**Frontend (.env)**
```env
VITE_API_BASE_URL=http://localhost:4001
VITE_PLATFORM_WALLET=<your_platform_wallet_address>
```

> **Important:** Replace `<your_platform_wallet_address>` with your actual Ethereum wallet address. This is where ticket payments will be sent.

#### 4. Start Services

```bash
# Build and start all containers
docker-compose up --build -d

# View logs
docker-compose logs -f
```

</details>

---

## 🚀 Production Deployment

Deploy EventChain to production using **Vercel** (frontend), **Render** (backend), and **MongoDB Atlas** (database).

### Prerequisites

1. **GitHub Account** - Code repository
2. **Vercel Account** - [vercel.com](https://vercel.com) (free tier)
3. **Render Account** - [render.com](https://render.com) (free tier)
4. **MongoDB Atlas Account** - [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) (free tier)
5. **MetaMask Wallet** - For platform wallet address

---

### Step 1: Setup MongoDB Atlas

#### 1.1 Create Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a **Free M0 Cluster**
   - Provider: AWS, Azure, or Google Cloud
   - Region: Choose closest to your users
   - Cluster Name: `eventchain-cluster`

#### 1.2 Create Database User

1. Database Access → Add New Database User
2. Authentication Method: **Password**
3. Username: `eventchain-admin`
4. Password: Generate secure password (save it!)
5. Database User Privileges: **Read and write to any database**

#### 1.3 Whitelist IP Address

1. Network Access → Add IP Address
2. **Allow Access from Anywhere**: `0.0.0.0/0` (for Render/Vercel access)
3. Or add specific IPs for better security

#### 1.4 Get Connection String

1. Database → Connect → Connect your application
2. Driver: **Node.js**
3. Copy connection string:
   ```
   mongodb+srv://eventchain-admin:<password>@eventchain-cluster.xxxxx.mongodb.net/eventchain?retryWrites=true&w=majority
   ```
4. Replace `<password>` with your actual password

#### 1.5 Seed Database

```bash
# Set your Atlas connection string
export MONGODB_URI="mongodb+srv://eventchain-admin:YOUR_PASSWORD@cluster.mongodb.net/eventchain"

# Upload seed data
npm run seed:atlas
```

**Expected output:**
```
🌱 Starting MongoDB Atlas seeding...
⏳ Uploading data to MongoDB Atlas...
✅ Database seeding completed successfully!

📊 Imported data:
   - Events: 190
   - Tickets: 570
   - Users: 2
   - Purchases: 0 (clean start)
```

---

### Step 2: Deploy Backend to Render

#### 2.1 Connect Repository

1. Go to [Render Dashboard](https://dashboard.render.com)
2. New → **Web Service**
3. Connect your GitHub repository: `sezeryigitt/eventchain`
4. Name: `eventchain-backend`
5. Root Directory: `backend`
6. Environment: **Node**
7. Build Command: `npm install`
8. Start Command: `npm start`
9. Plan: **Free**

#### 2.2 Environment Variables

Add these in Render dashboard Environment tab:

| Key | Value | Example |
|-----|-------|----------|
| `NODE_ENV` | `production` | production |
| `PORT` | `4001` | 4001 |
| `MONGODB_URI` | Your Atlas connection string | mongodb+srv://... |
| `BLOCKCHAIN_RPC_URL` | `https://rpc.sepolia.org` | https://rpc.sepolia.org |
| `PLATFORM_WALLET_ADDRESS` | Your Ethereum wallet | 0x6a512989fDb... |
| `ALLOWED_ORIGINS` | Your Vercel frontend URL | https://eventchain.vercel.app |

> 📝 **Tip:** Use `.env.production.example` file in `backend/` folder as reference

#### 2.3 Deploy

1. Click **Create Web Service**
2. Wait 5-10 minutes for build & deployment
3. Your backend URL: `https://eventchain-backend.onrender.com`
4. Test health endpoint: `https://eventchain-backend.onrender.com/api/health`

**Expected response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-01-16T10:00:00.000Z",
  "database": "connected",
  "uptime": 123
}
```

---

### Step 3: Deploy Frontend to Vercel

#### 3.1 Import Project

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Add New... → **Project**
3. Import Git Repository: `sezeryigitt/eventchain`
4. Framework Preset: **Vite**
5. **Root Directory**: `./` (Leave blank or use root - monorepo config is in root `vercel.json`)
6. Build Command: `cd frontend && npm install && npm run build` (auto-detected from `vercel.json`)
7. Output Directory: `frontend/dist` (auto-detected)

> ⚠️ **Important**: Root dizinde `vercel.json` dosyası mevcut, Vercel otomatik olarak monorepo yapılandırmasını algılayacaktır.

#### 3.2 Environment Variables

Add these in Vercel project settings **(Production, Preview, Development için hepsini seçin)**:

| Key | Value | Example |
|-----|-------|----------|
| `VITE_API_BASE_URL` | Your Render backend URL (NO trailing slash) | https://eventchain-backend.onrender.com |
| `VITE_CONTRACT_ADDRESS` | Smart contract address (if any) | 0x5FbDB2315678... |
| `VITE_PLATFORM_WALLET` | Your Ethereum wallet | 0x6a512989fDb... |

> 📝 **Tip:** Use `.env.production.example` file in `frontend/` folder as reference

#### 3.3 Deploy

1. Click **Deploy**
2. Wait 2-3 minutes for build
3. Your live URL: `https://eventchain.vercel.app`
4. **Important:** Copy this URL for backend CORS configuration

#### 3.3.1 Troubleshooting Common Issues

**❌ Problem: 404 on page refresh**
- **Cause**: SPA routing not configured
- **Solution**: Root `vercel.json` has correct `routes` configuration (already fixed)

**❌ Problem: Data not loading / API calls fail**
- **Cause**: Environment variables not set correctly
- **Solution**: 
  1. Check Vercel Dashboard > Settings > Environment Variables
  2. Ensure `VITE_API_BASE_URL` is set for all environments
  3. **Redeploy** with cache disabled: Deployments > ... > Redeploy (uncheck "Use existing Build Cache")
  4. Open browser console (F12) and check: `console.log(import.meta.env.VITE_API_BASE_URL)`

**📚 Full Troubleshooting Guide**: See [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)

#### 3.4 Update Backend CORS

1. Go back to **Render dashboard** → eventchain-backend
2. Environment → Edit `ALLOWED_ORIGINS`
3. Add your Vercel URL: `https://eventchain.vercel.app`
4. Save changes (triggers automatic redeploy)

---

### Step 4: Final Configuration

#### 4.1 Update Platform Wallet

Make sure both frontend and backend use the **same wallet address**:

- Render `PLATFORM_WALLET_ADDRESS` = Vercel `VITE_PLATFORM_WALLET`
- This is where ticket payments will be sent

#### 4.2 Test MetaMask Connection

1. Open your Vercel URL
2. Click "Connect Wallet"
3. Approve MetaMask connection
4. Switch to Sepolia Testnet
5. Get test ETH from [Google Cloud Faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia)

#### 4.3 Test Full Purchase Flow

1. Browse events on your live site
2. Select a ticket
3. Click "Buy Now"
4. Approve MetaMask transaction
5. Check "My Tickets" for purchased ticket
6. Verify transaction on [Sepolia Etherscan](https://sepolia.etherscan.io)

---

### ✅ Production Checklist

- [ ] MongoDB Atlas cluster created and seeded
- [ ] Backend deployed on Render with all env vars
- [ ] Frontend deployed on Vercel with all env vars
- [ ] CORS configured with Vercel URL
- [ ] Platform wallet address matches in both services
- [ ] Health endpoint returns 200 OK
- [ ] MetaMask connects successfully
- [ ] Test purchase completes successfully
- [ ] Transactions visible on Sepolia Etherscan
- [ ] Custom domain configured (optional)

---

### 🔧 Troubleshooting

<details>
<summary>Backend health check fails</summary>

- Check Render logs for errors
- Verify MongoDB Atlas IP whitelist includes `0.0.0.0/0`
- Test connection string with `mongosh`
- Ensure database user has correct permissions
</details>

<details>
<summary>CORS errors on frontend</summary>

- Verify `ALLOWED_ORIGINS` in Render includes exact Vercel URL
- Check no trailing slash in URLs
- Redeploy backend after changing env vars
- Check browser console for exact origin mismatch
</details>

<details>
<summary>MetaMask transaction fails</summary>

- Ensure Sepolia testnet is selected
- Check wallet has sufficient test ETH
- Verify platform wallet address is correct
- Check backend API is reachable from frontend
</details>

<details>
<summary>Render free tier sleeps after inactivity</summary>

- Free tier services sleep after 15 minutes of inactivity
- First request after sleep takes 30-60 seconds
- Upgrade to paid tier ($7/month) for always-on
- Or use UptimeRobot to ping every 14 minutes
</details>

---

### 💰 Cost Breakdown

| Service | Plan | Cost | Limits |
|---------|------|------|--------|
| **Vercel** | Hobby | Free | 100 GB bandwidth/month |
| **Render** | Free | Free | 750 hours/month, sleeps after 15min idle |
| **MongoDB Atlas** | M0 | Free | 512 MB storage, shared CPU |
| **Total** | - | **$0/month** | Perfect for portfolio/demo |

**Upgrade Path:**
- Render Standard: $7/month (always-on, more resources)
- Vercel Pro: $20/month (unlimited bandwidth)
- MongoDB M10: $0.08/hour (~$57/month, dedicated cluster)

---

## 📱 Usage Guide

### 1. Setup MetaMask

1. **Install MetaMask**
   - Download from [metamask.io](https://metamask.io/)
   - Available for Chrome, Firefox, Brave, Edge

2. **Create a Wallet**
   - Click "Create a Wallet"
   - Set a strong password
   - **IMPORTANT**: Save your Secret Recovery Phrase securely!

3. **Add Sepolia Testnet**
   
   MetaMask → Settings → Networks → Add Network
   
   | Field | Value |
   |-------|-------|
   | Network Name | `Sepolia Testnet` |
   | RPC URL | `https://rpc.sepolia.org` |
   | Chain ID | `11155111` |
   | Currency Symbol | `ETH` |
   | Block Explorer | `https://sepolia.etherscan.io` |

4. **Get Free Test ETH**
   
   **Recommended:** Google Cloud Sepolia Faucet (Best Option)
   
   Visit: https://cloud.google.com/application/web3/faucet/ethereum/sepolia
   
   - ✅ **No account required** - Just connect your wallet
   - ✅ **Instant delivery** - Receive 0.05 ETH immediately
   - ✅ **Google-powered** - Reliable and fast
   - ✅ **No social media verification** needed
   
   **Alternative Faucets:**
   - https://sepoliafaucet.com (requires Alchemy account)
   - https://www.infura.io/faucet/sepolia (requires Infura account)
   - https://faucet.quicknode.com/ethereum/sepolia (limited amount)
   
   You'll receive **0.05-0.5 test ETH** (enough for ~50-100 ticket purchases)

5. **Verify Your Balance**
   - Switch to Sepolia network in MetaMask
   - Check your ETH balance appears
   - You're ready to buy tickets! 🎉

### 2. Connect Wallet

1. Navigate to http://localhost:3000
2. Click "Connect Wallet" in top navigation
3. Approve MetaMask connection
4. Your address appears in navbar

### 3. Browse Events

- Use **search bar** to find events by name/venue
- Filter by **city, category, date range, price**
- Toggle between **List/Map/Calendar** views
- Click event card for details

### 4. Purchase Tickets

1. Select event and choose ticket type
2. Adjust quantity (max 5 per wallet)
3. Click "Complete Purchase"
4. Review order in confirmation modal
5. Approve MetaMask transaction
6. Wait for blockchain confirmation
7. 🎉 Success screen with transaction hash!

### 5. View Your Tickets

1. Go to "My Tickets" from navigation
2. View all purchased tickets organized by status
3. Click ticket to see QR code
4. Gift tickets to other wallets
5. Track transaction history on Etherscan

---

## 📚 API Documentation

### Base URL
```
http://localhost:4001/api
```

### Endpoints

#### Events

```http
GET    /events                    # List all events (with filters)
GET    /events/:id                # Get event details
GET    /events/:id/tickets        # Get tickets for event
GET    /cities                    # Get all cities
GET    /categories                # Get all categories
```

**Query Parameters (GET /events)**
- `city` - Filter by city name
- `category` - Filter by category
- `dateRange` - Filter by time period (this-weekend, this-month)
- `minPrice` / `maxPrice` - Price range in ETH
- `featured` - Show only featured events

#### Tickets

```http
GET    /tickets                   # List all ticket types
GET    /tickets/event/:id         # Get tickets for specific event
```

#### Purchases

```http
POST   /purchases                 # Create new purchase
GET    /purchases                 # List purchases (filter by buyer)
GET    /purchases/:id/qr          # Get QR code for purchase
```

**POST /purchases Body**
```json
{
  "ticket_id": "68f66869fffc09ec4bbb945b",
  "buyer_address": "0x6a512989fDb8B27bE065313F42e4C0e20f6219a3",
  "transaction_hash": "0xabc123...",
  "quantity": 2
}
```

#### Users

```http
POST   /users/connect             # Register wallet connection
POST   /transfer                  # Transfer ticket to another wallet
```

<details>
<summary>View detailed API examples</summary>

### Example: Filter Events

```bash
curl -X GET "http://localhost:4001/api/events?city=New%20York&category=Music&minPrice=0.001&maxPrice=0.01"
```

### Example: Purchase Ticket

```bash
curl -X POST http://localhost:4001/api/purchases \
  -H "Content-Type: application/json" \
  -d '{
    "ticket_id": "68f66869fffc09ec4bbb945b",
    "buyer_address": "0x6a512989fDb8B27bE065313F42e4C0e20f6219a3",
    "transaction_hash": "0x6cdb2657ee80aba9489776d5bf07a0fe4c4c77554092f9b4bc5b900128c0e7c3",
    "quantity": 1
  }'
```

</details>

---

## ⛓️ Blockchain Integration

### Why Sepolia Testnet?

This project uses **Sepolia Testnet** instead of Ethereum mainnet or local blockchain (like Hardhat Network) for several reasons:

- ✅ **Official Ethereum Test Network** - Maintained by Ethereum Foundation
- ✅ **Real Blockchain Environment** - Same consensus mechanism as mainnet
- ✅ **Free Test ETH** - No real money needed, get ETH from faucets
- ✅ **Public Transaction History** - All transactions visible on [Sepolia Etherscan](https://sepolia.etherscan.io)
- ✅ **Production-Ready Testing** - Perfect for portfolio and demo projects
- ✅ **No Local Setup Required** - Works immediately with MetaMask

### Network Details

- **Network Name**: Sepolia Testnet
- **Chain ID**: 11155111
- **RPC URL**: https://rpc.sepolia.org
- **Block Explorer**: https://sepolia.etherscan.io
- **Currency Symbol**: ETH (test)
- **Faucet**: https://sepoliafaucet.com

### Transaction Flow

- **Payment Method**: Direct ETH transfers via MetaMask (no smart contracts)
- **Platform Wallet**: Configurable in `.env` files (specify your own wallet address)
- **Transaction Verification**: Ethers.js validates confirmations on Sepolia
- **Gas Fees**: Paid by user (typically 0.0001-0.001 test ETH)

### Payment Process

1. **User selects tickets** and quantity (max 5 per wallet)
2. **Frontend calculates** total price in ETH
3. **MetaMask popup** requests payment approval
4. **User confirms** transaction with gas fee
5. **Ethers.js monitors** transaction on Sepolia blockchain
6. **Backend validates** transaction hash via Sepolia RPC
7. **Ticket ownership** recorded in MongoDB database
8. **QR code generated** for event entry verification
9. **Transaction visible** on [Sepolia Etherscan](https://sepolia.etherscan.io) forever

### Why Not Smart Contracts?

This MVP uses **direct wallet transfers** instead of deploying smart contracts:
- ⚡ **Faster development** - No Solidity coding needed
- 💰 **Lower gas fees** - Simple transfers cost less than contract interactions
- 🔄 **Easier iteration** - Backend logic can be updated without redeployment
- 📊 **MongoDB flexibility** - Complex ticket logic handled in database

Future versions may include NFT-based tickets (ERC-721) for advanced features like royalties and on-chain verification.

---

## 🗂️ Project Structure

```
eventchain/
├── backend/                 # Node.js API server
│   ├── src/
│   │   ├── config/         # Database, CORS, environment
│   │   ├── features/       # Feature-based modules
│   │   │   ├── events/     # Event management
│   │   │   ├── tickets/    # Ticket operations
│   │   │   ├── purchases/  # Purchase flow & logs
│   │   │   ├── users/      # User/wallet management
│   │   │   └── qr/         # QR code generation
│   │   ├── middleware/     # Rate limiting, error handling
│   │   ├── routes/         # API route definitions
│   │   └── shared/         # Utilities, validators
│   ├── scripts/            # Seeding, migrations
│   └── server.js           # Entry point
│
├── frontend/                # React application
│   ├── public/             # Static assets
│   └── src/
│       ├── api/            # API client (Axios)
│       ├── features/       # Feature modules
│       │   ├── events/     # Event pages & components
│       │   ├── tickets/    # Ticket management
│       │   ├── wallet/     # MetaMask integration
│       │   ├── calendar/   # Calendar views
│       │   └── search/     # Search & filters
│       ├── shared/         # Shared components, utils
│       ├── styles/         # Global CSS, Tailwind
│       └── main.jsx        # Entry point
│
├── mongo-seed/             # Database seed data
│   ├── events.json         # 190 sample events
│   ├── tickets.json        # 570 ticket types
│   ├── purchases.json      # 24 sample purchases
│   └── users.json          # 3 test users
│
├── data/                   # Persistent volumes (gitignored)
│   └── mongodb/            # MongoDB data directory
│
├── docs/                   # Documentation
│   └── screenshots/        # UI screenshots
│
├── docker-compose.yml      # Multi-container setup
├── setup.js                # Automated setup script
└── README.md               # This file
```

---

## 🐳 Docker Services

The application runs as 3 containerized services:

| Service | Port | Purpose |
|---------|------|---------|
| **frontend** | 3000 | React app (Vite dev server) |
| **backend** | 4001 | Express API server |
| **mongodb** | 27018 | MongoDB database |

### Useful Commands

```bash
# Start all services
npm run up

# View logs
docker-compose logs -f [service_name]

# Stop all services
docker-compose down

# Rebuild specific service
docker-compose up --build -d [service_name]

# Access MongoDB shell
docker exec -it eventchain-mongodb mongosh eventchain

# Database backup
docker exec eventchain-mongodb mongodump --out=/dump

# Restart single service
docker-compose restart [service_name]
```

---

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test                    # Run all tests
npm run test:watch          # Watch mode
npm run test:coverage       # Coverage report
```

### Frontend Tests

```bash
cd frontend
npm test                    # Run Vitest
npm run test:ui             # Vitest UI
npm run test:coverage       # Coverage report
```

### Security Audit

```bash
# Check for vulnerabilities
npm audit

# Auto-fix vulnerabilities
npm audit fix
```

---

## 🗺️ Roadmap

### ✅ Phase 1: MVP (Completed)
- [x] Event browsing and search
- [x] MetaMask wallet integration
- [x] Ticket purchase flow
- [x] Payment with ETH on Sepolia
- [x] My Tickets dashboard
- [x] QR code generation
- [x] Purchase history
- [x] Docker containerization

### 🚧 Phase 2: Enhanced Features (In Progress)
- [ ] Email notifications
- [ ] Event organizer dashboard
- [ ] Ticket resale marketplace
- [ ] NFT-based tickets (ERC-721)
- [ ] Multi-language support
- [ ] Mobile app (React Native)

### 🔮 Phase 3: Advanced Features (Planned)
- [ ] Smart contract ticket validation
- [ ] DAO governance for platform fees
- [ ] IPFS for ticket metadata
- [ ] Layer 2 scaling (Polygon/Arbitrum)
- [ ] AI-powered event recommendations
- [ ] Social features (reviews, ratings)
- [ ] Mainnet deployment

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add some AmazingFeature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/AmazingFeature
   ```
5. **Open a Pull Request**

### Development Guidelines

- Follow existing code style and patterns
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed
- Ensure Docker builds successfully

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

---

## 🔒 Security

### Reporting Vulnerabilities

If you discover a security vulnerability, please email sezeryigit.tr@gmail.com instead of using the issue tracker.

### Security Measures

- ✅ Input validation on all API endpoints
- ✅ Rate limiting to prevent abuse
- ✅ MongoDB injection protection
- ✅ CORS configuration
- ✅ Environment variable management
- ✅ No private keys in codebase

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2025 Sezer YİĞİT

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

[Full MIT License text...]
```

---

## 🙏 Acknowledgments

- **Ethers.js** - Ethereum library for blockchain interaction
- **MetaMask** - Web3 wallet integration
- **Etherscan** - Blockchain explorer and API
- **Leaflet** - Interactive maps
- **TailwindCSS** - Modern UI framework
- **MongoDB** - Flexible NoSQL database
- **Docker** - Containerization platform
- **Vite** - Lightning-fast build tool

---

## 📞 Contact


- 📧 Email: sezeryigit.tr@gmail.com
- 🐙 GitHub: https://github.com/sezeryigitt
- 💼 LinkedIn: https://www.linkedin.com/in/sezer-yigit-/
- 🐦 Twitter: https://x.com/sezeryigit35

---

## ⭐ Show Your Support

If you found this project helpful, please give it a ⭐️!

[![GitHub stars](https://img.shields.io/github/stars/sezeryigitt/eventchain?style=social)](https://github.com/sezeryigitt/eventchain/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/sezeryigitt/eventchain?style=social)](https://github.com/sezeryigitt/eventchain/network/members)

---

<div align="center">

**Made with ❤️ and ⚡ by Sezer YİĞİT**

[⬆ Back to Top](#-eventchain)

</div>
