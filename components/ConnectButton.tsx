'use client';

export function ConnectButton() {
  return (
    <button
      onClick={() => {
        // @ts-ignore - AppKit modal is globally available
        if (typeof window !== 'undefined' && window.modal) {
          window.modal.open();
        }
      }}
      className="px-6 py-3 bg-gradient-to-r from-primary to-accent rounded-lg font-semibold hover:glow transition-all"
    >
      Connect Wallet
    </button>
  );
}
