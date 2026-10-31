import React from 'react';

interface CryptoIconProps {
  symbol: string;
  size?: number;
  className?: string;
}

export const CryptoIcon: React.FC<CryptoIconProps> = ({ symbol, size = 32, className = '' }) => {
  const sym = symbol ? symbol.toUpperCase() : 'BTC';

  // SVG representation for the 15 virtual coins
  switch (sym) {
    case 'BTC':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#F7931A" />
          <path
            d="M22.5 13.5c.3-2-1.2-3.1-3.3-3.8l.7-2.7-1.7-.4-.7 2.6c-.4-.1-.9-.2-1.4-.3l.7-2.6-1.7-.4-.7 2.7c-.4-.1-.7-.2-1.1-.3l-2.3-.6-.5 1.8s1.2.3 1.2.3c.7.2.8.6.8.9l-.8 3.2c.1 0 .1 0 .2.1l-.2-.1-1.1 4.5c-.1.2-.3.6-.8.4 0 0-1.2-.3-1.2-.3l-.8 2 2.2.5c.4.1.8.2 1.2.3l-.7 2.8 1.7.4.7-2.7c.5.1.9.2 1.4.3l-.7 2.7 1.7.4.7-2.8c2.9.5 5.1.3 6-2.3.7-2.1 0-3.3-1.5-4.1 1.1-.3 1.9-1 2.1-2.6zm-3.8 5.7c-.5 2.1-4.1 1-5.3.7l.9-3.8c1.2.3 5 .9 4.4 3.1zm.5-5.8c-.5 1.9-3.5.9-4.5.7l.9-3.4c1 .3 4.2.8 3.6 2.7z"
            fill="white"
          />
        </svg>
      );

    case 'ETH':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#627EEA" />
          <path d="M16 4l-.2.8v15.6l.2.2 7.2-4.3L16 4z" fill="#C0CBF6" fillOpacity=".8" />
          <path d="M16 4L8.8 16.3 16 20.6V4z" fill="white" />
          <path d="M16 22l-.1.2v5.6l.1.2 7.3-10.1L16 22z" fill="#C0CBF6" fillOpacity=".8" />
          <path d="M16 28v-6l-7.2-4.1L16 28z" fill="white" />
          <path d="M16 19.3l7.2-4.3L16 12v7.3z" fill="#8197EE" />
          <path d="M8.8 15l7.2 4.3V12L8.8 15z" fill="#C0CBF6" />
        </svg>
      );

    case 'USDT':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#26A17B" />
          <path
            d="M17.9 15.6v-.1c-.1 0-.7.1-1.9.1-1 0-1.7 0-1.9-.1v.1c-3.7-.2-6.5-.9-6.5-1.8 0-.9 2.8-1.7 6.5-1.9v2.6c.3 0 1 .1 1.9.1.9 0 1.6-.1 1.9-.1v-2.6c3.7.2 6.5.9 6.5 1.9 0 .9-2.8 1.6-6.5 1.8zm0-3.3v-2h4.5V8H9.6v2.3h4.5v2c-4.2.2-7.4 1.1-7.4 2.2 0 1.1 3.2 2 7.4 2.2V24h3.8v-7.3c4.2-.2 7.4-1.1 7.4-2.2 0-1.1-3.2-2-7.4-2.2z"
            fill="white"
          />
        </svg>
      );

    case 'BNB':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#F3BA2F" />
          <path
            d="M16 6.5l3.2 3.2-5.4 5.4-3.2-3.2L16 6.5zm-5.4 7.6l3.2 3.2-3.2 3.2-3.2-3.2 3.2-3.2zm10.8 0l3.2 3.2-3.2 3.2-3.2-3.2 3.2-3.2zM16 21.3l5.4-5.4 3.2 3.2-8.6 8.6-8.6-8.6 3.2-3.2 5.4 5.4zm0-6.4l2.1 2.1-2.1 2.1-2.1-2.1 2.1-2.1z"
            fill="white"
          />
        </svg>
      );

    case 'XRP':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#23292F" />
          <path
            d="M24.2 8h2.3l-5.6 5.5c-2.7 2.7-7.2 2.7-9.9 0L5.4 8h2.4l4.4 4.3c1.5 1.5 4 1.5 5.5 0L24.2 8zm-16.4 16H5.5l5.6-5.5c2.7-2.7 7.2-2.7 9.9 0l5.6 5.5h-2.4l-4.4-4.3c-1.5-1.5-4-1.5-5.5 0L7.8 24z"
            fill="white"
          />
        </svg>
      );

    case 'USDC':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#2775CA" />
          <path
            d="M16 6C10.5 6 6 10.5 6 16s4.5 10 10 10 10-4.5 10-10S21.5 6 16 6zm0 18c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8zm1-13h-2v2.1c-1.5.2-2.7 1.2-2.7 2.6 0 1.6 1.3 2.3 3.2 2.7 1.3.3 1.8.6 1.8 1.3 0 .7-.6 1.2-1.7 1.2-1.1 0-1.8-.4-2.1-1.1l-1.6.7c.5 1.2 1.6 2 3.1 2.2V24h2v-2.1c1.6-.3 2.8-1.3 2.8-2.8 0-1.5-1.1-2.4-3.1-2.8-1.4-.3-1.9-.7-1.9-1.2 0-.6.5-1.1 1.5-1.1 1 0 1.6.4 1.8.9l1.6-.7c-.4-1-1.3-1.8-2.6-2V11z"
            fill="white"
          />
        </svg>
      );

    case 'SOL':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#14F195" />
          <path
            d="M7 21.6l2.3-2.3c.4-.4.9-.6 1.5-.6h13.4c.6 0 .9.7.5 1.1l-2.3 2.3c-.4.4-.9.6-1.5.6H7.5c-.6 0-.9-.7-.5-1.1zm0-6.6l2.3-2.3c.4-.4.9-.6 1.5-.6h13.4c.6 0 .9.7.5 1.1L22.4 15.5c-.4.4-.9.6-1.5.6H7.5c-.6 0-.9-.7-.5-1.1zm17.2-5.4L21.9 12c-.4.4-.9.6-1.5.6H7c-.6 0-.9-.7-.5-1.1l2.3-2.3c.4-.4.9-.6 1.5-.6h13.4c.6 0 .9.7.5 1z"
            fill="#030816"
          />
        </svg>
      );

    case 'TRX':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#FF0013" />
          <path d="M6 7l19.5 5.5L16 26.5 6 7zm16.5 5.2L8.5 8.7l5.8 14.5 8.2-11z" fill="white" />
        </svg>
      );

    case 'HYPE':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#50E3C2" />
          <path
            d="M8 8h3v6h10V8h3v16h-3v-7H11v7H8V8z"
            fill="#071520"
          />
        </svg>
      );

    case 'ZEC':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#F4B240" />
          <path
            d="M17 7v3h4v3.5l-6 6.5h6v3h-4v3h-2v-3h-4v-3.5l6-6.5h-6V10h4V7h2z"
            fill="#23292F"
          />
        </svg>
      );

    case 'DOGE':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#C2A633" />
          <path
            d="M11 8h5.8c4.2 0 7.2 2.8 7.2 8s-3 8-7.2 8H11V8zm4 3.2v3.3h5.4v1.8H15v4.5h1.8c2.4 0 4.2-1.5 4.2-4.5s-1.8-4.5-4.2-4.5H15z"
            fill="white"
          />
        </svg>
      );

    case 'XMR':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#FF6600" />
          <path
            d="M16 6a10 10 0 0 0-9.8 8h3.3c.7-4 4.3-6.8 8.5-6.8 4.2 0 7.8 2.8 8.5 6.8h3.3A10 10 0 0 0 16 6zm-7 10v4h3v-4H9zm11 0v4h3v-4h-3zm-6-2l-3 4h6l-3-4z"
            fill="white"
          />
        </svg>
      );

    case 'USDS':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#1B75BC" />
          <circle cx="16" cy="16" r="10" stroke="white" strokeWidth="2.5" fill="none" />
          <path d="M12 16h8M16 12v8" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'WBT':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#FF8D00" />
          <path
            d="M8 9l3.5 12 3-8 3 8 3.5-12h2.5l-4.5 14h-3l-3-8-3 8h-3L6 9h2z"
            fill="white"
          />
        </svg>
      );

    case 'LEO':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#E08238" />
          <path
            d="M10 8h3v12h7v3H10V8zm9 0h3v9h-3V8z"
            fill="white"
          />
        </svg>
      );

    default:
      return (
        <div
          style={{ width: size, height: size }}
          className={`rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-xs ${className}`}
        >
          {sym.slice(0, 3)}
        </div>
      );
  }
};
