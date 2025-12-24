'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAppKitAccount } from '@reown/appkit/react';
import { getDropNonce, getDrop, Drop } from '@/lib/contract';
import { microStxToStx, truncateAddress } from '@/lib/stacks';

export default function ExploreDrops() {
  const { address } = useAppKitAccount();
  const [drops, setDrops] = useState<Drop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // For MVP, we'll fetch drops 0 to nonce-1
    // In production, an indexer API would be much better
    const fetchDrops = async () => {
        // Use a default address for read-only calls if wallet not connected
        // This allows browsing without connecting
        const queryAddress = address || 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM'; 
        
        try {
            const nonce = await getDropNonce(queryAddress);
            const dropPromises = [];
            
            // Fetch in reverse order to show newest first
            for (let i = nonce - 1; i >= 0; i--) {
                dropPromises.push(getDrop(i, queryAddress));
            }
            
            const results = await Promise.all(dropPromises);
            // Filter out nulls and inactive/expired if desired, but let's show all for now
            // Maybe filter out fully claimed or expired ones for the main view?
            // Let's show everything but active ones highlighted.
            const validDrops = results.filter((d): d is Drop => d !== null);
            setDrops(validDrops);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
    
    fetchDrops();
  }, [address]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1a2e] to-[#0a0a0f] pt-32 pb-20 px-6">
      <div className="container mx-auto max-w-6xl">
        <div className="flex justify-between items-end mb-12">
            <div>
                <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Explore <span className="gradient-text">Drops</span>
                </h1>
                <p className="text-gray-400">Discover and claim active STX airdrops</p>
            </div>
            <Link 
                href="/create"
                className="hidden md:block px-6 py-3 border border-primary/50 text-primary rounded-lg hover:bg-primary/10 transition-colors"
            >
                Create New Drop
            </Link>
        </div>

        {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="glass rounded-2xl p-6 h-64 animate-pulse">
                        <div className="h-4 bg-white/10 rounded w-1/3 mb-4"></div>
                        <div className="h-8 bg-white/10 rounded w-1/2 mb-8"></div>
                        <div className="h-4 bg-white/10 rounded w-full mb-2"></div>
                        <div className="h-4 bg-white/10 rounded w-2/3"></div>
                    </div>
                ))}
            </div>
        ) : drops.length === 0 ? (
            <div className="text-center py-20 glass rounded-2xl">
                <p className="text-2xl text-gray-400 mb-6">No drops found yet 😢</p>
                <p className="text-gray-500 mb-8">Be the first to create one!</p>
                <Link
                    href="/create"
                    className="px-8 py-4 bg-gradient-to-r from-primary to-accent rounded-xl font-bold text-lg hover:glow transition-all"
                >
                    Create Drop
                </Link>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {drops.map((drop) => {
                    const isExpired = false; // We would need current block height to check strictly
                    const percentClaimed = (drop.claimedCount / drop.maxClaims) * 100;
                    
                    return (
                        <Link 
                            key={drop.dropId} 
                            href={`/drop/${drop.dropId}`}
                            className="group glass rounded-2xl p-6 hover:border-primary/50 transition-all hover:-translate-y-1 block"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                                    {drop.active ? 'Active' : 'Ended'}
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold text-white">
                                        {microStxToStx(drop.amountPerClaim)} <span className="text-sm font-normal text-gray-400">STX</span>
                                    </div>
                                    <div className="text-xs text-gray-500">per claim</div>
                                </div>
                            </div>
                            
                            <div className="mb-6">
                                <div className="flex justify-between text-sm text-gray-400 mb-2">
                                    <span>Progress</span>
                                    <span>{drop.claimedCount} / {drop.maxClaims} claimed</span>
                                </div>
                                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                                        style={{ width: `${percentClaimed}%` }}
                                    ></div>
                                </div>
                            </div>
                            
                            <div className="flex justify-between items-center text-sm border-t border-white/10 pt-4 mt-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-purple-500"></div>
                                    <span className="text-gray-400">{truncateAddress(drop.creator)}</span>
                                </div>
                                {drop.referralBonusPercent > 0 && (
                                    <span className="text-green-400 font-medium">
                                        +{drop.referralBonusPercent}% Bonus
                                    </span>
                                )}
                            </div>
                        </Link>
                    );
                })}
            </div>
        )}
      </div>
    </main>
  );
}
