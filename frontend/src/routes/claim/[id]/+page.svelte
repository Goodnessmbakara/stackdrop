<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { connectWallet, isConnected, claimDrop, getCampaign, hasClaimed, userAddress } from '$lib/wallet';

  const campaignId = $page.params.id;
  
  let campaign: any = null;
  let loading = true;
  let claiming = false;
  let error = '';
  let success = false;
  let alreadyClaimed = false;
  let claimedAmount = '';

  onMount(async () => {
    await loadCampaign();
  });

  async function loadCampaign() {
    loading = true;
    error = '';

    try {
      // Load campaign data
      campaign = await getCampaign(parseInt(campaignId));
      
      if (!campaign) {
        error = 'Campaign not found';
        return;
      }

      // Check if already claimed (if wallet connected)
      if ($isConnected && $userAddress) {
        const claimed = await hasClaimed(parseInt(campaignId), $userAddress);
        alreadyClaimed = claimed;
      }
    } catch (err: any) {
      error = err.message || 'Failed to load campaign';
      console.error('Error loading campaign:', err);
    } finally {
      loading = false;
    }
  }

  async function handleClaim() {
    if (!$isConnected) {
      connectWallet();
      return;
    }

    claiming = true;
    error = '';

    try {
      const txId = await claimDrop(parseInt(campaignId));
      console.log('Claim successful! TxID:', txId);
      success = true;
      claimedAmount = campaign?.amountPerClaim || '0';
    } catch (err: any) {
      error = err.message || 'Failed to claim airdrop';
      console.error('Error claiming:', err);
    } finally {
      claiming = false;
    }
  }

  function shareOnTwitter() {
    const text = `I just claimed ${claimedAmount} STX on StackDrop! 🪂\n\nCreate your own STX airdrops at`;
    const url = window.location.origin;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
  }

  function copyLink() {
    navigator.clipboard.writeText(window.location.href);
  }
</script>

<svelte:head>
  <title>Claim STX - StackDrop</title>
</svelte:head>

<div class="min-h-screen py-12 px-4">
  <div class="max-w-2xl mx-auto">
    {#if loading}
      <!-- Loading State -->
      <div class="card text-center py-12">
        <div class="inline-block w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p class="text-gray-400">Loading campaign...</p>
      </div>
    {:else if error}
      <!-- Error State -->
      <div class="card text-center py-12">
        <div class="text-6xl mb-4">😞</div>
        <h2 class="text-2xl font-bold mb-4">Oops!</h2>
        <p class="text-gray-400 mb-8">{error}</p>
        <a href="/" class="btn-primary inline-block">
          Go to Homepage
        </a>
      </div>
    {:else if success}
      <!-- Success State -->
      <div class="card text-center py-12">
        <!-- Confetti Animation Placeholder -->
        <div class="text-8xl mb-6 animate-bounce">🎉</div>
        <h2 class="text-4xl font-bold mb-4">Claimed Successfully!</h2>
        <p class="text-gray-400 mb-8">
          You've received <span class="text-primary font-bold">{claimedAmount} STX</span>
        </p>

        <!-- Share Buttons -->
        <div class="flex flex-col gap-4 max-w-sm mx-auto mb-8">
          <button on:click={shareOnTwitter} class="btn-primary">
            Share on Twitter 🐦
          </button>
          <button on:click={copyLink} class="btn-secondary glass">
            Copy Claim Link
          </button>
        </div>

        <div class="border-t border-gray-700 pt-8">
          <p class="text-gray-400 mb-4">Want to create your own airdrop?</p>
          <a href="/create" class="text-primary hover:text-secondary transition-colors font-semibold">
            Create Campaign →
          </a>
        </div>
      </div>
    {:else if alreadyClaimed}
      <!-- Already Claimed State -->
      <div class="card text-center py-12">
        <div class="text-6xl mb-4">✅</div>
        <h2 class="text-2xl font-bold mb-4">Already Claimed</h2>
        <p class="text-gray-400 mb-8">
          You've already claimed from this campaign
        </p>
        <a href="/" class="btn-primary inline-block">
          Go to Homepage
        </a>
      </div>
    {:else}
      <!-- Claim Page -->
      <div class="text-center mb-8">
        <a href="/" class="inline-block text-primary hover:text-secondary transition-colors mb-4">
          ← Back to Home
        </a>
        <div class="inline-flex items-center gap-2 mb-4">
          <div class="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center">
            <span class="text-2xl">🪂</span>
          </div>
          <h1 class="text-2xl font-bold">StackDrop</h1>
        </div>
      </div>

      <div class="glass p-8 md:p-12 text-center">
        <!-- Amount Display -->
        <div class="mb-8">
          <p class="text-gray-400 mb-2">You're receiving</p>
          <div class="text-6xl md:text-7xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-4">
            {campaign?.amountPerClaim || '0'} STX
          </div>
          <p class="text-sm text-gray-400">
            Campaign by {campaign?.creator?.substring(0, 8)}...{campaign?.creator?.substring(campaign.creator.length - 6)}
          </p>
        </div>

        <!-- Campaign Stats -->
        <div class="grid grid-cols-2 gap-4 mb-8 p-4 bg-dark/50 rounded-lg">
          <div>
            <div class="text-2xl font-bold">{campaign?.currentClaims || 0}</div>
            <div class="text-sm text-gray-400">Claims</div>
          </div>
          <div>
            <div class="text-2xl font-bold">
              {campaign?.maxClaims === 0 ? '∞' : campaign?.maxClaims || 0}
            </div>
            <div class="text-sm text-gray-400">Max Claims</div>
          </div>
        </div>

        <!-- Progress Bar -->
        {#if campaign?.maxClaims > 0}
          <div class="mb-8">
            <div class="h-2 bg-dark rounded-full overflow-hidden">
              <div
                class="h-full bg-gradient-to-r from-primary to-secondary transition-all"
                style="width: {((campaign?.currentClaims || 0) / campaign.maxClaims) * 100}%"
              ></div>
            </div>
            <p class="text-sm text-gray-400 mt-2">
              {campaign.maxClaims - (campaign?.currentClaims || 0)} claims remaining
            </p>
          </div>
        {/if}

        <!-- Claim Button -->
        <button
          on:click={handleClaim}
          disabled={claiming}
          class="btn-primary w-full text-xl py-4 disabled:opacity-50 disabled:cursor-not-allowed mb-4"
        >
          {#if claiming}
            Claiming...
          {:else if !$isConnected}
            Connect Wallet to Claim
          {:else}
            Claim Now
          {/if}
        </button>

        {#if error}
          <div class="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        {/if}

        <!-- Info Text -->
        <p class="text-xs text-gray-500 mt-4">
          By claiming, you agree to connect your wallet and sign a transaction
        </p>
      </div>
    {/if}
  </div>
</div>

<style>
  .btn-secondary {
    @apply text-white font-semibold px-6 py-3 rounded-lg transition-all;
  }

  @keyframes bounce {
    0%, 100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-20px);
    }
  }

  .animate-bounce {
    animation: bounce 1s ease-in-out infinite;
  }
</style>
