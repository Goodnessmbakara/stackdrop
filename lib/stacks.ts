import { StacksMainnet, StacksTestnet } from "@stacks/network";

// Network configuration
export const network =
  process.env.NEXT_PUBLIC_NETWORK === "mainnet"
    ? new StacksMainnet()
    : new StacksTestnet();

// Contract details
export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS?.split(".")[0] || "";
export const CONTRACT_NAME = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS?.split(".")[1] || "stackdrop";

// Explorer URLs
export function getExplorerUrl(txId: string) {
  const chain = process.env.NEXT_PUBLIC_NETWORK === "mainnet" ? "mainnet" : "testnet";
  return `https://explorer.hiro.so/txid/${txId}?chain=${chain}`;
}

export function getAddressExplorerUrl(address: string) {
  const chain = process.env.NEXT_PUBLIC_NETWORK === "mainnet" ? "mainnet" : "testnet";
  return `https://explorer.hiro.so/address/${address}?chain=${chain}`;
}

// Validation helpers
export function validateStacksAddress(address: string): boolean {
  // Basic regex validation for Stacks addresses (mainnet or testnet)
  return /^[SM][A-Z0-9]{38,39}$/.test(address);
}

// Formatting helpers
export function truncateAddress(address: string) {
  if (!address) return "";
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

export function microStxToStx(microStx: number | string): string {
  const val = typeof microStx === "string" ? parseInt(microStx) : microStx;
  return (val / 1000000).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 6,
  });
}

export function stxToMicroStx(stx: number): number {
  return Math.floor(stx * 1000000);
}
