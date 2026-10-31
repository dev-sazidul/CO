import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { AdminAnalytics } from '../../types';
import { CryptoIcon } from '../../components/CryptoIcon';
import {
  Users,
  CheckCircle2,
  Clock,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  ShieldAlert,
  Coins,
  RefreshCw,
  Scale
} from 'lucide-react';

export const AdminAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/settings/admin/analytics/')
      .then((res) => setData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="py-12 text-center text-slate-400">
        <RefreshCw className="w-8 h-8 mx-auto animate-spin mb-2 text-purple-400" />
        Loading administrative analytics...
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 text-xs font-semibold mb-2">
            Executive Administrative Control
          </div>
          <h1 className="text-3xl font-extrabold text-white">Platform Analytics & Metrics</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time insights across user accounts, virtual purchase verification, and ledger volume
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/purchases"
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/20 transition-all flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" /> Review Purchases ({data.pending_purchases})
          </Link>
          <Link
            to="/admin/balances"
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-all flex items-center gap-1.5"
          >
            <Scale className="w-4 h-4 text-purple-400" /> Balance Adjustment
          </Link>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-navy-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Registered Users</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-3xl font-extrabold font-mono text-white">{data.total_users}</p>
          <p className="text-[11px] text-slate-500">Active simulated accounts</p>
        </div>

        <div className="bg-navy-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Pending Purchases</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-3xl font-extrabold font-mono text-amber-400">{data.pending_purchases}</p>
          <p className="text-[11px] text-slate-500">Awaiting receipt verification</p>
        </div>

        <div className="bg-navy-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Verified Volume</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-extrabold font-mono text-emerald-400">
            ${data.total_approved_volume_usd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-slate-500">{data.approved_purchases} orders approved</p>
        </div>

        <div className="bg-navy-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Platform Virtual Holdings</span>
            <Coins className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-3xl font-extrabold font-mono text-purple-400">
            ${data.total_platform_virtual_usd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-slate-500">Across 15 virtual cryptos</p>
        </div>
      </div>

      {/* Asset Distribution Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Platform Asset Distribution</h3>
            <p className="text-xs text-slate-400">
              Breakdown of total simulated coins credited across all registered users
            </p>
          </div>
          <Link
            to="/admin/cryptos"
            className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1"
          >
            Configure Prices & Status <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-navy-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-navy-950/80 border-b border-slate-800 text-slate-400 uppercase font-semibold">
                <tr>
                  <th className="py-4 px-4">#</th>
                  <th className="py-4 px-4">Cryptocurrency</th>
                  <th className="py-4 px-4">Admin Price</th>
                  <th className="py-4 px-4">Total Virtual Held</th>
                  <th className="py-4 px-4">Total USD Valuation</th>
                  <th className="py-4 px-4 text-right">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
                {data.asset_distribution.map((item, idx) => (
                  <tr key={item.symbol} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-4 text-slate-500">{idx + 1}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <CryptoIcon symbol={item.symbol} size={28} />
                        <div>
                          <span className="font-bold text-white text-sm">{item.name}</span>
                          <span className="text-slate-400 text-xs ml-1 font-mono uppercase">{item.symbol}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-white text-sm">
                      ${parseFloat(item.price_usd).toLocaleString()}
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-200">
                      {item.total_held} {item.symbol}
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-emerald-400">
                      ${item.value_usd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <Link
                        to={`/admin/balances?crypto=${item.symbol}`}
                        className="px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 text-xs font-semibold transition-all inline-block"
                      >
                        Adjust Balances
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
