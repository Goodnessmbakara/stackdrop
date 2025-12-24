'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppKitAccount } from '@reown/appkit/react';
import { createDrop } from '@/lib/contract';
import { ConnectButton } from '@/components/ConnectButton';
import { microStxToStx } from '@/lib/stacks';

export default function CreateDrop() {
  const router = useRouter();
  const { isConnected, address } = useAppKitAccount();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    amountPerClaim: 1,
    maxClaims: 10,
    expiryDays: 7,
    referralBonus: 10,
  });

  const totalCost = formData.amountPerClaim * formData.maxClaims;
  const expiryBlocks = formData.expiryDays * 144; // ~144 blocks per day

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConnected || !address) {
      setError("Please connect your wallet first");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await createDrop(
        formData.amountPerClaim,
        formData.maxClaims,
        formData.referralBonus,
        expiryBlocks,
        (data) => {
          console.log("Transaction finished:", data);
          setLoading(false);
          // Redirect to a specific page or dashboard could happen here,
          // but usually we wait for tx confirmation. For MVP, we can show success
          // and ask user to wait. Or redirect to dashboard to see pending drops.
          router.push('/dashboard');
        },
        () => {
          setLoading(false);
          setError("Transaction was cancelled");
        }
      );
    } catch (err) {
      console.error(err);
      setError("Failed to create drop. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1a2e] to-[#0a0a0f] pt-32 pb-20 px-6">
      <div className="container mx-auto max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-bold mb-8 text-center text-white">
          Create <span className="gradient-text">Viral Drop</span>
        </h1>

        <div className="glass rounded-2xl p-8 md:p-12 glow">
          {!isConnected ? (
            <div className="text-center py-10">
              <p className="text-xl text-gray-400 mb-6">Connect your wallet to start creating drops</p>
              <ConnectButton />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-gray-400 mb-2 text-sm font-semibold">Amount per Claim (STX)</label>
                <input
                  type="number"
                  min="1"
                  step="0.1"
                  required
                  value={formData.amountPerClaim}
                  onChange={(e) => setFormData({ ...formData, amountPerClaim: parseFloat(e.target.value) })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-primary focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-2 text-sm font-semibold">Max Claims (Recipients)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.maxClaims}
                  onChange={(e) => setFormData({ ...formData, maxClaims: parseInt(e.target.value) })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-primary focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-2 text-sm font-semibold">Referral Bonus (%)</label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="20"
                    step="1"
                    value={formData.referralBonus}
                    onChange={(e) => setFormData({ ...formData, referralBonus: parseInt(e.target.value) })}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <span className="text-xl font-bold text-primary w-12 text-right">{formData.referralBonus}%</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Paid to users who refer others to your drop (max 20%)</p>
              </div>

              <div>
                <label className="block text-gray-400 mb-2 text-sm font-semibold">Expiry Duration (Days)</label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  required
                  value={formData.expiryDays}
                  onChange={(e) => setFormData({ ...formData, expiryDays: parseInt(e.target.value) })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-primary focus:outline-none transition-colors"
                />
              </div>

              {/* Cost Summary */}
              <div className="bg-white/5 rounded-xl p-6 mt-8 border border-white/10">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Total Distribution</span>
                  <span className="text-xl font-bold">{totalCost} STX</span>
                </div>
                <div className="flex justify-between items-center text-sm text-gray-500">
                  <span>Network Fee (est.)</span>
                  <span>~0.005 STX</span>
                </div>
                <div className="h-px bg-white/10 my-4"></div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-white">Total Cost</span>
                  <span className="text-2xl font-bold gradient-text">{totalCost} STX</span>
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-primary to-accent rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Confirming Transaction...' : 'Create & Lock STX'}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
