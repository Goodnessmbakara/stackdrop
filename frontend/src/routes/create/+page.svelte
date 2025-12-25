<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { isConnected, userAddress, createCampaign, connectWallet } from '$lib/wallet';

  let totalAmount = '';
  let amountPerClaim = '';
  let maxClaims = '';
  let expiryDays = '7';
  let distributionType: 'per-person' | 'split-evenly' = 'per-person';
  let recipients = '';
  
  let loading = false;
  let error = '';
  let success = false;
  let campaignId = '';

  $: totalCost = totalAmount ? (parseFloat(totalAmount) * 1.01).toFixed(6) : '0';
  $: platformFee = totalAmount ? (parseFloat(totalAmount) * 0.01).toFixed(6) : '0';

  onMount(() => {
    if (!$isConnected) {
      // Redirect to home if not connected
      goto('/');
    }
  });

  function handleDistributionTypeChange() {
    totalAmount = '';
    amountPerClaim = '';
    maxClaims = '';
    recipients = '';
  }

  function calculateAmounts() {
    if (distributionType === 'split-evenly' && recipients && totalAmount) {
      const numRecipients = parseInt(recipients);
      const total = parseFloat(totalAmount);
      amountPerClaim = (total / numRecipients).toFixed(6);
      maxClaims = recipients;
    } else if (distributionType === 'per-person' && amountPerClaim && recipients) {
      const numRecipients = parseInt(recipients);
      const perClaim = parseFloat(amountPerClaim);
      totalAmount = (numRecipients * perClaim).toFixed(6);
      maxClaims = recipients;
    }
  }

  async function handleSubmit() {
    error = '';
    
    // Validation
    if (!totalAmount || parseFloat(totalAmount) <= 0) {
      error = 'Please enter a valid total amount';
      return;
    }

    if (!amountPerClaim || parseFloat(amountPerClaim) <= 0) {
      error = 'Please enter a valid amount per claim';
      return;
    }

    if (maxClaims && parseInt(maxClaims) <= 0) {
      error = 'Please enter a valid number of recipients';
      return;
    }

    loading = true;

    try {
      // Convert STX to microSTX (1 STX = 1,000,000 microSTX)
      const totalMicroSTX = Math.floor(parseFloat(totalAmount) * 1000000);
      const amountPerClaimMicroSTX = Math.floor(parseFloat(amountPerClaim) * 1000000);
      const maxClaimsNum = maxClaims ? parseInt(maxClaims) : 0;
      const expiryBlocks = Math.floor(parseInt(expiryDays) * 144); // ~144 blocks per day

      const txId = await createCampaign(
        totalMicroSTX,
        amountPerClaimMicroSTX,
        maxClaimsNum,
        expiryBlocks
      );

      console.log('Campaign created! TxID:', txId);
      success = true;
      // TODO: Extract campaign ID from transaction result
      campaignId = '1'; // Placeholder
    } catch (err: any) {
      error = err.message || 'Failed to create campaign';
      console.error('Error creating campaign:', err);
    } finally {
      loading = false;
    }
  }

  function copyClaimLink() {
    const link = `${window.location.origin}/claim/${campaignId}`;
    navigator.clipboard.writeText(link);
  }
</script>

<svelte:head>
  <title>Create Campaign - StackDrop</title>
</svelte:head>

