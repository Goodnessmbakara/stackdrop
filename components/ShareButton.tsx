'use client';

import { useState } from 'react';

interface ShareButtonProps {
  url: string;
  text: string;
}

export function ShareButton({ url, text }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const shareTwitter = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
    window.open(twitterUrl, '_blank');
  };

  const shareTelegram = () => {
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
    window.open(telegramUrl, '_blank');
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <button
          onClick={shareTwitter}
          className="flex-1 py-3 bg-[#1DA1F2] hover:bg-[#1a8cd8] rounded-xl font-bold text-white transition-colors"
        >
          Twitter
        </button>
        <button
          onClick={shareTelegram}
          className="flex-1 py-3 bg-[#0088cc] hover:bg-[#0077b5] rounded-xl font-bold text-white transition-colors"
        >
          Telegram
        </button>
      </div>
      <button
        onClick={copyToClipboard}
        className="w-full py-4 glass hover:bg-white/10 rounded-xl font-bold text-white transition-colors flex items-center justify-center gap-2"
      >
        {copied ? (
          <span className="text-green-400">Copied! ✓</span>
        ) : (
          <>
            <span>Copy Link</span>
          </>
        )}
      </button>
    </div>
  );
}
