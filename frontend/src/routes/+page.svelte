<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { initUserSession, connectWallet, isConnected, userAddress } from '$lib/wallet';

  let totalCampaigns = 0;
  let totalSTXDistributed = 0;
  let totalClaims = 0;

  onMount(() => {
    initUserSession();
    loadStats();
  });

  async function loadStats() {
    //TODO: Load actual stats from contract
    totalCampaigns = 0;
    totalSTXDistributed = 0;
    totalClaims = 0;
  }

  function handleCreateCampaign() {
    if ($isConnected) {
      goto('/create');
    } else {
      connectWallet();
    }
  }
</script>

<svelte:head>
  <title>StackDrop - Share STX in Seconds</title>
  <meta name="description" content="Create STX airdrops, share links, reward your community" />
</svelte:head>

<div class="min-h-screen">
  <!-- Hero Section -->
  <section class="relative overflow-hidden py-20 px-4">
    <!-- Gradient Background -->
    <div class="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-secondary/20 pointer-events-none" />
    
    <div class="relative max-w-6xl mx-auto">
      <!-- Logo/Brand -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center gap-3 mb-4">
          <div class="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center">
            <span class="text-3xl">🪂</span>
          </div>
          <h1 class="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            StackDrop
          </h1>
        </div>
        <p class="text-xl text-gray-400">Share STX in Seconds</p>
      </div>

      <!-- Hero Content -->
      <div class="text-center mb-12">
        <h2 class="text-5xl md:text-7xl font-bold mb-6">
          Create airdrops.<br />
          Share links.<br />
          <span class="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Reward your community.
          </span>
        </h2>
        <p class="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
          The easiest way to distribute STX to your community. Create campaigns, generate shareable links, 
          and let recipients claim in one click.
        </p>
        
        <!-- CTA Buttons -->
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <button on:click={handleCreateCampaign} class="btn-primary text-lg px-8 py-4">
            {$isConnected ? 'Create Airdrop' : 'Connect Wallet to Start'}
          </button>
          {#if $isConnected}
            <a href="/dashboard" class="btn-secondary glass px-8 py-4 text-lg font-semibold hover:bg-white/10 transition-all">
              My Dashboard
            </a>
          {/if}
        </div>
      </div>

      <!-- Demo Animation/Video Placeholder -->
      <div class="glass p-8 max-w-4xl mx-auto">
        <div class="aspect-video bg-gradient-to-br from-primary/10 to-secondary/10 rounded-lg flex items-center justify-center">
          <p class="text-gray-400">Demo Video Coming Soon</p>
        </div>
      </div>
    </div>
  </section>

  <!-- How It Works -->
  <section class="py-20 px-4 bg-surface/50">
    <div class="max-w-6xl mx-auto">
      <h2 class="text-4xl font-bold text-center mb-16">How It Works</h2>
      
      <div class="grid md:grid-cols-3 gap-8">
        <!-- Step 1 -->
        <div class="card text-center">
          <div class="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
            1
          </div>
          <h3 class="text-xl font-bold mb-2">Create Campaign</h3>
          <p class="text-gray-400">
            Connect your wallet, deposit STX, and set your distribution parameters
          </p>
        </div>

        <!-- Step 2 -->
        <div class="card text-center">
          <div class="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
            2
          </div>
          <h3 class="text-xl font-bold mb-2">Share Link</h3>
          <p class="text-gray-400">
            Get a unique claim link or QR code to share with your community
          </p>
        </div>

        <!-- Step 3 -->
        <div class="card text-center">
          <div class="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
            3
          </div>
          <h3 class="text-xl font-bold mb-2">Recipients Claim</h3>
          <p class="text-gray-400">
            Users click the link, connect wallet, and claim STX in one transaction
          </p>
        </div>
      </div>
    </div>
  </section>

  <!-- Use Cases -->
  <section class="py-20 px-4">
    <div class="max-w-6xl mx-auto">
      <h2 class="text-4xl font-bold text-center mb-16">Perfect For</h2>
      
      <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="glass p-6">
          <div class="text-4xl mb-4">🎨</div>
          <h3 class="text-lg font-bold mb-2">Creators</h3>
          <p class="text-gray-400 text-sm">Reward your fans and supporters</p>
        </div>

        <div class="glass p-6">
          <div class="text-4xl mb-4">🎉</div>
          <h3 class="text-lg font-bold mb-2">Events</h3>
          <p class="text-gray-400 text-sm">Distribute STX at conferences and meetups</p>
        </div>

        <div class="glass p-6">
          <div class="text-4xl mb-4">🏛️</div>
          <h3 class="text-lg font-bold mb-2">DAOs</h3>
          <p class="text-gray-400 text-sm">Reward contributors and community members</p>
        </div>

        <div class="glass p-6">
          <div class="text-4xl mb-4">📢</div>
          <h3 class="text-lg font-bold mb-2">Marketing</h3>
          <p class="text-gray-400 text-sm">Run STX-based promotional campaigns</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Stats -->
  <section class="py-20 px-4 bg-surface/50">
    <div class="max-w-4xl mx-auto">
      <h2 class="text-4xl font-bold text-center mb-12">Platform Stats</h2>
      
      <div class="grid md:grid-cols-3 gap-8">
        <div class="text-center">
          <div class="text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
            {totalSTXDistributed.toLocaleString()}
          </div>
          <div class="text-gray-400">STX Distributed</div>
        </div>

        <div class="text-center">
          <div class="text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
            {totalCampaigns}
          </div>
          <div class="text-gray-400">Campaigns Created</div>
        </div>

        <div class="text-center">
          <div class="text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
            {totalClaims.toLocaleString()}
          </div>
          <div class="text-gray-400">Total Claims</div>
        </div>
      </div>
    </div>
  </section>

  <!-- CTA Section -->
  <section class="py-20 px-4">
    <div class="max-w-4xl mx-auto text-center">
      <h2 class="text-4xl md:text-5xl font-bold mb-6">
        Ready to start sharing?
      </h2>
      <p class="text-xl text-gray-300 mb-8">
        Create your first airdrop campaign in less than 60 seconds
      </p>
      <button on:click={handleCreateCampaign} class="btn-primary text-lg px-8 py-4">
        {$isConnected ? 'Create Airdrop Now' : 'Connect Wallet to Start'}
      </button>
    </div>
  </section>

  <!-- Footer -->
  <footer class="py-8 px-4 border-t border-gray-800">
    <div class="max-w-6xl mx-auto text-center text-gray-400">
      <p>Built for Stacks + WalletConnect Challenge #3</p>
      <p class="text-sm mt-2">
        StackDrop - Share STX in Seconds
      </p>
    </div>
  </footer>
</div>

<style>
  .btn-secondary {
    @apply text-white font-semibold rounded-lg transition-all;
  }
</style>
