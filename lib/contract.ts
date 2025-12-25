import {
  AppConfig,
  UserSession,
  showConnect,
  openContractCall,
} from "@stacks/connect";
import {
  PostConditionMode,
  pc,
  uintCV,
  stringUtf8CV,
  someCV,
  noneCV,
  principalCV,
  callReadOnlyFunction,
  cvToValue,
  standardPrincipalCV,
} from "@stacks/transactions";
import { network, CONTRACT_ADDRESS, CONTRACT_NAME } from "./stacks";

// Type definitions for contract data
export interface Drop {
  dropId: number;
  creator: string;
  totalAmount: number;
  amountPerClaim: number;
  maxClaims: number;
  claimedCount: number;
  referralBonusPercent: number;
  expiryBlock: number;
  active: boolean;
}

export interface ReferralStats {
  totalReferrals: number;
  totalEarned: number;
}

export interface ClaimStatus {
  claimed: boolean;
  amount: number;
  claimedAtBlock: number;
  referrer: string | null;
}

// Contract interaction functions

export async function createDrop(
  amountPerClaimStx: number,
  maxClaims: number,
  referralBonusPercent: number,
  expiryBlocks: number,
  onFinish: (data: any) => void,
  onCancel: () => void
) {
  const amountMicroStx = amountPerClaimStx * 1000000;
  
  const functionArgs = [
    uintCV(amountMicroStx),
    uintCV(maxClaims),
    uintCV(referralBonusPercent),
    uintCV(expiryBlocks),
  ];

  // Post-condition: User transferring STX to contract
  // Amount = (amountPerClaim * maxClaims)
  const totalAmount = amountMicroStx * maxClaims;
  
  // We use PostConditionMode.Allow for simplicity in this MVP, 
  // but in production we should build strict post-conditions
  // const postCondition = pc.principal(userAddress).willSendEq(totalAmount).ustx();

  await openContractCall({
    network,
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: "create-drop",
    functionArgs,
    postConditionMode: PostConditionMode.Allow,
    onFinish,
    onCancel,
    appDetails: {
      name: "StackDrop",
      icon: window.location.origin + "/icon.png",
    },
  });
}

export async function claimDrop(
  dropId: number,
  referrer: string | null,
  onFinish: (data: any) => void,
  onCancel: () => void
) {
  const functionArgs = [
    uintCV(dropId),
    referrer ? someCV(principalCV(referrer)) : noneCV(),
  ];

  await openContractCall({
    network,
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: "claim-from-drop",
    functionArgs,
    postConditionMode: PostConditionMode.Allow,
    onFinish,
    onCancel,
    appDetails: {
      name: "StackDrop",
      icon: window.location.origin + "/icon.png",
    },
  });
}

export async function refundUnclaimed(
  dropId: number,
  onFinish: (data: any) => void,
  onCancel: () => void
) {
  await openContractCall({
    network,
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: "refund-unclaimed",
    functionArgs: [uintCV(dropId)],
    postConditionMode: PostConditionMode.Allow,
    onFinish,
    onCancel,
    appDetails: {
      name: "StackDrop",
      icon: window.location.origin + "/icon.png",
    },
  });
}

export async function cancelDrop(
  dropId: number,
  onFinish: (data: any) => void,
  onCancel: () => void
) {
  await openContractCall({
    network,
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: "cancel-drop",
    functionArgs: [uintCV(dropId)],
    postConditionMode: PostConditionMode.Allow,
    onFinish,
    onCancel,
    appDetails: {
      name: "StackDrop",
      icon: window.location.origin + "/icon.png",
    },
  });
}

// Read-only functions

export async function getReferralEarnings(dropId: number, userAddress: string): Promise<ReferralStats | null> {
  try {
    const result = await callReadOnlyFunction({
      network,
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: "get-referral-earnings",
      functionArgs: [uintCV(dropId), principalCV(userAddress)],
      senderAddress: userAddress,
    });
    
    const value = cvToValue(result);
    if (!value || !value.value) return null;
    
    const data = value.value;
    return {
      totalReferrals: Number(data['total-referrals'].value),
      totalEarned: Number(data['total-earned'].value),
    };
  } catch (e) {
    console.error("Error fetching referral earnings:", e);
    return null;
  }
}

export async function getDrop(dropId: number, userAddress: string): Promise<Drop | null> {
  try {
    const result = await callReadOnlyFunction({
      network,
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: "get-drop",
      functionArgs: [uintCV(dropId)],
      senderAddress: userAddress,
    });
    
    const value = cvToValue(result);
    if (!value || !value.value) return null;
    
    const data = value.value;
    return {
      dropId,
      creator: data.creator.value,
      totalAmount: Number(data['total-amount'].value),
      amountPerClaim: Number(data['amount-per-claim'].value),
      maxClaims: Number(data['max-claims'].value),
      claimedCount: Number(data['claimed-count'].value),
      referralBonusPercent: Number(data['referral-bonus-percent'].value),
      expiryBlock: Number(data['expiry-block'].value),
      active: data.active.value,
    };
  } catch (e) {
    console.error("Error fetching drop:", e);
    return null;
  }
}

export async function getDropNonce(userAddress: string): Promise<number> {
  try {
    const result = await callReadOnlyFunction({
      network,
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: "get-drop-nonce",
      functionArgs: [],
      senderAddress: userAddress,
    });
    
    return Number(cvToValue(result).value);
  } catch (e) {
    console.error("Error fetching nonce:", e);
    return 0;
  }
}

export async function getClaimStatus(dropId: number, userAddress: string): Promise<ClaimStatus | null> {
  try {
    const result = await callReadOnlyFunction({
      network,
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: "get-claim-status",
      functionArgs: [uintCV(dropId), principalCV(userAddress)],
      senderAddress: userAddress,
    });
    
    const value = cvToValue(result);
    if (!value || !value.value) return null;
    
    const data = value.value;
    return {
      claimed: data.claimed.value,
      amount: Number(data.amount.value),
      claimedAtBlock: Number(data['claimed-at-block'].value),
      referrer: data.referrer.value ? data.referrer.value.value : null,
    };
  } catch (e) {
    console.error("Error fetching claim status:", e);
    return null;
  }
}
