<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { isConnected, userAddress, refundUnclaimed } from '$lib/wallet';

  let campaigns: any[] = [];
  let claimed: any[] = [];
  let loading = true;
  let activeTab: 'created' | 'claimed' = 'created';

  onMount(async () => {
    if (!$isConnected) {
      goto('/');
      return;
    }
    await loadDashboardData();
  });

  async function loadDashboardData() {
    loading = true;
    
    // TODO: Implement actual data fetching from contract
    // For now, using placeholder data
    campaigns = [];
    claimed = [];
    
    loading = false;
  }

  async function handleRefund(campaignId: number) {
    try {
      const txId = await refundUnclaimed(campaignId);
      console.log('Refund successful:', txId);
      await loadDashboardData();
    } catch (err) {
      console.error('Refund failed:', err);
    }
  }

  function copyClaimLink(campaignId: number) {
    const link = `${window.location.origin}/claim/${campaignId}`;
    navigator.clipboard.writeText(link);
  }
</script>

<svelte:head>
  <title>Dashboard - StackDrop</title>
</svelte:head>

<div class="min-h-screen py-12 px-4">
  <div class="max-w-6xl mx-auto">
    <!-- Header -->
    <div class="mb-8">
      <a href="/" class="text-primary hover:text-secondary transition-colors inline-flex items-center gap-2 mb-4">
        ← Back to Home
      </a>
      <h1 class="text-4xl font-bold mb-2">My Dashboard</h1>
      <p class="text-gray-400">
        Connected: {$userAddress?.substring(0, 8)}...{$userAddress?.substring($userAddress.length - 6)}
      </p>
    </div>

    <!-- Tabs -->
    <div class="flex gap-4 mb-8 border-b border-gray-700">
      <button
        on:click={() => activeTab = 'created'}
        class="pb-4 px-4 font-semibold transition-colors relative {activeTab === 'created' ? 'text-primary' : 'text-gray-400 hover:text-white'}"
      >
        Created Campaigns
        {#if activeTab === 'created'}
          <div class="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-secondary"></div>
        {/if}
      </button>
      <button
        on:click={() => activeTab = 'claimed'}
        class="pb-4 px-4 font-semibold transition-colors relative {activeTab === 'claimed' ? 'text-primary' : 'text-gray-400 hover:text-white'}"
      >
        Claimed
        {#if activeTab === 'claimed'}
          <div class="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-secondary"></div>
        {/if}
      </button>
    </div>

    {#if loading}
      <!-- Loading -->
      <div class="card text-center py-12">
        <div class="inline-block w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p class="text-gray-400 mt-4">Loading...</p>
      </div>
    {:else if activeTab === 'created'}
      <!-- Created Campaigns Tab -->
      {#if campaigns.length === 0}
        <div class="card text-center py-12">
          <div class="text-6xl mb-4">📦</div>
          <h3 class="text-xl font-bold mb-2">No Campaigns Yet</h3>
          <p class="text-gray-400 mb-6">Create your first airdrop campaign to get started</p>
          <a href="/create" class="btn-primary inline-block">
            Create Campaign
          </a>
        </div>
      {:else}
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {#each campaigns as campaign}
            <div class="card">
              <div class="flex items-start justify-between mb-4">
                <div>
                  <div class="text-sm text-gray-400 mb-1">Campaign #{campaign.id}</div>
                  <div class="text-2xl font-bold">{campaign.totalAmount} STX</div>
                </div>
                <div class={`px-3 py-1 rounded-full text-xs font-semibold ${campaign.active ? 'bg-success/20 text-success' : 'bg-gray-700 text-gray-400'}`}>
                  {campaign.active ? 'Active' : 'Ended'}
                </div>
              </div>

              <div class="space-y-2 text-sm mb-4">
                <div class="flex justify-between">
                  <span class="text-gray-400">Per Claim:</span>
                  <span>{campaign.amountPerClaim} STX</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-400">Claims:</span>
                  <span>{campaign.currentClaims} / {campaign.maxClaims || '∞'}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-400">Remaining:</span>
                  <span>{campaign.remaining} STX</span>
                </div>
              </div>

              <div class="flex gap-2">
                <button
                  on:click={() => copyClaimLink(campaign.id)}
                  class="flex-1 px-4 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg text-sm font-semibold transition-colors"
                >
                  Copy Link
                </button>
                {#if campaign.remaining > 0 && !campaign.active}
                  <button
                    on:click={() => handleRefund(campaign.id)}
                    class="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-semibold transition-colors"
                  >
                    Refund
                  </button>
                {/if}
              </div>
            </div>
          {/each}
        </div>
      {/if}
    {:else}
      <!-- Claimed Tab -->
      {#if claimed.length === 0}
        <div class="card text-center py-12">
          <div class="text-6xl mb-4">🎁</div>
          <h3 class="text-xl font-bold mb-2">No Claims Yet</h3>
          <p class="text-gray-400">You haven't claimed any airdrops yet</p>
        </div>
      {:else}
        <div class="space-y-4">
          {#each claimed as claim}
            <div class="card flex items-center justify-between">
              <div>
                <div class="text-sm text-gray-400 mb-1">Campaign #{claim.campaignId}</div>
                <div class="text-xl font-bold">{claim.amount} STX</div>
              </div>
              <div class="text-right">
                <div class="text-sm text-gray-400">Claimed</div>
                <div class="text-sm">{new Date(claim.claimedAt).toLocaleDateString()}</div>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    {/if}
  </div>
</div>

<style>
  .animate-spin {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
</style>
