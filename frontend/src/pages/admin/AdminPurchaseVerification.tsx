import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { CryptoPurchase, PurchaseStatus } from '../../types';
import { CryptoIcon } from '../../components/CryptoIcon';
import {
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  X,
  Search,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Filter
} from 'lucide-react';

export const AdminPurchaseVerificationPage: React.FC = () => {
  const [purchases, setPurchases] = useState<CryptoPurchase[]>([]);
  const [tab, setTab] = useState<PurchaseStatus | 'ALL'>('PENDING');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Review modal state
  const [reviewingPurchase, setReviewingPurchase] = useState<CryptoPurchase | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [reviewAction, setReviewAction] = useState<'APPROVE' | 'REJECT'>('APPROVE');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Receipt lightbox
  const [previewReceipt, setPreviewReceipt] = useState<string | null>(null);

  const fetchPurchases = () => {
    const url = tab === 'ALL' ? '/purchases/admin/all/' : `/purchases/admin/all/?status=${tab}`;
    api.get(url)
      .then((res) => setPurchases(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPurchases();
  }, [tab]);

  const openReviewModal = (purchase: CryptoPurchase, action: 'APPROVE' | 'REJECT') => {
    setReviewingPurchase(purchase);
    setReviewAction(action);
    setAdminNote(
      action === 'APPROVE'
        ? 'Payment verified via external bank/Payoneer transfer. Balance credited.'
        : 'Payment could not be verified. Invalid receipt or reference.'
    );
    setError(null);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingPurchase) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await api.post(`/purchases/admin/${reviewingPurchase.id}/review/`, {
        action: reviewAction,
        admin_note: adminNote,
      });

      setMessage(res.data.message);
      setReviewingPurchase(null);
      fetchPurchases();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to complete review.');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = purchases.filter((p) => {
    const s = search.toLowerCase();
    return (
      p.transaction_id.toLowerCase().includes(s) ||
      p.user_email?.toLowerCase().includes(s) ||
      p.user_name?.toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Purchase Order Verification</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Audit external payment receipts, verify Transaction IDs, and approve automated virtual balance credits
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-1.5 bg-navy-900 border border-slate-800 p-1 rounded-2xl">
          {(['PENDING', 'APPROVED', 'REJECTED', 'ALL'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                tab === t
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t === 'PENDING' ? 'Pending Review' : t}
            </button>
          ))}
        </div>
      </div>

      {message && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search Input */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by TXID, user email, or name..."
          className="w-full bg-navy-900 border border-slate-700/80 rounded-xl py-2 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
        />
      </div>

      {/* Purchases Verification Table */}
      <div className="bg-navy-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy-950/80 border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-4 px-4">Date Submitted</th>
                <th className="py-4 px-4">User</th>
                <th className="py-4 px-4">Virtual Asset</th>
                <th className="py-4 px-4">USD Received</th>
                <th className="py-4 px-4">Payment Method</th>
                <th className="py-4 px-4">Transaction ID</th>
                <th className="py-4 px-4">Receipt</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4 text-right">Verification Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    No purchase orders in this status category.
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
                      <p className="font-bold text-white">{p.user_name}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{p.user_email}</p>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <CryptoIcon symbol={p.crypto_details?.symbol || 'BTC'} size={24} />
                        <div>
                          <p className="font-bold text-white font-mono">
                            {p.crypto_amount} {p.crypto_details?.symbol}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono">
                            @ ${parseFloat(p.exchange_rate).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-emerald-400 text-sm">
                      ${p.usd_amount}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-semibold text-slate-200">{p.payment_method}</p>
                      <p className="text-[10px] text-slate-400 font-mono truncate max-w-[120px]">{p.payment_account_id}</p>
                    </td>
                    <td className="py-4 px-4 font-mono text-purple-300 font-semibold select-all">
                      {p.transaction_id}
                    </td>
                    <td className="py-4 px-4">
                      {p.receipt_image ? (
                        <button
                          onClick={() => setPreviewReceipt(p.receipt_image)}
                          className="px-2.5 py-1 rounded-lg bg-blue-600/15 hover:bg-blue-600/25 text-blue-300 border border-blue-500/20 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                        >
                          <FileText className="w-3 h-3" /> Inspect
                        </button>
                      ) : (
                        <span className="text-slate-600 font-mono text-[11px]">No File</span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      {p.status === 'APPROVED' ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold flex items-center gap-1 w-fit">
                          <CheckCircle2 className="w-3 h-3" /> Credited
                        </span>
                      ) : p.status === 'REJECTED' ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[11px] font-semibold flex items-center gap-1 w-fit">
                          <XCircle className="w-3 h-3" /> Rejected
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px] font-semibold flex items-center gap-1 w-fit animate-pulse">
                          <Clock className="w-3 h-3" /> Pending Review
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      {p.status === 'PENDING' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openReviewModal(p, 'APPROVE')}
                            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1 shadow-sm transition-all"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Credit
                          </button>
                          <button
                            onClick={() => openReviewModal(p, 'REJECT')}
                            className="px-3 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 text-xs font-semibold flex items-center gap-1 transition-all"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-[11px] font-mono">
                          Reviewed by {p.reviewed_by ? 'Admin' : 'System'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Modal */}
      {reviewingPurchase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-navy-900 border border-slate-700 max-w-lg w-full rounded-3xl p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setReviewingPurchase(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div
                className={`p-3 rounded-2xl ${
                  reviewAction === 'APPROVE'
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'bg-rose-500/10 text-rose-400'
                }`}
              >
                {reviewAction === 'APPROVE' ? (
                  <CheckCircle2 className="w-6 h-6" />
                ) : (
                  <XCircle className="w-6 h-6" />
                )}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {reviewAction === 'APPROVE' ? 'Approve & Credit Virtual Balance' : 'Reject Purchase Request'}
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  Order ID: {reviewingPurchase.id.slice(0, 16)}...
                </p>
              </div>
            </div>

            {error && (
              <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
                {error}
              </div>
            )}

            {/* Summary Box */}
            <div className="p-4 rounded-2xl bg-navy-950 border border-slate-800 space-y-2 text-xs mb-4">
              <div className="flex justify-between">
                <span className="text-slate-400">User Email:</span>
                <span className="text-white font-mono">{reviewingPurchase.user_email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Virtual Asset:</span>
                <span className="text-white font-bold">
                  {reviewingPurchase.crypto_amount} {reviewingPurchase.crypto_details?.symbol}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">USD Amount:</span>
                <span className="text-emerald-400 font-bold">${reviewingPurchase.usd_amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Transaction ID:</span>
                <span className="text-purple-300 font-mono select-all">{reviewingPurchase.transaction_id}</span>
              </div>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1.5">
                  Administrative Note (Recorded in Ledger & User Notification)
                </label>
                <textarea
                  rows={3}
                  required
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  className="w-full bg-navy-950 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReviewingPurchase(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`px-6 py-2.5 rounded-xl font-bold text-xs text-white shadow-lg flex items-center gap-1.5 ${
                    reviewAction === 'APPROVE'
                      ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                      : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30'
                  }`}
                >
                  {submitting ? 'Applying Ledger Action...' : (
                    <>
                      Confirm {reviewAction === 'APPROVE' ? 'Approval & Credit' : 'Rejection'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox for receipt */}
      {previewReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
          <div className="bg-navy-900 border border-slate-700 max-w-xl w-full rounded-3xl p-6 shadow-2xl relative">
            <button
              onClick={() => setPreviewReceipt(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-400" /> Uploaded Payment Receipt
            </h4>
            <div className="bg-black/60 rounded-2xl p-2 max-h-[70vh] flex items-center justify-center overflow-hidden">
              <img src={previewReceipt} alt="Receipt" className="max-h-[65vh] w-auto object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
