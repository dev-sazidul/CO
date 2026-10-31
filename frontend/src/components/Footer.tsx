import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Mail, Phone, MapPin, ExternalLink, AlertCircle } from 'lucide-react';

export const Footer: React.FC = () => {
  const supportedCoins = [
    'BTC', 'ETH', 'USDT', 'BNB', 'XRP',
    'USDC', 'SOL', 'TRX', 'HYPE', 'ZEC',
    'DOGE', 'XMR', 'USDS', 'WBT', 'LEO'
  ];

  return (
    <footer className="bg-navy-950 border-t border-slate-800 text-slate-400 text-sm">
      {/* Disclaimer Box in Footer */}
      <div className="border-b border-slate-800/80 bg-navy-900/40 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center gap-4 text-xs leading-relaxed text-slate-400">
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="font-semibold text-slate-200">Regulatory Disclaimer: </span>
            Payoneer Crypto US provides simulated virtual cryptocurrency tracking, educational portfolio management, and manual fiat-to-virtual asset acquisition. All 15 assets displayed (BTC, ETH, USDT, BNB, XRP, USDC, SOL, TRX, HYPE, ZEC, DOGE, XMR, USDS, WBT, LEO) are simulated ledger balances and not on-chain blockchain holdings. No actual blockchain transactions, cold storage custody, or third-party cryptocurrency transfers are conducted.
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center font-bold text-white text-lg">
                P
              </div>
              <span className="text-xl font-extrabold text-white">Payoneer Crypto US</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400 max-w-sm">
              The premier virtual cryptocurrency portfolio platform. Experience transparent pricing, institutional ledger auditing, and seamless manual payment settlement.
            </p>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <Mail className="w-4 h-4 text-blue-400" /> support@payoneercrypto.us
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Phone className="w-4 h-4 text-blue-400" /> +1 (800) 492-8172
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <MapPin className="w-4 h-4 text-blue-400" /> 150 5th Avenue, Suite 1100, New York, NY 10011
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/markets" className="hover:text-white transition-colors">15 Crypto Markets</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
              <li><Link to="/dashboard/buy" className="hover:text-white transition-colors">Buy Virtual Crypto</Link></li>
              <li><Link to="/dashboard" className="hover:text-white transition-colors">Portfolio Overview</Link></li>
              <li><Link to="/dashboard/redemptions" className="hover:text-white transition-colors">Redemption System</Link></li>
            </ul>
          </div>

          {/* Company & Support */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">Company</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">Help & FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Support</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Supported Assets */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">Supported Assets (15)</h4>
            <div className="flex flex-wrap gap-1.5">
              {supportedCoins.map((coin) => (
                <span
                  key={coin}
                  className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700/60 text-[11px] font-mono text-slate-300"
                >
                  {coin}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© 2026 Payoneer Crypto US LLC. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Privacy</Link>
            <Link to="/faq" className="hover:text-white transition-colors">Disclosures</Link>
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Systems Operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