<div class="min-h-screen py-12 px-4">
  <div class="max-w-2xl mx-auto">
    <!-- Header -->
    <div class="mb-8">
      <a href="/" class="text-primary hover:text-secondary transition-colors inline-flex items-center gap-2 mb-4">
        ← Back to Home
      </a>
      <h1 class="text-4xl font-bold mb-2">Create Airdrop Campaign</h1>
      <p class="text-gray-400">Set up your STX distribution in seconds</p>
    </div>

    {#if !success}
      <!-- Campaign Form -->
      <div class="card">
        <!-- Distribution Type Toggle -->
        <div class="mb-6">
          <label class="block text-sm font-medium mb-3">Distribution Type</label>
          <div class="flex gap-4">
            <button
              on:click={() => { distributionType = 'per-person'; handleDistributionTypeChange(); }}
              class="flex-1 p-4 rounded-lg border-2 transition-all {distributionType === 'per-person' ? 'border-primary bg-primary/10' : 'border-gray-700 hover:border-gray-600'}"
            >
              <div class="font-semibold mb-1">Fixed Amount Per Person</div>
              <div class="text-sm text-gray-400">Each recipient gets the same amount</div>
            </button>
            <button
              on:click={() => { distributionType = 'split-evenly'; handleDistributionTypeChange(); }}
              class="flex-1 p-4 rounded-lg border-2 transition-all {distributionType === 'split-evenly' ? 'border-primary bg-primary/10' : 'border-gray-700 hover:border-gray-600'}"
            >
              <div class="font-semibold mb-1">Split Total Evenly</div>
              <div class="text-sm text-gray-400">Divide total among recipients</div>
            </button>
          </div>
        </div>

        {#if distributionType === 'per-person'}
          <!-- Per Person Mode -->
          <div class="space-y-4 mb-6">
            <div>
              <label for="amountPerClaim" class="block text-sm font-medium mb-2">
                STX per Person
              </label>
              <input
                type="number"
                id="amountPerClaim"
                bind:value={amountPerClaim}
                on:input={calculateAmounts}
                step="0.000001"
                min="0.000001"
                placeholder="10"
                class="w-full px-4 py-3 bg-dark border border-gray-700 rounded-lg focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label for="recipients" class="block text-sm font-medium mb-2">
                Number of Recipients
              </label>
              <input
                type="number"
                id="recipients"
                bind:value={recipients}
                on:input={calculateAmounts}
                min="1"
                placeholder="100"
                class="w-full px-4 py-3 bg-dark border border-gray-700 rounded-lg focus:border-primary focus:outline-none"
              />
            </div>

            {#if totalAmount}
              <div class="p-4 bg-primary/10 border border-primary/30 rounded-lg">
                <div class="text-sm text-gray-400 mb-1">Total Required</div>
                <div class="text-2xl font-bold">{totalAmount} STX</div>
              </div>
            {/if}
          </div>
        {:else}
          <!-- Split Evenly Mode -->
          <div class="space-y-4 mb-6">
            <div>
              <label for="totalAmount" class="block text-sm font-medium mb-2">
                Total STX to Distribute
              </label>
              <input
                type="number"
                id="totalAmount"
                bind:value={totalAmount}
                on:input={calculateAmounts}
                step="0.000001"
                min="0.000001"
                placeholder="1000"
                class="w-full px-4 py-3 bg-dark border border-gray-700 rounded-lg focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label for="recipients" class="block text-sm font-medium mb-2">
                Number of Recipients
              </label>
              <input
                type="number"
                id="recipients"
                bind:value={recipients}
                on:input={calculateAmounts}
                min="1"
                placeholder="100"
                class="w-full px-4 py-3 bg-dark border border-gray-700 rounded-lg focus:border-primary focus:outline-none"
              />
            </div>

            {#if amountPerClaim}
              <div class="p-4 bg-primary/10 border border-primary/30 rounded-lg">
                <div class="text-sm text-gray-400 mb-1">Each Person Gets</div>
                <div class="text-2xl font-bold">{amountPerClaim} STX</div>
              </div>
            {/if}
          </div>
        {/if}

        <!-- Expiry -->
        <div class="mb-6">
          <label for="expiry" class="block text-sm font-medium mb-2">
            Campaign Expires In
          </label>
          <select
            id="expiry"
            bind:value={expiryDays}
            class="w-full px-4 py-3 bg-dark border border-gray-700 rounded-lg focus:border-primary focus:outline-none"
          >
            <option value="1">1 Day</option>
            <option value="3">3 Days</option>
            <option value="7">7 Days</option>
            <option value="14">14 Days</option>
            <option value="30">30 Days</option>
          </select>
        </div>

        <!-- Summary -->
        {#if totalAmount && amountPerClaim}
          <div class="border-t border-gray-700 pt-6 mb-6">
            <h3 class="font-semibold mb-4">Campaign Summary</h3>
            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-400">Total STX to Distribute:</span>
                <span class="font-mono">{totalAmount} STX</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">Platform Fee (1%):</span>
                <span class="font-mono">{platformFee} STX</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">Recipients:</span>
                <span>{maxClaims || 'Unlimited'}</span>
              </div>
              <div class="flex justify-between text-gray-400">
                <span>Expires:</span>
                <span>{expiryDays} day{expiryDays !== '1' ? 's' : ''}</span>
              </div>
              <div class="flex justify-between font-bold text-lg border-t border-gray-700 pt-2">
                <span>Total Cost:</span>
                <span class="text-primary">{totalCost} STX</span>
              </div>
            </div>
          </div>
        {/if}

        <!-- Error Message -->
        {#if error}
          <div class="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400">
            {error}
          </div>
        {/if}

        <!-- Submit Button -->
        <button
          on:click={handleSubmit}
          disabled={loading || !totalAmount || !amountPerClaim}
          class="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating Campaign...' : 'Create Campaign'}
        </button>
      </div>
    {:else}
      <!-- Success State -->
      <div class="card text-center">
        <div class="text-6xl mb-4">🎉</div>
        <h2 class="text-3xl font-bold mb-4">Campaign Created!</h2>
        <p class="text-gray-400 mb-8">Your airdrop is live. Share the link below with your community.</p>

        <div class="p-4 bg-dark rounded-lg mb-4">
          <div class="text-sm text-gray-400 mb-2">Claim Link</div>
          <div class="font-mono text-primary break-all">
            {window.location.origin}/claim/{campaignId}
          </div>
        </div>

        <div class="flex gap-4">
          <button on:click={copyClaimLink} class="btn-primary flex-1">
            Copy Link
          </button>
          <a href="/dashboard" class="btn-secondary glass flex-1 flex items-center justify-center">
            View Dashboard
          </a>
        </div>

        <div class="mt-6">
          <a href="/create" class="text-primary hover:text-secondary transition-colors">
            Create Another Campaign →
          </a>
        </div>
      </div>
    {/if}
  </div>
</div>

<style>
  .btn-secondary {
    @apply text-white font-semibold px-6 py-3 rounded-lg transition-all;
  }
</style>
