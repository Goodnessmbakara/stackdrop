'use client';

import { useState, useEffect } from 'react';
import { useAppKitAccount } from '@reown/appkit/react';
import { getDropNonce, getDrop, getClaimStatus, getReferralEarnings, Drop, ClaimStatus, ReferralStats, refundUnclaimed, cancelDrop } from '@/lib/contract';
import { microStxToStx, truncateAddress } from '@/lib/stacks';
import { DropCard } from '@/components/DropCard';
import { StatCounter } from '@/components/StatCounter';
import { ConnectButton } from '@/components/ConnectButton';
import Link from 'next/link';

export default function Dashboard() {
  const { address, isConnected } = useAppKitAccount();
  const [myDrops, setMyDrops] = useState<Drop[]>([]);
  const [myClaims, setMyClaims] = useState<{ drop: Drop; status: ClaimStatus }[]>([]);
  const [referralStats, setReferralStats] = useState<{ dropId: number; stats: ReferralStats }[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'drops' | 'claims'>('drops');

  useEffect(() => {
    if (!isConnected || !address) {
      setLoading(false);
      return;
    }

    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const nonce = await getDropNonce(address);
        const allDrops: Drop[] = [];
        const claims: { drop: Drop; status: ClaimStatus }[] = [];
        const refs: { dropId: number; stats: ReferralStats }[] = [];

        // Fetch all drops to filter
        const dropPromises = [];
        for (let i = 0; i < nonce; i++) {
          dropPromises.push(getDrop(i, address));
        }
        const dropsResult = await Promise.all(dropPromises);
        
        for (const drop of dropsResult) {
          if (!drop) continue;

          // If creator
          if (drop.creator === address) {
            allDrops.push(drop);
          }

          // Check if claimed
          const status = await getClaimStatus(drop.dropId, address);
          if (status && status.claimed) {
            claims.push({ drop, status });
          }

          // Check referrals
          const rStats = await getReferralEarnings(drop.dropId, address);
          if (rStats && rStats.totalReferrals > 0) {
            refs.push({ dropId: drop.dropId, stats: rStats });
          }
        }

        setMyDrops(allDrops);
        setMyClaims(claims);
        setReferralStats(refs);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [isConnected, address]);

  const STX_EARNED = myClaims.reduce((acc, curr) => acc + curr.status.amount, 0) + 
                    referralStats.reduce((acc, curr) => acc + curr.stats.totalEarned, 0);

  if (!isConnected) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1a2e] to-[#0a0a0f] pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold mb-8">User Dashboard</h1>
          <div className="glass rounded-2xl p-12 glow">
            <p className="text-xl text-gray-400 mb-8">Connect your wallet to view your drops and claims</p>
            <ConnectButton />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1a2e] to-[#0a0a0f] pt-32 pb-20 px-6">
      <div className="container mx-auto max-w-6xl">
        <h1 className="text-4xl font-bold mb-12">Dashboard</h1>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <StatCounter value={myDrops.length} label="Drops Created" />
          <StatCounter value={myClaims.length} label="Drops Claimed" />
          <StatCounter 
            value={parseFloat(microStxToStx(STX_EARNED).replace(/,/g, ''))} 
            label="Total STX Earned" 
            suffix=" STX"
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-white/10">
          <button
            onClick={() => setActiveTab('drops')}
            className={`pb-4 px-2 font-semibold transition-all ${
              activeTab === 'drops' 
                ? 'text-primary border-b-2 border-primary' 
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            My Drops
          </button>
          <button
            onClick={() => setActiveTab('claims')}
            className={`pb-4 px-2 font-semibold transition-all ${
              activeTab === 'claims' 
                ? 'text-primary border-b-2 border-primary' 
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            My Claims
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="glass rounded-2xl p-6 h-64 animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div>
            {activeTab === 'drops' ? (
              myDrops.length === 0 ? (
                <div className="text-center py-20 glass rounded-2xl">
                  <p className="text-gray-400 mb-6">You haven't created any drops yet</p>
                  <Link href="/create" className="px-6 py-3 bg-primary rounded-lg font-bold">Create Your First Drop</Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myDrops.map(drop => (
                    <div key={drop.dropId} className="relative">
                      <DropCard drop={drop} />
                      {!drop.active && drop.claimedCount < drop.maxClaims && (
                        <button 
                          onClick={() => refundUnclaimed(drop.dropId, () => window.location.reload(), () => {})}
                          className="mt-4 w-full py-2 bg-secondary/50 hover:bg-secondary rounded-lg text-sm font-bold transition-colors"
                        >
                          Refund Unclaimed STX
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )
            ) : (
              myClaims.length === 0 ? (
                <div className="text-center py-20 glass rounded-2xl">
                  <p className="text-gray-400">You haven't claimed any drops yet</p>
                  <Link href="/explore" className="text-primary hover:underline mt-4 block">Explore Active Drops</Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {myClaims.map(({ drop, status }) => (
                    <div key={drop.dropId} className="glass rounded-2xl p-6 flex items-center justify-between">
                      <div>
                        <div className="text-sm text-gray-400 mb-1">Drop #{drop.dropId}</div>
                        <div className="text-xl font-bold">{microStxToStx(status.amount)} STX</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-green-400 font-medium mb-1">Claimed Successfully</div>
                        <div className="text-xs text-gray-500">Block #{status.claimedAtBlock}</div>
                      </div>
                    </div>
                  ))}
                  
                  {referralStats.length > 0 && (
                    <div className="mt-12">
                      <h3 className="text-xl font-bold mb-6">Referral Rewards</h3>
                      <div className="space-y-4">
                        {referralStats.map(({ dropId, stats }) => (
                          <div key={dropId} className="glass rounded-2xl p-6 flex items-center justify-between border-l-4 border-green-500">
                            <div>
                              <div className="text-sm text-gray-400 mb-1">Drop #{dropId}</div>
                              <div className="text-lg font-bold">{stats.totalReferrals} Referrals</div>
                            </div>
                            <div className="text-right">
                              <div className="text-xl font-bold text-green-400">+{microStxToStx(stats.totalEarned)} STX</div>
                              <div className="text-xs text-gray-500">Total Earned</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        )}
      </div>
    </main>
  );
}
