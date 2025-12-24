'use client';

import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAppKitAccount } from '@reown/appkit/react';
import { getDrop, getClaimStatus, claimDrop, Drop, ClaimStatus } from '@/lib/contract';
import { microStxToStx, truncateAddress, getExplorerUrl } from '@/lib/stacks';
import { ConnectButton } from '@/components/ConnectButton';

export default function ClaimDropPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const dropId = parseInt(params.id as string);
  const referrer = searchParams.get('ref');

  const { address, isConnected } = useAppKitAccount();
  
  const [drop, setDrop] = useState<Drop | null>(null);
  const [claimStatus, setClaimStatus] = useState<ClaimStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txId, setTxId] = useState<string | null>(null);

  useEffect(() => {
    if (isNaN(dropId)) return;
    
    const fetchData = async () => {
        // Default address for read calls if not connected
        const queryAddress = address || 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM'; 
        
        try {
            const dropData = await getDrop(dropId, queryAddress);
            setDrop(dropData);
            
            if (address && dropData) {
                const status = await getClaimStatus(dropId, address);
                setClaimStatus(status);
            }
        } catch (err) {
            console.error(err);
            setError("Failed to load drop details");
        } finally {
            setLoading(false);
        }
    };
    
    fetchData();
  }, [dropId, address]);

  const handleClaim = async () => {
    if (!isConnected || !address) return;
    
    setClaiming(true);
    setError(null);
    
    try {
        await claimDrop(
            dropId,
            referrer,
            (data) => {
                console.log("Claim tx submitted:", data);
                setTxId(data.txId);
                setClaiming(false);
            },
            () => {
                setClaiming(false);
                setError("Transaction cancelled");
            }
        );
    } catch (err) {
        console.error(err);
        setError("Failed to submit claim. Please try again.");
        setClaiming(false);
    }
  };

  const referralLink = typeof window !== 'undefined' && address 
    ? `${window.location.origin}/drop/${dropId}?ref=${address}`
    : '';

  const copyRefLink = () => {
    navigator.clipboard.writeText(referralLink);
    alert("Referral link copied!");
  };

  if (loading) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1a2e] to-[#0a0a0f] pt-32 px-6 flex justify-center">
            <div className="animate-pulse w-full max-w-2xl h-96 glass rounded-2xl"></div>
        </div>
    );
  }

  if (!drop) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1a2e] to-[#0a0a0f] pt-32 px-6 text-center">
            <h1 className="text-4xl font-bold mb-4">Drop Not Found</h1>
            <Link href="/explore" className="text-primary hover:underline">Return to Explore</Link>
        </div>
    );
  }

  const isFullyClaimed = drop.claimedCount >= drop.maxClaims;
  const isExpired = false; // Need block height for strict check
  // Optimistic update if we have a txId but claimStatus not updated yet
  const hasClaimed = claimStatus?.claimed || !!txId; 

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1a2e] to-[#0a0a0f] pt-32 pb-20 px-6">
      <div className="container mx-auto max-w-2xl">
        <Link href="/explore" className="text-gray-400 hover:text-white mb-8 inline-block">
            ← Back to Explore
        </Link>
        
        <div className="glass rounded-2xl p-8 md:p-12 glow relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            
            <div className="relative z-10 text-center">
                <div className="inline-block bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-sm text-gray-300 mb-6">
                    Drop #{drop.dropId}
                </div>
                
                <h1 className="text-5xl md:text-6xl font-bold gradient-text mb-2">
                    {microStxToStx(drop.amountPerClaim)} STX
                </h1>
                <p className="text-xl text-gray-400 mb-8">Reward per Claim</p>
                
                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-white/5 rounded-xl p-4">
                        <div className="text-sm text-gray-400 mb-1">Total Claims</div>
                        <div className="text-xl font-bold">{drop.claimedCount} / {drop.maxClaims}</div>
                    </div>
                    <div className="bg-white/5 rounded-xl p-4">
                        <div className="text-sm text-gray-400 mb-1">Referral Bonus</div>
                        <div className="text-xl font-bold text-green-400">+{drop.referralBonusPercent}%</div>
                    </div>
                </div>
                
                {/* Action Area */}
                <div className="mt-8">
                    {!isConnected ? (
                        <div className="space-y-4">
                            <p className="text-gray-300">Connect wallet to claim this drop</p>
                            <ConnectButton />
                        </div>
                    ) : hasClaimed ? (
                        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
                            <h3 className="text-xl font-bold text-green-400 mb-2">Successfully Claimed! 🎉</h3>
                            <p className="text-gray-300 mb-6">
                                You've claimed your STX. Now invite friends to earn {drop.referralBonusPercent}% bonus on their claims!
                            </p>
                            
                            <div className="bg-black/30 rounded-lg p-4 flex items-center justify-between gap-4 mb-4">
                                <code className="text-sm text-gray-400 truncate flex-1">{referralLink}</code>
                                <button 
                                    onClick={copyRefLink}
                                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors"
                                >
                                    Copy
                                </button>
                            </div>
                            
                            {txId && (
                                <a 
                                    href={getExplorerUrl(txId)} 
                                    target="_blank" 
                                    className="text-sm text-primary hover:underline block"
                                >
                                    View Transaction
                                </a>
                            )}
                        </div>
                    ) : isFullyClaimed ? (
                        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-red-200">
                            This drop has been fully claimed. Check explore for more!
                        </div>
                    ) : (
                        <button
                            onClick={handleClaim}
                            disabled={claiming}
                            className="w-full py-5 bg-gradient-to-r from-primary to-accent rounded-xl font-bold text-xl hover:shadow-lg hover:shadow-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02]"
                        >
                            {claiming ? 'Confirming Transaction...' : 'Claim Reward Now'}
                        </button>
                    )}
                    
                    {error && (
                        <div className="mt-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
                            {error}
                        </div>
                    )}
                </div>
            </div>
            
            <div className="mt-12 pt-8 border-t border-white/10 text-center text-sm text-gray-500">
                Created by {truncateAddress(drop.creator)}
            </div>
        </div>
      </div>
    </main>
  );
}
