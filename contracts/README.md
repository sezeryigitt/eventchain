# TicketDapp Smart Contracts

A decentralized application for managing and selling event tickets on the blockchain.

## Project Structure

```
contracts/
├── contracts/          # Solidity smart contracts
│   ├── Ticket.sol         # Simple ticket contract
│   └── TicketDapp.sol     # Main ticket management contract
├── scripts/            # Deployment and interaction scripts
│   ├── deploy.js          # Deployment script
│   └── setTicket.js       # Script to configure tickets
├── test/               # Test files
│   └── ticket.test.js     # Contract tests
├── .env                # Environment variables (not in git)
├── .gitignore          # Git ignore rules
├── .dockerignore       # Docker ignore rules
├── Dockerfile          # Docker configuration
├── hardhat.config.js   # Hardhat configuration
├── package.json        # Node.js dependencies
└── README.md           # This file

# Generated directories (gitignored):
├── artifacts/          # Compiled contract artifacts
├── cache/              # Hardhat cache
└── node_modules/       # Node.js dependencies
```

## Contracts

### TicketDapp.sol
Main contract for ticket management with the following features:
- Create and configure ticket types
- Purchase single or multiple tickets
- Owner-only administrative functions
- Event emission for purchases

### Ticket.sol
A minimal ticket contract implementation (likely for testing purposes).

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   - Copy `.env.example` to `.env` (if available)
   - Set required variables (e.g., `HARDHAT_URL`)

3. Compile contracts:
   ```bash
   npx hardhat compile
   ```

4. Run tests:
   ```bash
   npx hardhat test
   ```

5. Deploy contracts:
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   ```

## Development

- **Compile**: `npx hardhat compile`
- **Test**: `npx hardhat test`
- **Clean**: `npx hardhat clean`
- **Node**: `npx hardhat node`

## Network Configuration

The project is configured to work with:
- **localhost**: Local Hardhat node (default: http://127.0.0.1:8545)

Configure additional networks in `hardhat.config.js`.
