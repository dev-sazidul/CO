import React from 'react';
import { ShieldAlert, FileText, CheckCircle2 } from 'lucide-react';

export const TermsAndPrivacy: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-3 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold">
          <FileText className="w-3.5 h-3.5" /> Legal Agreements & Disclosures
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Terms of Service & Privacy Policy</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Last revised: October 31, 2026 • Payoneer Crypto US Operations
        </p>
      </div>

      {/* Critical Virtual Asset Banner */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
          <ShieldAlert className="w-5 h-5" />
          MANDATORY VIRTUAL ASSET DISCLOSURE
        </div>
        <p className="text-xs text-amber-200/90 leading-relaxed">
          ALL DIGITAL ASSETS (BTC, ETH, USDT, BNB, XRP, USDC, SOL, TRX, HYPE, ZEC, DOGE, XMR, USDS, WBT, LEO) ON PAYONEER CRYPTO US ARE SIMULATED VIRTUAL CURRENCY BALANCES. NO REAL BLOCKCHAIN TOKENS, ON-CHAIN CUSTODY, DIRECT SMART CONTRACT EXECUTIONS, OR CRYPTOCURRENCY WITHDRAWALS ARE PROVIDED. ALL PLATFORM BALANCES ARE STRICTLY MAINTAINED WITHIN OUR PROPRIETARY INTERNAL SIMULATION DATABASE.
        </p>
      </div>

      {/* Terms Sections */}
      <div className="bg-navy-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-8 text-xs sm:text-sm text-slate-300 leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            1. Acceptance of Terms
          </h2>
          <p>
            By creating an account, depositing fiat funds via Payoneer, ACH, or designated payment methods, or interacting with Payoneer Crypto US, you explicitly affirm that you understand and agree to these Terms of Service. If you do not agree, do not use the platform.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            2. Nature of Virtual Purchases & Pricing
          </h2>
          <p>
            Cryptocurrency prices displayed on Payoneer Crypto US are established and managed by platform administration. When you submit a purchase request with a minimum of $20.00 USD, you are acquiring virtual units corresponding to our administrative rate. The transaction is verified manually upon inspection of your external payment receipt and Transaction ID.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            3. Verification SLA & Duplicate Prevention
          </h2>
          <p>
            Payments are manually verified by compliance administrators within 24 hours. Our backend enforces idempotent transaction controls. Once an administrator approves a purchase request, the virtual asset balance is credited once and duplicate credits are strictly prevented. In the event of fraudulent, forged, or unverified payment slips, the request is marked Rejected with operator notes.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            4. Redemption Requests
          </h2>
          <p>
            Users may submit redemption requests against their available virtual cryptocurrency balances. All redemptions are subject to manual administrative review and take up to 48 hours for review. Virtual balances held during pending redemption are restored in the event of rejection.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            5. Privacy Policy & Data Collection
          </h2>
          <p>
            We collect personal information necessary to deliver and verify your transactions: full legal name, email address, telephone number, payment receipts, and IP addresses. We never sell, lease, or monetize user data. All data is securely stored and encrypted in compliance with US data protection standards.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            6. Governing Law & Contact
          </h2>
          <p>
            These terms are governed by the laws of the State of New York, United States. Any inquiries or legal correspondences may be directed to legal@payoneercrypto.us or 150 5th Avenue, Suite 1100, New York, NY 10011.
          </p>
        </section>
      </div>
    </div>
  );
};
