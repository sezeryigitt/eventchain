<div align="center">

# 🎫 EventChain

### Decentralized Event Ticket Platform on Ethereum

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue)](https://www.docker.com/)
[![Ethereum](https://img.shields.io/badge/Ethereum-Sepolia-purple)](https://sepolia.etherscan.io/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**[Live Demo](#) • [Video Walkthrough](#) • [Documentation](#) • [Report Bug](https://github.com/yourusername/ticketDapp/issues)**

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Screenshots](#-screenshots)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
- [Usage Guide](#-usage-guide)
- [API Documentation](#-api-documentation)
- [Smart Contracts](#-smart-contracts)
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
![Solidity](https://img.shields.io/badge/Solidity-0.8.x-363636?logo=solidity&logoColor=white)
![Hardhat](https://img.shields.io/badge/Hardhat-2.x-FFF100?logo=ethereum&logoColor=black)

- **Sepolia Testnet** for ETH transactions
- **Solidity** for smart contracts
- **Hardhat** for contract development
- **MetaMask** wallet integration
- **Etherscan API** for transaction verification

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
![Homepage](./docs/screenshots/homepage.png)
*Browse events with advanced filtering and search*

### 🗺️ Interactive Map View
![Map View](./docs/screenshots/map-view.png)
*Explore events geographically with marker clustering*

### 🎟️ Event Details & Purchase
![Event Detail](./docs/screenshots/event-detail.png)
*View event information and purchase tickets securely*

### 🎉 Purchase Success
![Success Modal](./docs/screenshots/success-modal.png)
*Celebration screen with transaction confirmation*

### 📱 My Tickets Dashboard
![My Tickets](./docs/screenshots/my-tickets.png)
*Manage all purchased tickets with QR codes*

### 📅 Calendar View
![Calendar](./docs/screenshots/calendar.png)
*Timeline view of your upcoming events*

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌─────────────────┐ │
│  │ Event Pages  │  │ Wallet Auth  │  │ Ticket Manager  │ │
│  └──────────────┘  └──────────────┘  └─────────────────┘ │
│         │                   │                   │           │
└─────────┼───────────────────┼───────────────────┼───────────┘
          │                   │                   │
          ▼                   ▼                   ▼
    ┌─────────────────────────────────────────────────┐
    │         REST API (Express + Node.js)            │
    │  ┌──────────┐  ┌──────────┐  ┌─────────────┐  │
    │  │ Events   │  │ Tickets  │  │  Purchases  │  │
    │  │ Service  │  │ Service  │  │   Service   │  │
    │  └──────────┘  └──────────┘  └─────────────┘  │
    └───────────────────┬────────────────────────────┘
                        │
          ┌─────────────┴─────────────┐
          │                           │
          ▼                           ▼
    ┌──────────┐              ┌──────────────┐
    │ MongoDB  │              │   Ethereum   │
    │          │              │   (Sepolia)  │
    │ Database │              │              │
    └──────────┘              └──────────────┘
         │                           │
         │                           │
         ▼                           ▼
    [Persistent               [MetaMask]
     Storage]                 [Etherscan]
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
git clone https://github.com/yourusername/ticketDapp.git
cd ticketDapp

# Magic command - Sets up everything!
npm run up
```

This command will:
✅ Create all `.env` files from templates  
✅ Build Docker images (5-10 mins first time)  
✅ Start all services in background  
✅ Seed database with 787 sample documents  

**That's it!** Your app is ready at:
- 🌐 Frontend: http://localhost:3000
- 🔌 Backend API: http://localhost:4001
- 🗄️ MongoDB: mongodb://localhost:27018
- ⛓️ Hardhat Network: http://localhost:8545

### Option 2: Manual Setup

<details>
<summary>Click to expand manual installation steps</summary>

#### 1. Clone and Install

```bash
git clone https://github.com/yourusername/ticketDapp.git
cd ticketDapp
npm install
```

#### 2. Environment Setup

Copy `.env.example` files to `.env` in root, backend, frontend, and contracts directories:

```bash
# Root
cp .env.example .env

# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env

# Contracts
cp contracts/.env.example contracts/.env
```

#### 3. Configure Environment Variables

**Backend (.env)**
```env
PORT=4001
MONGODB_URI=mongodb://mongodb:27017/ticketDapp
BLOCKCHAIN_RPC_URL=https://rpc.sepolia.org
PLATFORM_WALLET_ADDRESS=your_wallet_address
```

**Frontend (.env)**
```env
VITE_API_BASE_URL=http://localhost:4001
VITE_PLATFORM_WALLET=your_wallet_address
```

#### 4. Start Services

```bash
# Build and start all containers
docker-compose up --build -d

# View logs
docker-compose logs -f
```

</details>

---

## 📱 Usage Guide

### 1. Setup MetaMask

1. Install [MetaMask](https://metamask.io/) browser extension
2. Create/import a wallet
3. Add Sepolia Testnet:
   - Network Name: `Sepolia Testnet`
   - RPC URL: `https://rpc.sepolia.org`
   - Chain ID: `11155111`
   - Currency: `ETH`
   - Block Explorer: `https://sepolia.etherscan.io`
4. Get test ETH from [Sepolia Faucet](https://sepoliafaucet.com/)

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

## ⛓️ Smart Contracts

### Deployment Info

- **Network**: Sepolia Testnet (Chain ID: 11155111)
- **Contract Address**: TBD (will be deployed)
- **Purpose**: Direct ETH transfers to platform wallet

### Local Development

```bash
# Navigate to contracts directory
cd contracts

# Install dependencies
npm install

# Compile contracts
npx hardhat compile

# Run tests
npx hardhat test

# Deploy to Sepolia
npx hardhat run scripts/deploy.js --network sepolia

# Verify on Etherscan
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

---

## 🗂️ Project Structure

```
ticketDapp/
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
├── contracts/               # Smart contracts
│   ├── contracts/          # Solidity files
│   ├── scripts/            # Deploy scripts
│   ├── test/               # Contract tests
│   └── hardhat.config.js   # Hardhat configuration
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

The application runs as 4 containerized services:

| Service | Port | Purpose |
|---------|------|---------|
| **frontend** | 3000 | React app (Vite dev server) |
| **backend** | 4001 | Express API server |
| **mongodb** | 27018 | MongoDB database |
| **hardhat** | 8545 | Local Ethereum node |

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
docker exec -it ticketdapp-mongodb mongosh ticketDapp

# Database backup
docker exec ticketdapp-mongodb mongodump --out=/dump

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

If you discover a security vulnerability, please email security@example.com instead of using the issue tracker.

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

Copyright (c) 2025 [Your Name]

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

- **OpenZeppelin** - Secure smart contract libraries
- **Hardhat** - Ethereum development environment
- **MetaMask** - Web3 wallet integration
- **Etherscan** - Blockchain explorer
- **Leaflet** - Interactive maps
- **TailwindCSS** - UI framework
- **MongoDB** - Database solution

---

## 📞 Contact

**Your Name**

- 📧 Email: your.email@example.com
- 🐙 GitHub: [@yourusername](https://github.com/yourusername)
- 💼 LinkedIn: [your-profile](https://linkedin.com/in/yourprofile)
- 🌐 Portfolio: [yourwebsite.com](https://yourwebsite.com)
- 🐦 Twitter: [@yourhandle](https://twitter.com/yourhandle)

---

## ⭐ Show Your Support

If you found this project helpful, please give it a ⭐️!

[![GitHub stars](https://img.shields.io/github/stars/yourusername/ticketDapp?style=social)](https://github.com/yourusername/ticketDapp/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/yourusername/ticketDapp?style=social)](https://github.com/yourusername/ticketDapp/network/members)

---

<div align="center">

**Made with ❤️ and ⚡ by [Your Name]**

[⬆ Back to Top](#-eventchain)

</div>
