# StackDrop

## 🚀 Viral STX Airdrop Distribution Platform

StackDrop enables creators to distribute STX rewards to their community with built-in viral referral mechanics. Built for the **Stacks Builder Challenge 2025**.

### Features

- **Easy Drop Creation**: Lock STX and configure distribution in under 2 minutes
- **Referral Rewards**: Built-in bonus system drives viral growth
- **Secure Smart Contracts**: Written in Clarity for Bitcoin-level security
- **Seamless Wallet Connection**: Powered by Reown AppKit
- **Beautiful UI**: Premium glassmorphism design with smooth animations

### Tech Stack

- **Smart Contracts**: Clarity
- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: TailwindCSS, Framer Motion
- **Wallet Integration**: Reown AppKit, @stacks/connect
- **Blockchain**: Stacks (Bitcoin Layer 2)

### Getting Started

#### Prerequisites
- Node.js 18+
- Clarinet CLI
- Stacks wallet (Hiro or Xverse)

#### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Test smart contracts
npm run contract-test
```

#### Environment Variables

Create `.env.local`:
```env
NEXT_PUBLIC_REOWN_PROJECT_ID=your_reown_project_id
NEXT_PUBLIC_NETWORK=testnet
```

Get your Reown Project ID at [cloud.reown.com](https://cloud.reown.com)

### Smart Contract

The `stackdrop.clar` contract provides:
- `create-drop`: Lock STX and configure distribution
- `claim-from-drop`: Claim allocation (with optional referrer)
- `refund-unclaimed`: Retrieve unclaimed tokens after expiry
- `cancel-drop`: Emergency cancellation (only if no claims)

### Project Structure

```
stackdrop/
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout with AppKit provider
│   ├── page.tsx           # Landing page
│   ├── create/            # Drop creation page
│   ├── explore/           # Browse drops
│   └── drop/[id]/         # Drop detail & claim
├── components/            # React components
├── contracts/             # Clarity smart contracts
├── lib/                   # Utilities & helpers
└── tests/                 # Contract tests
```

### Contributing to Stacks Builder Challenge

This project is built for the Stacks + WalletConnect Builder Challenge (Dec 22-30, 2025).

**Required SDKs Used**:
- ✅ @reown/appkit
- ✅ @stacks/connect
- ✅ @stacks/transactions
- ✅ @stacks/network

**Activity Tracking**:
- GitHub repository with required SDKs
- Onchain activity via deployed contracts
- Unique users and transaction volume

### License

MIT

### Built With ❤️ 

For the Stacks community and the future of Bitcoin DeFi.
