import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Cryptocurrency } from '../types';
import { CryptoIcon } from '../components/CryptoIcon';
import { Search, TrendingUp, TrendingDown, ArrowUpRight, ShieldCheck, Filter } from 'lucide-react';

export const CryptoMarkets: React.FC = () => {
  const [cryptos, setCryptos] = useState<Cryptocurrency[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/cryptos/')
      .then((res) => setCryptos(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = cryptos.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.symbol.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> 15 Virtual Asset Directory
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Crypto Markets</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time simulated market quotes and virtual asset performance tracking.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search symbol or name (e.g. BTC)..."
            className="w-full bg-navy-900 border border-slate-700/80 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>
      </div>

      {/* Markets Table */}
      <div className="bg-navy-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy-950/80 border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-4 px-4">#</th>
                <th className="py-4 px-4">Asset</th>
                <th className="py-4 px-4">Price (USD)</th>
                <th className="py-4 px-4">24h Change</th>
                <th className="py-4 px-4">24h High / Low</th>
                <th className="py-4 px-4">24h Volume</th>
                <th className="py-4 px-4">Market Cap</th>
                <th className="py-4 px-4 text-right">Trade Virtual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
              {filtered.map((coin, index) => {
                const isPos = parseFloat(coin.change_24h) >= 0;
                return (
                  <tr key={coin.symbol} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-4 text-slate-500">{index + 1}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <CryptoIcon symbol={coin.symbol} size={32} />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-white text-sm">{coin.name}</span>
                            <span className="text-slate-400 text-xs uppercase font-mono">
                              {coin.symbol}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 max-w-xs truncate">{coin.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-white text-sm">
                      ${parseFloat(coin.price_usd).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: parseFloat(coin.price_usd) < 1 ? 4 : 2,
                      })}
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1 font-bold text-xs px-2.5 py-1 rounded-lg ${
                          isPos
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {isPos ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                        {isPos ? '+' : ''}{coin.change_24h}%
                      </span>
                    </td>
                    <td className="py-4 px-4 font-mono text-[11px] text-slate-400">
                      <div>H: ${parseFloat(coin.high_24h).toLocaleString()}</div>
                      <div>L: ${parseFloat(coin.low_24h).toLocaleString()}</div>
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-300">{coin.volume_24h}</td>
                    <td className="py-4 px-4 font-mono text-slate-300">{coin.market_cap}</td>
                    <td className="py-4 px-4 text-right">
                      <Link
                        to={`/dashboard/buy?coin=${coin.symbol}`}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-md shadow-blue-600/20 transition-all inline-flex items-center gap-1"
                      >
                        Buy {coin.symbol}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
