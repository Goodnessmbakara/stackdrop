'use client';

import { createAppKit } from '@reown/appkit/react';
import { StacksAdapter } from '@reown/appkit-adapter-stacks';
import { ReactNode } from 'react';

const projectId = process.env.NEXT_PUBLIC_REOWN_PROJECT_ID || '';

// Configure Stacks network
const stacksAdapter = new StacksAdapter({
  // Use testnet for development, switch to mainnet for production
  network: {
    name: 'testnet',
    chainId: 2147483648,
    url: 'https://api.testnet.hiro.so'
  }
});

// Create AppKit instance
const appKit = createAppKit({
  adapters: [stacksAdapter],
  projectId,
  features: {
    analytics: false,
    email: false,
    socials: []
  },
  themeMode: 'dark',
  themeVariables: {
    '--w3m-accent': '#ff6b35',
    '--w3m-border-radius-master': '8px'
  }
});

export function AppKitProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
