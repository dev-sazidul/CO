import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { TransactionLedger, TransactionType } from '../../types';
import { CryptoIcon } from '../../components/CryptoIcon';
import { FileText, Search, ShieldCheck, Scale, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

export const AdminTransactionsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<TransactionLedger[]>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/transactions/admin/all/')
      .then((res) => setTransactions(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = transactions.filter((tx) => {
    const matchType = typeFilter === 'ALL' || tx.transaction_type === typeFilter;
    const s = search.toLowerCase();
    const matchSearch =
      tx.reference_id.toLowerCase().includes(s) ||
      tx.user_email?.toLowerCase().includes(s) ||
      tx.description.toLowerCase().includes(s);
    return matchType && matchSearch;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Platform Master Transaction Ledger</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Global audit records of all purchases, redemptions, manual credits, and debits
          </p>
        </div>

        {/* Filter Types */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {['ALL', 'PURCHASE', 'MANUAL_CREDIT', 'MANUAL_DEBIT', 'REDEMPTION'].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                typeFilter === t
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-navy-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {t.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by reference, user email, details..."
          className="w-full bg-navy-900 border border-slate-700/80 rounded-xl py-2 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
        />
      </div>

      {/* Ledger Table */}
      <div className="bg-navy-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy-950/80 border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-4 px-4">Timestamp</th>
                <th className="py-4 px-4">User</th>
                <th className="py-4 px-4">Type</th>
                <th className="py-4 px-4">Asset</th>
                <th className="py-4 px-4">Amount</th>
                <th className="py-4 px-4">USD Value</th>
                <th className="py-4 px-4">Before / After Balance</th>
                <th className="py-4 px-4">Reference</th>
                <th className="py-4 px-4">Operator / Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    No ledger transactions found.
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-4">
                      <p className="font-bold text-white font-mono">{new Date(tx.created_at).toLocaleDateString()}</p>
                      <p className="text-[10px] text-slate-500 font-mono">{new Date(tx.created_at).toLocaleTimeString()}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-white">{tx.user_name}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{tx.user_email}</p>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-slate-800 font-semibold text-[11px]">
                        {tx.transaction_type}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1.5">
                        <CryptoIcon symbol={tx.crypto_details?.symbol || 'BTC'} size={18} />
                        <span className="font-bold text-white">{tx.crypto_details?.symbol}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-white">
                      {tx.amount_crypto}
                    </td>
                    <td className="py-4 px-4 font-mono text-emerald-400 font-bold">
                      ${tx.amount_usd}
                    </td>
                    <td className="py-4 px-4 font-mono text-[11px]">
                      <span className="text-slate-400">{tx.balance_before}</span> → <span className="text-white font-bold">{tx.balance_after}</span>
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-300 select-all">
                      {tx.reference_id || '—'}
                    </td>
                    <td className="py-4 px-4 text-slate-400 text-[11px] max-w-xs truncate">
                      {tx.description} {tx.admin_note ? `[${tx.admin_note}]` : ''}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
