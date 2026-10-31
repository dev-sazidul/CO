import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { CryptoPurchase, PurchaseStatus } from '../../types';
import { CryptoIcon } from '../../components/CryptoIcon';
import {
  Clock,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Search,
  Filter,
  FileText,
  X,
  CreditCard,
  ShieldCheck
} from 'lucide-react';

export const PurchaseHistory: React.FC = () => {
  const [purchases, setPurchases] = useState<CryptoPurchase[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);

  useEffect(() => {
    api.get('/purchases/')
      .then((res) => setPurchases(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = purchases.filter((p) => {
    const matchStatus = filterStatus === 'ALL' || p.status === filterStatus;
    const matchSearch =
      p.transaction_id.toLowerCase().includes(search.toLowerCase()) ||
      p.crypto_details?.name.toLowerCase().includes(search.toLowerCase()) ||
      p.crypto_details?.symbol.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const getStatusBadge = (status: PurchaseStatus) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold flex items-center gap-1 w-fit">
            <CheckCircle2 className="w-3.5 h-3.5" /> Approved
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-semibold flex items-center gap-1 w-fit">
            <XCircle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-semibold flex items-center gap-1 w-fit animate-pulse">
            <Clock className="w-3.5 h-3.5" /> Pending Verification
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Purchase History</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track status, operator reviews, and ledger credits for all your virtual purchases
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2">
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filterStatus === st
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-navy-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* SLA Banner */}
      <div className="bg-navy-900 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300 flex items-center gap-2">
        <Clock className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          <strong>Verification Notice:</strong> All payments are manually verified by compliance administrators within 24 hours. Once approved, virtual asset balances credit automatically.
        </span>
      </div>

      {/* Table */}
      <div className="bg-navy-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy-950/80 border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-4 px-4">Date & Ref</th>
                <th className="py-4 px-4">Virtual Asset</th>
                <th className="py-4 px-4">USD Paid</th>
                <th className="py-4 px-4">Method & Account</th>
                <th className="py-4 px-4">Transaction ID</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4">Receipt</th>
                <th className="py-4 px-4">Admin Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No purchases matching the criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-4">
                      <p className="font-bold text-white font-mono">{new Date(p.created_at).toLocaleDateString()}</p>
                      <p className="text-[10px] text-slate-500 font-mono">{new Date(p.created_at).toLocaleTimeString()}</p>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <CryptoIcon symbol={p.crypto_details?.symbol || 'BTC'} size={24} />
                        <div>
                          <p className="font-bold text-white">
                            {p.crypto_amount} {p.crypto_details?.symbol}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono">
                            @ ${parseFloat(p.exchange_rate).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-emerald-400">
                      ${p.usd_amount}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-semibold text-slate-200">{p.payment_method}</p>
                      <p className="text-[10px] text-slate-400 font-mono truncate max-w-[140px]">{p.payment_account_id}</p>
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-300 select-all">
                      {p.transaction_id}
                    </td>
                    <td className="py-4 px-4">
                      {getStatusBadge(p.status)}
                    </td>
                    <td className="py-4 px-4">
                      {p.receipt_image ? (
                        <button
                          onClick={() => setSelectedReceipt(p.receipt_image)}
                          className="px-2.5 py-1 rounded-lg bg-blue-600/15 hover:bg-blue-600/25 text-blue-300 border border-blue-500/20 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                        >
                          <FileText className="w-3 h-3" /> View
                        </button>
                      ) : (
                        <span className="text-slate-600 font-mono text-[11px]">N/A</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-slate-400 max-w-xs truncate text-[11px]">
                      {p.admin_note || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-navy-900 border border-slate-700 max-w-lg w-full rounded-2xl p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedReceipt(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-400" /> Payment Receipt Attachment
            </h3>
            <div className="rounded-xl overflow-hidden bg-black/50 border border-slate-800 max-h-[70vh] flex items-center justify-center">
              <img
                src={selectedReceipt}
                alt="Receipt"
                className="max-h-[65vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
