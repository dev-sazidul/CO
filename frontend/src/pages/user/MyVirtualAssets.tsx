import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CryptoIcon } from '../../components/CryptoIcon';
import { Wallet, CreditCard, RefreshCw, TrendingUp, TrendingDown, ArrowUpRight, Search } from 'lucide-react';

export const MyVirtualAssets: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [search, setSearch] = useState('');

  useEffect(() => {
    refreshUser();
  }, []);

  const balances = user?.virtual_balances || [];
  const totalValuation = user?.total_portfolio_usd || 0;

  const filtered = balances.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.symbol.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">My Virtual Assets</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Audited balances across all 15 virtual cryptocurrencies
          </p>
        </div>

        {/* Total portfolio pill */}
        <div className="p-4 rounded-2xl bg-navy-900 border border-slate-800 flex items-center gap-4">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400">Total Valuation</span>
            <p className="text-xl font-bold font-mono text-white">
              ${totalValuation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
            </p>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter your 15 assets..."
          className="w-full bg-navy-900 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
        />
      </div>

      {/* Assets Grid / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => {
          const hasBalance = parseFloat(item.balance) > 0;
          return (
            <div
              key={item.symbol}
              className={`p-5 rounded-2xl border transition-all space-y-4 ${
                hasBalance
                  ? 'bg-navy-900 border-slate-700/80 shadow-lg'
                  : 'bg-navy-900/60 border-slate-800/80 opacity-80 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CryptoIcon symbol={item.symbol} size={36} />
                  <div>
                    <h4 className="font-bold text-white text-sm">{item.name}</h4>
                    <span className="text-xs font-mono text-slate-400 uppercase">{item.symbol}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono text-slate-400">Rate</span>
                  <p className="text-xs font-mono font-bold text-slate-200">
                    ${parseFloat(item.price_usd).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Balance & Valuation Display */}
              <div className="p-3.5 rounded-xl bg-navy-950 border border-slate-800/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 font-semibold uppercase">Holding</span>
                  <p className="font-bold font-mono text-white text-sm">
                    {parseFloat(item.balance).toFixed(6)} {item.symbol}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase">USD Value</span>
                  <p className={`font-bold font-mono text-sm ${hasBalance ? 'text-emerald-400' : 'text-slate-400'}`}>
                    ${item.value_usd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
              </div>

              {/* Actions: Buy & Redeem */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to={`/dashboard/buy?coin=${item.symbol}`}
                  className="py-2 text-center rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/30 text-xs font-semibold flex items-center justify-center gap-1 transition-all"
                >
                  <CreditCard className="w-3.5 h-3.5" /> Buy More
                </Link>
                <Link
                  to={`/dashboard/redemptions?coin=${item.symbol}`}
                  className={`py-2 text-center rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all ${
                    hasBalance
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                      : 'bg-slate-900 text-slate-600 border border-slate-800 pointer-events-none'
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Redeem
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
