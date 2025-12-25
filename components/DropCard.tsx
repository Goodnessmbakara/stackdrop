'use client';

import Link from 'next/link';
import { Drop } from '@/lib/contract';
import { microStxToStx, truncateAddress } from '@/lib/stacks';

interface DropCardProps {
  drop: Drop;
}

export function DropCard({ drop }: DropCardProps) {
  const percentClaimed = (drop.claimedCount / drop.maxClaims) * 100;
  
  return (
    <Link 
      href={`/drop/${drop.dropId}`}
      className="group glass rounded-2xl p-6 hover:border-primary/50 transition-all hover:-translate-y-1 block"
    >
      <div className="flex justify-between items-start mb-6">
        <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
          drop.active 
            ? 'bg-primary/10 text-primary' 
            : 'bg-white/10 text-gray-400'
        }`}>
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
}
