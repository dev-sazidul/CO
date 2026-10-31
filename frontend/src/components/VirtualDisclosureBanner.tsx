import React, { useState } from 'react';
import { AlertTriangle, ShieldCheck, X, Info } from 'lucide-react';

export const VirtualDisclosureBanner: React.FC = () => {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div className="bg-gradient-to-r from-amber-500/10 via-indigo-950/40 to-blue-900/20 border-b border-amber-500/20 px-4 py-2.5 text-xs text-slate-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-amber-400 animate-pulse"></span>
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-medium text-amber-300">Regulatory & Virtual Asset Disclosure:</span>
            <span>
              All 15 cryptocurrencies on Payoneer Crypto US are simulated virtual portfolio assets, not real blockchain tokens.
            </span>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="text-blue-400 hover:text-blue-300 underline font-medium flex items-center gap-1 transition-colors ml-auto"
          >
            <Info className="w-3.5 h-3.5" /> Read Full Virtual Policy
          </button>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-navy-900 border border-slate-700 max-w-xl w-full rounded-2xl p-6 shadow-2xl relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Virtual Asset Disclosure & Guidelines</h3>
                <p className="text-xs text-slate-400">Payoneer Crypto US Educational & Virtual Platform</p>
              </div>
            </div>
            <div className="space-y-3 text-sm text-slate-300 leading-relaxed max-h-[60vh] overflow-y-auto pr-2">
              <p>
                <strong>1. Nature of Assets:</strong> All digital currencies offered on this platform (including BTC, ETH, USDT, BNB, XRP, USDC, SOL, TRX, HYPE, ZEC, DOGE, XMR, USDS, WBT, LEO) are <em>simulated virtual assets</em>. They do not constitute actual on-chain blockchain tokens or registered securities.
              </p>
              <p>
                <strong>2. Manual Verification Workflow:</strong> Purchases are conducted through manual USD payment transfers (via Payoneer, ACH/Wire, or institutional receiving accounts). Once you submit a receipt and external Transaction ID, an authorized administrator verifies the transfer within 24 hours and updates your virtual ledger balance.
              </p>
              <p>
                <strong>3. No Direct Blockchain Withdrawals:</strong> Since assets are maintained in a secure virtual ledger, no private key issuance or on-chain blockchain broadcast occurs. Redemption requests are subject to manual review by administration and take up to 48 hours for virtual settlement.
              </p>
              <p>
                <strong>4. Security & Compliance:</strong> All balance updates, purchases, and ledger movements are permanently stored with administrative audit logs to prevent duplicate credits and maintain portfolio integrity.
              </p>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-5 py-2 rounded-xl bg-brand-blue hover:bg-blue-600 text-white font-medium text-sm transition-all"
              >
                I Understand & Agree
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
