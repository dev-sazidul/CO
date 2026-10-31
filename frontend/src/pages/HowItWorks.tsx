import React from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  CreditCard,
  UploadCloud,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      num: '01',
      title: 'Select From 15 Virtual Cryptos',
      desc: 'Browse our curated catalog of 15 virtual assets (BTC, ETH, USDT, BNB, XRP, USDC, SOL, TRX, HYPE, ZEC, DOGE, XMR, USDS, WBT, LEO). Input your desired USD amount (minimum $20.00).',
      detail: 'Our platform automatically locks the real-time administrator-configured price and calculates the exact virtual token quantity.',
      icon: Layers,
    },
    {
      num: '02',
      title: 'Review Dynamic Payment Instructions',
      desc: 'The platform generates explicit payment details configured by platform administration (e.g. Payoneer Direct Account ID, ACH Routing & Account Number, or settlement instructions).',
      detail: 'Payment details load live from backend administrative settings to ensure zero transaction errors.',
      icon: CreditCard,
    },
    {
      num: '03',
      title: 'Transfer Externally & Upload Receipt',
      desc: 'Send the USD payment through your Payoneer balance or domestic bank transfer. Save the transfer confirmation or screenshot.',
      detail: 'Attach the receipt image and input your external Transaction ID / Reference in the purchase submission form.',
      icon: UploadCloud,
    },
    {
      num: '04',
      title: '24-Hour Administrator Verification',
      desc: 'Your purchase request enters "Pending Verification" status. Platform compliance officers manually audit the incoming transfer.',
      detail: 'Our duplicate prevention system safeguards the transaction, ensuring each payment is verified exactly once.',
      icon: Clock,
    },
    {
      num: '05',
      title: 'Virtual Asset Portfolio Credited',
      desc: 'Once approved, your virtual asset balance is credited instantly to your account. You receive an in-app notification and an immutable entry is added to your transaction ledger.',
      detail: 'Monitor your portfolio holdings, calculate simulated yields, or submit redemption requests anytime.',
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
          User Guide & Procedures
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">How Payoneer Crypto US Works</h1>
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          Discover how our manual payment verification model powers a secure, transparent virtual cryptocurrency portfolio management experience.
        </p>
      </div>

      {/* Steps List */}
      <div className="space-y-6">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div
              key={step.num}
              className="bg-navy-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center gap-6 hover:border-slate-700 transition-all shadow-xl"
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-xl shrink-0 shadow-lg shadow-blue-500/20">
                {step.num}
              </div>
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-blue-400" />
                  <h3 className="text-lg font-bold text-white">{step.title}</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{step.desc}</p>
                <p className="text-xs text-slate-500 font-medium">{step.detail}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Disclosure Box */}
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-6 text-xs text-amber-200/90 space-y-2">
        <div className="flex items-center gap-2 font-bold text-amber-400 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          Virtual Platform Disclaimer
        </div>
        <p>
          Payoneer Crypto US provides simulated portfolio tracking. All tokens are virtual assets recorded in our proprietary database ledger. No on-chain cryptocurrency custody, private key holding, or automated blockchain bridging is provided.
        </p>
      </div>

      {/* CTA Box */}
      <div className="text-center pt-4">
        <Link
          to="/dashboard/buy"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-xl shadow-blue-600/30 transition-all"
        >
          Start Your First Virtual Purchase <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
