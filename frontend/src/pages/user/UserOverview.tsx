import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Cryptocurrency, CryptoPurchase, TransactionLedger } from '../../types';
import { CryptoIcon } from '../../components/CryptoIcon';
import {
  Wallet,
  ArrowUpRight,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertTriangle,
  History,
  TrendingUp,
  CreditCard,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

export const UserOverview: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [purchases, setPurchases] = useState<CryptoPurchase[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<TransactionLedger[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refreshUser();
    Promise.all([
      api.get('/purchases/'),
      api.get('/transactions/'),
    ])
      .then(([pRes, tRes]) => {
        setPurchases(pRes.data);
        setRecentTransactions(tRes.data.slice(0, 5));
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const pendingPurchases = purchases.filter((p) => p.status === 'PENDING');
  const approvedPurchases = purchases.filter((p) => p.status === 'APPROVED');
  const portfolioUsd = user?.total_portfolio_usd || 0;

  // Filter non-zero virtual balances
  const activeBalances = (user?.virtual_balances || []).filter(
    (b) => parseFloat(b.balance) > 0
  );

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-850 to-blue-950/40 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-blue-600/10 to-transparent pointer-events-none" />

        <div className="space-y-2 relative">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" /> Virtual Portfolio Ledger
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Welcome back, {user?.full_name?.split(' ')[0] || 'Member'}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Account ID: <span className="font-mono text-slate-300">{user?.id?.slice(0, 13)}...</span> • Verified Virtual Portfolio
          </p>
        </div>

        <div className="flex items-center gap-3 relative">
          <Link
            to="/dashboard/buy"
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/25 transition-all"
          >
            <CreditCard className="w-4 h-4" />
            Buy Virtual Crypto
          </Link>
          <Link
            to="/dashboard/redemptions"
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-all flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
            Redeem
          </Link>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Portfolio Value */}
        <div className="bg-navy-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Virtual Portfolio</span>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-bold font-mono text-white">
              ${portfolioUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Across 15 virtual currency assets</p>
          </div>
        </div>

        {/* Pending Purchases */}
        <div className="bg-navy-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Pending Purchases</span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-bold font-mono text-amber-400">
              {pendingPurchases.length}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Under 24h manual verification</p>
          </div>
        </div>

        {/* Approved Purchases */}
        <div className="bg-navy-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Approved Purchases</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-bold font-mono text-emerald-400">
              {approvedPurchases.length}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Permanently credited to ledger</p>
          </div>
        </div>

        {/* Available Virtual Coins */}
        <div className="bg-navy-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Active Asset Holdings</span>
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-bold font-mono text-purple-400">
              {activeBalances.length} / 15
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Assets with positive virtual balance</p>
          </div>
        </div>
      </div>

      {/* Main Grid: My Virtual Balances + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Individual Crypto Balances (8 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Your Virtual Holdings</h3>
              <p className="text-xs text-slate-400">Track balance in USD and token quantity</p>
            </div>
            <Link
              to="/dashboard/assets"
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
            >
              View All 15 Coins <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-navy-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="divide-y divide-slate-800/80">
              {(user?.virtual_balances || []).slice(0, 6).map((item) => (
                <div
                  key={item.symbol}
                  className="p-4 flex items-center justify-between hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <CryptoIcon symbol={item.symbol} size={32} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{item.name}</span>
                        <span className="text-[11px] font-mono text-slate-400 uppercase">{item.symbol}</span>
                      </div>
                      <p className="text-[11px] font-mono text-slate-400">
                        Price: ${parseFloat(item.price_usd).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-bold font-mono text-white text-sm">
                      {parseFloat(item.balance).toFixed(6)} {item.symbol}
                    </p>
                    <p className="text-[11px] font-mono text-emerald-400 font-semibold">
                      ${item.value_usd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Recent Transactions & Pending Orders (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Recent Activity</h3>
              <p className="text-xs text-slate-400">Ledger audit trail</p>
            </div>
            <Link
              to="/dashboard/transactions"
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
            >
              All Transactions <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-navy-900 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-xl">
            {recentTransactions.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                <History className="w-8 h-8 mx-auto mb-2 opacity-40" />
                No transactions recorded yet.
              </div>
            ) : (
              recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="p-3 rounded-xl bg-navy-950 border border-slate-800/80 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <CryptoIcon symbol={tx.crypto_details?.symbol || 'BTC'} size={24} />
                    <div>
                      <p className="font-semibold text-white">
                        {tx.transaction_type.replace('_', ' ')}
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono">
                        {new Date(tx.created_at).toLocaleDateString()} • {tx.reference_id || 'REF-N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <p className="font-bold text-white">
                      {tx.amount_crypto} {tx.crypto_details?.symbol}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      ${tx.amount_usd}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
