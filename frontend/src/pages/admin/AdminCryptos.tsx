import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Cryptocurrency } from '../../types';
import { CryptoIcon } from '../../components/CryptoIcon';
import {
  Coins,
  Edit,
  Save,
  X,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Power,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';

export const AdminCryptosPage: React.FC = () => {
  const [cryptos, setCryptos] = useState<Cryptocurrency[]>([]);
  const [editingCoin, setEditingCoin] = useState<Cryptocurrency | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchCryptos = () => {
    api.get('/cryptos/admin/all/')
      .then((res) => setCryptos(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCryptos();
  }, []);

  const handleEdit = (coin: Cryptocurrency) => {
    setEditingCoin({ ...coin });
    setMessage(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCoin) return;
    setSaving(true);
    try {
      const res = await api.patch(`/cryptos/admin/${editingCoin.id}/`, {
        price_usd: editingCoin.price_usd,
        change_24h: editingCoin.change_24h,
        high_24h: editingCoin.high_24h,
        low_24h: editingCoin.low_24h,
        volume_24h: editingCoin.volume_24h,
        is_buy_enabled: editingCoin.is_buy_enabled,
        is_active: editingCoin.is_active,
        description: editingCoin.description,
      });

      setCryptos(cryptos.map((c) => (c.id === editingCoin.id ? res.data : c)));
      setMessage(`Successfully updated ${editingCoin.symbol} pricing and status!`);
      setEditingCoin(null);
    } catch (err: any) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const toggleBuyEnabled = async (coin: Cryptocurrency) => {
    try {
      const res = await api.patch(`/cryptos/admin/${coin.id}/`, {
        is_buy_enabled: !coin.is_buy_enabled,
      });
      setCryptos(cryptos.map((c) => (c.id === coin.id ? res.data : c)));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Cryptocurrency Price & Market Control</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Live administrative price configuration for all 15 virtual platform assets
          </p>
        </div>

        <div className="px-3.5 py-1.5 rounded-xl bg-purple-500/10 text-purple-300 border border-purple-500/20 text-xs font-semibold flex items-center gap-1.5">
          <Coins className="w-4 h-4 text-purple-400" />
          <span>15 Supported Cryptos</span>
        </div>
      </div>

      {message && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Table */}
      <div className="bg-navy-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy-950/80 border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-4 px-4">#</th>
                <th className="py-4 px-4">Asset</th>
                <th className="py-4 px-4">Admin Price (USD)</th>
                <th className="py-4 px-4">24h Change</th>
                <th className="py-4 px-4">24h High / Low</th>
                <th className="py-4 px-4">Volume (24h)</th>
                <th className="py-4 px-4">Purchase Enabled</th>
                <th className="py-4 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
              {cryptos.map((coin, index) => {
                const isPos = parseFloat(coin.change_24h) >= 0;
                return (
                  <tr key={coin.symbol} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-4 text-slate-500">{index + 1}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <CryptoIcon symbol={coin.symbol} size={28} />
                        <div>
                          <span className="font-bold text-white text-sm">{coin.name}</span>
                          <span className="text-slate-400 ml-1.5 font-mono uppercase">{coin.symbol}</span>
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
                        className={`inline-flex items-center gap-0.5 font-semibold ${
                          isPos ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isPos ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                        {isPos ? '+' : ''}{coin.change_24h}%
                      </span>
                    </td>
                    <td className="py-4 px-4 font-mono text-[11px] text-slate-400">
                      ${parseFloat(coin.high_24h).toLocaleString()} / ${parseFloat(coin.low_24h).toLocaleString()}
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-300">{coin.volume_24h}</td>
                    <td className="py-4 px-4">
                      <button
                        onClick={() => toggleBuyEnabled(coin)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                          coin.is_buy_enabled
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        <Power className="w-3 h-3" />
                        {coin.is_buy_enabled ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => handleEdit(coin)}
                        className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 text-xs font-semibold inline-flex items-center gap-1 transition-all"
                      >
                        <Edit className="w-3.5 h-3.5" /> Edit Rate
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Crypto Modal */}
      {editingCoin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-navy-900 border border-slate-700 max-w-lg w-full rounded-3xl p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setEditingCoin(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <CryptoIcon symbol={editingCoin.symbol} size={36} />
              <div>
                <h3 className="text-lg font-bold text-white">Configure {editingCoin.name} ({editingCoin.symbol})</h3>
                <p className="text-xs text-slate-400">Update admin pricing and exchange metrics</p>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1.5">
                  Admin Price (USD) <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                  <input
                    type="number"
                    step="any"
                    required
                    value={editingCoin.price_usd}
                    onChange={(e) => setEditingCoin({ ...editingCoin, price_usd: e.target.value })}
                    className="w-full bg-navy-950 border border-slate-700 rounded-xl py-2.5 pl-8 pr-4 text-white font-mono text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">24h Change (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingCoin.change_24h}
                    onChange={(e) => setEditingCoin({ ...editingCoin, change_24h: e.target.value })}
                    className="w-full bg-navy-950 border border-slate-700 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">24h Volume</label>
                  <input
                    type="text"
                    value={editingCoin.volume_24h}
                    onChange={(e) => setEditingCoin({ ...editingCoin, volume_24h: e.target.value })}
                    className="w-full bg-navy-950 border border-slate-700 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">24h High (USD)</label>
                  <input
                    type="number"
                    step="any"
                    value={editingCoin.high_24h}
                    onChange={(e) => setEditingCoin({ ...editingCoin, high_24h: e.target.value })}
                    className="w-full bg-navy-950 border border-slate-700 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">24h Low (USD)</label>
                  <input
                    type="number"
                    step="any"
                    value={editingCoin.low_24h}
                    onChange={(e) => setEditingCoin({ ...editingCoin, low_24h: e.target.value })}
                    className="w-full bg-navy-950 border border-slate-700 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Asset Description</label>
                <textarea
                  rows={2}
                  value={editingCoin.description}
                  onChange={(e) => setEditingCoin({ ...editingCoin, description: e.target.value })}
                  className="w-full bg-navy-950 border border-slate-700 rounded-xl p-2.5 text-white resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingCoin(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-purple-600/30"
                >
                  <Save className="w-3.5 h-3.5" /> Save Price Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
