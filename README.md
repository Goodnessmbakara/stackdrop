# StackDrop 🪂

> **Share STX in seconds** - The easiest way to create and distribute STX airdrops

Built for **Stacks + WalletConnect Challenge #3**

## 🌟 What is StackDrop?

StackDrop is a decentralized social airdrop platform that enables creators, DAOs, and brands to distribute STX tokens via shareable links, QR codes, and social handles. Create a campaign in 60 seconds, share a link, and let recipients claim with one click.

## ✨ Features

- **🚀 One-Click Campaigns**: Create STX airdrop campaigns in under 60 seconds
- **🔗 Shareable Links**: Generate unique claim links for easy distribution
- **⚡ Instant Claims**: Recipients claim STX in one transaction via WalletConnect
- **📊 Dashboard**: Track all your campaigns and claims in real-time
- **💎 Premium UI**: Beautiful, modern interface with glassmorphism and smooth animations
- **🔐 Secure**: Non-custodial, trustless smart contract on Stacks blockchain
- **💰 Low Fees**: Only 1% platform fee

## 🛠️ Tech Stack

- **Smart Contract**: Clarity (Stacks Blockchain)
- **Frontend**: SvelteKit + TypeScript
- **Styling**: Tailwind CSS
- **Wallet Integration**: Reown AppKit (WalletConnect)
- **Deployment**: Vercel

## 📦 Project Structure

```
stackdrop/
├── contracts/               # Clarity smart contracts
│   └── stackdrop-v1.clar
├── frontend/                # SvelteKit application
│   ├── src/
│   │   ├── lib/
│   │   │   └── wallet.ts   # Wallet & contract integration
│   │   ├── routes/
│   │   │   ├── +page.svelte           # Landing page
│   │   │   ├── create/+page.svelte    # Create campaign
│   │   │   ├── claim/[id]/+page.svelte # Claim page
│   │   │   └── dashboard/+page.svelte  # User dashboard
│   │   └── app.css
│   └── static/
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Stacks wallet (Leather, Xverse, etc.)

### Installation

1. Install frontend dependencies:
```bash
cd frontend
npm install
```

2. Run development server:
```bash
npm run dev
```

3. Open [http://localhost:5173](http://localhost:5173)

## 📝 Smart Contract

The StackDrop smart contract (`stackdrop-v1.clar`) provides:

- **`create-campaign`**: Create new airdrop campaign
- **`claim-drop`**: Claim STX from campaign  
- **`refund-unclaimed`**: Refund unclaimed STX
- **`get-campaign`**: Get campaign details
- **`get-campaign-stats`**: Get campaign statistics

## 🎯 Use Cases

- **Creators**: Reward fans and supporters
- **Events**: Distribute STX at conferences
- **DAOs**: Reward contributors
- **Marketing**: Run promotional campaigns

## 📊 Challenge Metrics

Built for **Stacks + WalletConnect Challenge #3**:

- ✅ WalletConnect integration via Reown AppKit
- ✅ Clarity 4 smart contract
- ✅ Production-ready application
- ✅ Premium UX/UI design

---

**Made with ❤️ for the Stacks ecosystem**

🪂 **StackDrop** - Share STX in Seconds
