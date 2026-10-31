import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { RedemptionRequest, RedemptionStatus } from '../../types';
import { CryptoIcon } from '../../components/CryptoIcon';
import {
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  X,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

export const AdminRedemptionsPage: React.FC = () => {
  const [redemptions, setRedemptions] = useState<RedemptionRequest[]>([]);
  const [tab, setTab] = useState<RedemptionStatus | 'ALL'>('PENDING');
  const [loading, setLoading] = useState(true);

  const [reviewing, setReviewing] = useState<RedemptionRequest | null>(null);
  const [targetStatus, setTargetStatus] = useState<string>('APPROVED');
  const [adminNote, setAdminNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchList = () => {
    const url = tab === 'ALL' ? '/redemptions/admin/all/' : `/redemptions/admin/all/?status=${tab}`;
    api.get(url)
      .then((res) => setRedemptions(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchList();
  }, [tab]);

  const openReview = (r: RedemptionRequest, status: 'APPROVED' | 'REJECTED' | 'PROCESSING') => {
    setReviewing(r);
    setTargetStatus(status);
    setAdminNote(
      status === 'APPROVED'
        ? 'Redemption approved and settled via Payoneer/Wire.'
        : status === 'REJECTED'
        ? 'Redemption rejected. Funds restored to user virtual balance.'
        : 'Redemption is currently in progress.'
    );
    setError(null);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewing) return;
    setSubmitting(true);
    setError(null);

    try {
      await api.post(`/redemptions/admin/${reviewing.id}/review/`, {
        status: targetStatus,
        admin_note: adminNote,
      });

      setMessage(`Redemption request updated to ${targetStatus}.`);
      setReviewing(null);
      fetchList();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update redemption status.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Redemption Request Reviews</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Review user virtual asset redemption requests (SLA: 48h manual processing)
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-navy-900 border border-slate-800 p-1 rounded-2xl">
          {(['PENDING', 'PROCESSING', 'APPROVED', 'REJECTED', 'ALL'] as const).map((t) => (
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

      {/* Table */}
      <div className="bg-navy-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy-950/80 border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-4 px-4">Date</th>
                <th className="py-4 px-4">User</th>
                <th className="py-4 px-4">Virtual Asset</th>
                <th className="py-4 px-4">USD Valuation</th>
                <th className="py-4 px-4">Method & Payout Info</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4">User Note</th>
                <th className="py-4 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
              {redemptions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No redemption requests in this view.
                  </td>
                </tr>
              ) : (
                redemptions.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-4 font-mono text-slate-400">
                      {new Date(r.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-white">{r.user_name}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{r.user_email}</p>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <CryptoIcon symbol={r.crypto_details?.symbol || 'BTC'} size={20} />
                        <div>
                          <span className="font-bold text-white font-mono">{r.crypto_amount}</span>
                          <span className="text-slate-400 ml-1">{r.crypto_details?.symbol}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-emerald-400">
                      ${r.usd_amount}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-semibold text-slate-200">{r.payout_method}</p>
                      <p className="text-[11px] text-slate-400 font-mono truncate max-w-xs">{r.payout_details}</p>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-slate-800 font-semibold text-[11px]">
                        {r.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-400 text-[11px] max-w-xs truncate">
                      {r.user_note || '—'}
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      {r.status === 'PENDING' || r.status === 'PROCESSING' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openReview(r, 'APPROVED')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => openReview(r, 'REJECTED')}
                            className="px-2.5 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 font-semibold text-xs"
                          >
                            Reject & Refund
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-[11px] font-mono">Finalized</span>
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
      {reviewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-navy-900 border border-slate-700 max-w-lg w-full rounded-3xl p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setReviewing(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-2">Review Redemption Request</h3>
            <p className="text-xs text-slate-400 mb-4 font-mono">
              User: {reviewing.user_email} • Amount: {reviewing.crypto_amount} {reviewing.crypto_details?.symbol} (${reviewing.usd_amount} USD)
            </p>

            {error && (
              <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1.5">Select Action Status</label>
                <select
                  value={targetStatus}
                  onChange={(e) => setTargetStatus(e.target.value)}
                  className="w-full bg-navy-950 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="APPROVED">Approve (Mark settled)</option>
                  <option value="REJECTED">Reject (Refund held virtual crypto to user)</option>
                  <option value="PROCESSING">Set to Processing</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1.5">Administrator Note</label>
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
                  onClick={() => setReviewing(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                >
                  {submitting ? 'Updating...' : 'Save Decision'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
