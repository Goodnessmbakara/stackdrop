// Wallet connection and Stacks integration
import { writable, derived } from 'svelte/store';
import {
  AppConfig,
  UserSession,
  showConnect
} from '@stacks/connect';
import {
  standardPrincipalCV,
  uintCV,
  PostConditionMode,
  makeStandardSTXPostCondition,
  FungibleConditionCode,
  contractPrincipalCV
} from '@stacks/transactions';
import { StacksMainnet, StacksTestnet } from '@stacks/network';

// Configuration
const APP_NAME = 'StackDrop';
const APP_ICON = window.location.origin + '/logo.png';

// Contract details (update after deployment)
export const CONTRACT_ADDRESS = 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM'; // Update with deployed address
export const CONTRACT_NAME = 'stackdrop-v1';

// Network configuration
const NETWORK = new StacksTestnet(); // Change to StacksMainnet() for production

// App configuration
const appConfig = new AppConfig(['store_write', 'publish_data']);
export const userSession = new UserSession({ appConfig });

// Stores
export const userAddress = writable<string | null>(null);
export const isConnected = derived(userAddress, ($addr) => $addr !== null);

// Initialize user session
export function initUserSession() {
  if (userSession.isSignInPending()) {
    userSession.handlePendingSignIn().then((userData) => {
      const address = userData.profile.stxAddress.mainnet;
      userAddress.set(address);
    });
  } else if (userSession.isUserSignedIn()) {
    const userData = userSession.loadUserData();
    const address = userData.profile.stxAddress.mainnet;
    userAddress.set(address);
  }
}

// Connect wallet
export function connectWallet() {
  showConnect({
    appDetails: {
      name: APP_NAME,
      icon: APP_ICON,
    },
    redirectTo: '/',
    onFinish: () => {
      initUserSession();
    },
    userSession,
  });
}

// Disconnect wallet
export function disconnectWallet() {
  userSession.signUserOut();
  userAddress.set(null);
}

// Contract interaction helpers
export async function createCampaign(
  totalAmount: number,
  amountPerClaim: number,
  maxClaims: number,
  expiresInBlocks: number
): Promise<string> {
  const address = userSession.loadUserData().profile.stxAddress.mainnet;
  
  // Calculate platform fee (1%)
  const platformFee = Math.floor(totalAmount * 0.01);
  const totalCost = totalAmount + platformFee;

  return new Promise((resolve, reject) => {
    const options = {
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: 'create-campaign',
      functionArgs: [
        uintCV(totalAmount),
        uintCV(amountPerClaim),
        uintCV(maxClaims),
        uintCV(expiresInBlocks),
      ],
      postConditionMode: PostConditionMode.Deny,
      postConditions: [
        makeStandardSTXPostCondition(
          address,
          FungibleConditionCode.LessEqual,
          totalCost
        ),
      ],
      network: NETWORK,
      appDetails: {
        name: APP_NAME,
        icon: APP_ICON,
      },
      onFinish: (data: any) => {
        resolve(data.txId);
      },
      onCancel: () => {
        reject(new Error('Transaction cancelled'));
      },
    };

    (window as any).btc.request('stx_callContract', options).catch(reject);
  });
}

export async function claimDrop(campaignId: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const options = {
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: 'claim-drop',
      functionArgs: [uintCV(campaignId)],
      postConditionMode: PostConditionMode.Allow,
      network: NETWORK,
      appDetails: {
        name: APP_NAME,
        icon: APP_ICON,
      },
      onFinish: (data: any) => {
        resolve(data.txId);
      },
      onCancel: () => {
        reject(new Error('Transaction cancelled'));
      },
    };

    (window as any).btc.request('stx_callContract', options).catch(reject);
  });
}

export async function refundUnclaimed(campaignId: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const options = {
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: 'refund-unclaimed',
      functionArgs: [uintCV(campaignId)],
      postConditionMode: PostConditionMode.Allow,
      network: NETWORK,
      appDetails: {
        name: APP_NAME,
        icon: APP_ICON,
      },
      onFinish: (data: any) => {
        resolve(data.txId);
      },
      onCancel: () => {
        reject(new Error('Transaction cancelled'));
      },
    };

    (window as any).btc.request('stx_callContract', options).catch(reject);
  });
}

// Read-only contract calls
export async function getCampaign(campaignId: number): Promise<any> {
  const response = await fetch(
    `${NETWORK.coreApiUrl}/v2/contracts/call-read/${CONTRACT_ADDRESS}/${CONTRACT_NAME}/get-campaign`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: CONTRACT_ADDRESS,
        arguments: [uintCV(campaignId).serialize().toString('hex')],
      }),
    }
  );

  const data = await response.json();
  return data.result;
}

export async function getCampaignStats(campaignId: number): Promise<any> {
  const response = await fetch(
    `${NETWORK.coreApiUrl}/v2/contracts/call-read/${CONTRACT_ADDRESS}/${CONTRACT_NAME}/get-campaign-stats`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: CONTRACT_ADDRESS,
        arguments: [uintCV(campaignId).serialize(). toString('hex')],
      }),
    }
  );

  const data = await response.json();
  return data.result;
}

export async function hasClaimed(campaignId: number, claimer: string): Promise<boolean> {
  const response = await fetch(
    `${NETWORK.coreApiUrl}/v2/contracts/call-read/${CONTRACT_ADDRESS}/${CONTRACT_NAME}/has-claimed`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: CONTRACT_ADDRESS,
        arguments: [
          uintCV(campaignId).serialize().toString('hex'),
          standardPrincipalCV(claimer).serialize().toString('hex'),
        ],
      }),
    }
  );

  const data = await response.json();
  return data.result === 'true';
}

export async function getTotalCampaigns(): Promise<number> {
  const response = await fetch(
    `${NETWORK.coreApiUrl}/v2/contracts/call-read/${CONTRACT_ADDRESS}/${CONTRACT_NAME}/get-total-campaigns`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: CONTRACT_ADDRESS,
        arguments: [],
      }),
    }
  );

  const data = await response.json();
  return parseInt(data.result.replace('u', ''));
}
