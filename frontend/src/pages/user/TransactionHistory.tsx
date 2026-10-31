import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { TransactionLedger, TransactionType } from '../../types';
import { CryptoIcon } from '../../components/CryptoIcon';
import { History, Search, Filter, ShieldCheck, ArrowDownLeft, ArrowUpRight, Scale } from 'lucide-react';

export const TransactionHistory: React.FC = () => {
  const [transactions, setTransactions] = useState<TransactionLedger[]>([]);
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/transactions/')
      .then((res) => setTransactions(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = transactions.filter((tx) => {
    const matchType = typeFilter === 'ALL' || tx.transaction_type === typeFilter;
    const matchSearch =
      tx.reference_id.toLowerCase().includes(search.toLowerCase()) ||
      tx.description.toLowerCase().includes(search.toLowerCase()) ||
      tx.crypto_details?.symbol.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  const getTypeBadge = (type: TransactionType) => {
    switch (type) {
      case 'PURCHASE':
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[11px] font-semibold flex items-center gap-1 w-fit">
            <ArrowDownLeft className="w-3 h-3 text-emerald-400" /> Virtual Purchase
          </span>
        );
      case 'MANUAL_CREDIT':
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold flex items-center gap-1 w-fit">
            <Scale className="w-3 h-3" /> Admin Credit
          </span>
        );
      case 'MANUAL_DEBIT':
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[11px] font-semibold flex items-center gap-1 w-fit">
            <Scale className="w-3 h-3" /> Admin Debit
          </span>
        );
      case 'REDEMPTION':
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[11px] font-semibold flex items-center gap-1 w-fit">
            <ArrowUpRight className="w-3 h-3 text-purple-400" /> Redemption
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-slate-500/10 text-slate-400 border border-slate-500/20 text-[11px] font-semibold flex items-center gap-1 w-fit">
            System Adjustment
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Transaction Ledger</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Complete cryptographic audit trail of all virtual balance additions, deductions, and purchases
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {['ALL', 'PURCHASE', 'MANUAL_CREDIT', 'MANUAL_DEBIT', 'REDEMPTION'].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                typeFilter === t
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-navy-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {t.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Banner */}
      <div className="bg-navy-900 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>
          <strong>Audit Assurance:</strong> All modifications to your 15 virtual cryptocurrency balances are stored with immutable before & after balance proofs.
        </span>
      </div>

      {/* Ledger Table */}
      <div className="bg-navy-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy-950/80 border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-4 px-4">Date / Time</th>
                <th className="py-4 px-4">Type</th>
                <th className="py-4 px-4">Asset</th>
                <th className="py-4 px-4">Amount</th>
                <th className="py-4 px-4">USD Value</th>
                <th className="py-4 px-4">Balance Before</th>
                <th className="py-4 px-4">Balance After</th>
                <th className="py-4 px-4">Reference ID</th>
                <th className="py-4 px-4">Details & Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    No ledger transactions matching the selected filters.
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-4">
                      <p className="font-bold text-white font-mono">{new Date(tx.created_at).toLocaleDateString()}</p>
                      <p className="text-[10px] text-slate-500 font-mono">{new Date(tx.created_at).toLocaleTimeString()}</p>
                    </td>
                    <td className="py-4 px-4">{getTypeBadge(tx.transaction_type)}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <CryptoIcon symbol={tx.crypto_details?.symbol || 'BTC'} size={20} />
                        <span className="font-bold text-white">{tx.crypto_details?.symbol}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-white">
                      {tx.amount_crypto}
                    </td>
                    <td className="py-4 px-4 font-mono text-emerald-400 font-bold">
                      ${tx.amount_usd}
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-400">
                      {tx.balance_before}
                    </td>
                    <td className="py-4 px-4 font-mono text-white font-bold">
                      {tx.balance_after}
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-400 select-all">
                      {tx.reference_id || '—'}
                    </td>
                    <td className="py-4 px-4 text-slate-400 text-[11px] max-w-xs truncate">
                      {tx.description} {tx.admin_note ? `[Admin: ${tx.admin_note}]` : ''}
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
