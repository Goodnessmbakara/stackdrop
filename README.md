# StackDrop 🚀

**Viral STX Airdrop Distribution Platform**  
*Built for the Stacks + WalletConnect Builder Challenge 2025*

[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/Goodnessmbakara/stackdrop)

StackDrop is an incentivized airdrop platform that enables creators to distribute STX rewards with built-in referral mechanics, maximizing onchain activity and user engagement.

## 🌟 Key Features

- **Viral Mechanics**: Built-in 0-20% referral bonuses to incentivize sharing.
- **Smart Contract Security**: Powered by Clarity (Bitcoin Layer 2).
- **Modern Web3 UX**: Seamless wallet connection using **Reown AppKit**.
- **Transparency**: All claims and referrals are verifiable onchain.

## 🛠️ Technology Stack

- **L2 Blockchain**: [Stacks](https://stacks.co) (Bitcoin Layer 2)
- **Smart Contracts**: [Clarity](https://clarity-lang.org)
- **Frontend**: [Next.js 15](https://nextjs.org), React 19, TypeScript
- **Wallet Connection**: [Reown AppKit](https://reown.com)
- **Styling**: Tailwind CSS, Framer Motion

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Clarinet](https://github.com/hirosystems/clarinet) (for contract development)
- A Stacks Wallet (e.g., [Hiro](https://wallet.hiro.so/) or [Xverse](https://www.xverse.app/))

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Goodnessmbakara/stackdrop.git
   cd stackdrop
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env.local` file:
   ```env
   NEXT_PUBLIC_REOWN_PROJECT_ID=your_project_id
   NEXT_PUBLIC_NETWORK=testnet
   NEXT_PUBLIC_CONTRACT_ADDRESS=ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM.stackdrop
   ```

4. **Run development server**:
   ```bash
   npm run dev
   ```

## 📜 Smart Contract

The core contract `stackdrop.clar` manages:
- `create-drop`: creators escrow STX and define rules.
- `claim-from-drop`: users claim rewards (with optional referral attribution).
- `refund-unclaimed`: creators retrieve funds after expiry.

## 📑 Challenge Compliance

This project utilizes the following required SDKs:
- `@reown/appkit`
- `@stacks/connect`
- `@stacks/transactions`
- `@stacks/network`

---

Built with ❤️ by [Goodness Mbakara](https://github.com/Goodnessmbakara)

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
