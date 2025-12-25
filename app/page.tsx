import Link from "next/link";
import { ConnectButton } from "@/components/ConnectButton";

import { StatCounter } from "@/components/StatCounter";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1a2e] to-[#0a0a0f]">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass">
        <nav className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold gradient-text">StackDrop</div>
          <div className="flex items-center gap-6">
            <Link href="/explore" className="text-gray-400 hover:text-white transition-colors">Explore</Link>
            <Link href="/dashboard" className="text-gray-400 hover:text-white transition-colors">Dashboard</Link>
            <ConnectButton />
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-6xl text-center">
          <h1 className="text-6xl md:text-8xl font-bold mb-6">
            <span className="gradient-text">Viral</span> STX Airdrops
          </h1>
          <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-3xl mx-auto text-balance">
            Distribute STX rewards to your community with built-in referral incentives.
            Maximize reach, engagement, and transaction volume.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/create"
              className="px-8 py-4 bg-gradient-to-r from-primary to-accent rounded-xl font-semibold text-lg hover:glow transition-all"
            >
              Create Drop
            </Link>
            <Link
              href="/explore"
              className="px-8 py-4 glass rounded-xl font-semibold text-lg hover:border-primary transition-all"
            >
              Explore Drops
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-6">
        <div className="container mx-auto max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-white">
            <StatCounter title="Total Distributed" label="Total Distributed" value={0} suffix=" STX" />
            <StatCounter title="Active Drops" label="Active Drops" value={0} />
            <StatCounter title="Total Claims" label="Total Claims" value={0} />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl font-bold text-center mb-16">
            How It <span className="gradient-text">Works</span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              number="1"
              title="Create Drop"
              description="Set amount, recipients, and referral rewards. Lock your STX in the smart contract."
            />
            <FeatureCard
              number="2"
              title="Share Link"
              description="Recipients claim via your shareable link. Each claim generates onchain transactions."
            />
            <FeatureCard
              number="3"
              title="Earn Bonuses"
              description="Claimers get referral links. Earn extra STX for every friend who claims."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto max-w-4xl">
          <div className="glass rounded-2xl p-12 text-center glow">
            <h2 className="text-4xl font-bold mb-4">
              Ready to <span className="gradient-text">Drop</span>?
            </h2>
            <p className="text-xl text-gray-400 mb-8">
              Launch your first viral STX airdrop in under 2 minutes
            </p>
            <Link
              href="/create"
              className="inline-block px-10 py-5 bg-gradient-to-r from-primary to-accent rounded-xl font-semibold text-lg hover:scale-105 transition-transform"
            >
              Get Started →
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-white/10">
        <div className="container mx-auto text-center text-gray-500">
          <p>Built for Stacks Builder Challenge 2025 • Powered by Reown AppKit</p>
        </div>
      </footer>
    </main>
  );
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="glass rounded-xl p-8 text-center">
      <div className="text-4xl font-bold gradient-text mb-2">{value}</div>
      <div className="text-gray-400">{title}</div>
    </div>
  );
}

function FeatureCard({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="glass rounded-xl p-8">
      <div className="text-5xl font-bold gradient-text mb-4">{number}</div>
      <h3 className="text-2xl font-bold mb-3">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}
