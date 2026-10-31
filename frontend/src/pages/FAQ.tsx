import React, { useState } from 'react';
import { ChevronDown, HelpCircle, ShieldAlert, CreditCard, Clock, RefreshCw } from 'lucide-react';

export const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'What are "Virtual Cryptocurrencies" on Payoneer Crypto US?',
      a: 'All cryptocurrencies displayed on our platform (BTC, ETH, USDT, BNB, XRP, USDC, SOL, TRX, HYPE, ZEC, DOGE, XMR, USDS, WBT, LEO) are simulated virtual digital assets. They are recorded in our secure database ledger and are not actual blockchain holdings. No actual cryptocurrency tokens or wallet keys are provided.',
      icon: ShieldAlert,
    },
    {
      q: 'What is the minimum purchase amount?',
      a: 'The minimum purchase amount on Payoneer Crypto US is $20.00 USD. You can enter any USD amount greater than or equal to $20.00, and our system will calculate the equivalent virtual cryptocurrency quantity based on current administrative pricing.',
      icon: CreditCard,
    },
    {
      q: 'How does the payment and verification process work?',
      a: 'After you select your virtual cryptocurrency and enter your USD amount, the platform displays the admin-configured payment details (e.g. Payoneer Account ID, ACH Routing, or settlement instructions). You complete the transfer via your external payment provider, upload the payment receipt/screenshot, and enter your Transaction Reference ID. Once submitted, our administrative team manually inspects and verifies the transaction within 24 hours.',
      icon: Clock,
    },
    {
      q: 'How long does payment approval take?',
      a: 'Your payment will be manually verified. Once approved by an administrator, your virtual asset balance will be credited within 24 hours. You can monitor the real-time status in your Purchase History dashboard.',
      icon: Clock,
    },
    {
      q: 'What is the Redemption Request System?',
      a: 'Users holding virtual cryptocurrency balances can submit redemption requests by selecting the cryptocurrency, specifying the USD or virtual amount, and entering their destination details and notes. All requests are subject to manual review by administration. Processing may take up to 48 hours.',
      icon: RefreshCw,
    },
    {
      q: 'Can I withdraw these assets to an external crypto wallet (e.g. MetaMask, Ledger)?',
      a: 'No. As clearly disclosed, all assets are simulated virtual holdings for portfolio management and virtual tracking. We do not promise or support direct blockchain withdrawals to decentralized wallets.',
      icon: ShieldAlert,
    },
    {
      q: 'How do you prevent duplicate balance credits?',
      a: 'Our backend utilizes atomic database locking and idempotent status transitions. Once a purchase is marked "APPROVED", its status is locked and duplicate approvals are strictly blocked by the system.',
      icon: HelpCircle,
    },
    {
      q: 'How can I contact platform support?',
      a: 'You can reach our dedicated support desk 24/7 via email at support@payoneercrypto.us, via phone at +1 (800) 492-8172, or through our Contact page form.',
      icon: HelpCircle,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
          Knowledge Base & Help Desk
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Frequently Asked Questions</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Everything you need to know about Payoneer Crypto US and our virtual asset platform.
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          const Icon = faq.icon;
          return (
            <div
              key={idx}
              className="bg-navy-900 border border-slate-800 rounded-2xl overflow-hidden transition-all shadow-md"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full text-left px-6 py-4.5 flex items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="font-semibold text-white text-sm">{faq.q}</span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                    isOpen ? 'rotate-180 text-blue-400' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/60 bg-navy-950/40">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
