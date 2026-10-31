import React from 'react';
import { ShieldCheck, Target, Users, Award, Building, Lock } from 'lucide-react';

export const AboutUs: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Intro */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
          Our Mission & Heritage
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white">
          About Payoneer Crypto US
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Founded to bridge traditional institutional payment rails with modern digital asset simulation, Payoneer Crypto US delivers a risk-free, highly transparent virtual cryptocurrency experience.
        </p>
      </div>

      {/* Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-navy-900 border border-slate-800 p-8 rounded-3xl space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Controlled Simulation</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            By maintaining a strict 15-asset virtual portfolio system, users enjoy accurate market exposure without exposing themselves to blockchain smart contract hacks, bridge exploits, or volatile gas fees.
          </p>
        </div>

        <div className="bg-navy-900 border border-slate-800 p-8 rounded-3xl space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Manual Verification Protocol</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Every transaction is scrutinized by human compliance operators. Payment receipts, external transaction IDs, and ledger balances are reconciled manually within 24 hours.
          </p>
        </div>

        <div className="bg-navy-900 border border-slate-800 p-8 rounded-3xl space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Complete Ledger Auditing</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            All balance modifications, credits, deductions, and redemption requests create permanent, non-repudiable audit logs accessible to both users and system administrators.
          </p>
        </div>
      </div>

      {/* Virtual Asset Transparency Statement */}
      <div className="bg-navy-900 border border-slate-800 rounded-3xl p-8 sm:p-12 space-y-4">
        <h2 className="text-2xl font-bold text-white">Institutional Transparency Commitment</h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Payoneer Crypto US operates under a transparent virtual simulation mandate. We do not represent ourselves as an automated on-chain decentralized exchange or a licensed cryptocurrency custodian. All digital currencies listed (BTC, ETH, USDT, BNB, XRP, USDC, SOL, TRX, HYPE, ZEC, DOGE, XMR, USDS, WBT, LEO) are virtual simulated balances designed for high-precision portfolio accounting.
        </p>
      </div>

      {/* Leadership / Headquarters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
        <div className="bg-navy-950 border border-slate-800/80 p-6 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <Building className="w-4 h-4 text-blue-400" /> Executive Headquarters
          </div>
          <p className="text-slate-400">
            150 5th Avenue, Suite 1100, New York, NY 10011, United States
          </p>
          <p className="text-slate-500">Corporate Registry: US Operations Division #8849-NY</p>
        </div>

        <div className="bg-navy-950 border border-slate-800/80 p-6 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <Award className="w-4 h-4 text-purple-400" /> Operational Compliance
          </div>
          <p className="text-slate-400">
            In compliance with simulated asset disclosure guidelines and dual-operator verification standards.
          </p>
          <p className="text-slate-500">Inquiries: compliance@payoneercrypto.us</p>
        </div>
      </div>
    </div>
  );
};
