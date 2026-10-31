import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Cryptocurrency, RedemptionRequest, RedemptionStatus } from '../../types';
import { CryptoIcon } from '../../components/CryptoIcon';
import {
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Info,
  ShieldAlert,
  Wallet
} from 'lucide-react';

export const RedemptionRequests: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user, refreshUser } = useAuth();
  const [redemptions, setRedemptions] = useState<RedemptionRequest[]>([]);
  const [cryptos, setCryptos] = useState<Cryptocurrency[]>([]);

  const [selectedCoinId, setSelectedCoinId] = useState<number | null>(null);
  const [cryptoAmount, setCryptoAmount] = useState<string>('');
  const [payoutMethod, setPayoutMethod] = useState<string>('Payoneer Settlement');
  const [payoutDetails, setPayoutDetails] = useState<string>('');
  const [userNote, setUserNote] = useState<string>('');

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    refreshUser();
    Promise.all([
      api.get('/cryptos/'),
      api.get('/redemptions/'),
    ])
      .then(([cRes, rRes]) => {
        setCryptos(cRes.data);
        setRedemptions(rRes.data);

        const queryCoin = searchParams.get('coin');
        if (queryCoin) {
          const match = cRes.data.find((c: Cryptocurrency) => c.symbol.toLowerCase() === queryCoin.toLowerCase());
          if (match) setSelectedCoinId(match.id);
        } else if (cRes.data.length > 0) {
          setSelectedCoinId(cRes.data[0].id);
        }
      })
      .catch((err) => console.error(err));
  }, [searchParams]);

  const selectedCoin = cryptos.find((c) => c.id === selectedCoinId) || cryptos[0];
  const userBalanceObj = (user?.virtual_balances || []).find(
    (b) => b.symbol === selectedCoin?.symbol
  );
  const currentAvailableBalance = userBalanceObj ? parseFloat(userBalanceObj.balance) : 0;

  const price = selectedCoin ? parseFloat(selectedCoin.price_usd) : 0;
  const numCrypto = parseFloat(cryptoAmount) || 0;
  const calculatedUsd = (numCrypto * price).toFixed(2);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (numCrypto <= 0) {
      setError('Please enter a valid redemption quantity greater than 0.');
      return;
    }
    if (numCrypto > currentAvailableBalance) {
      setError(`Insufficient virtual balance. You only have ${currentAvailableBalance} ${selectedCoin.symbol}.`);
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/redemptions/', {
        crypto: selectedCoin.id,
        crypto_amount: cryptoAmount,
        payout_method: payoutMethod,
        payout_details: payoutDetails,
        user_note: userNote,
      });

      setSuccessMsg('Your redemption request has been submitted successfully.');
      setCryptoAmount('');
      setUserNote('');
      setPayoutDetails('');
      setRedemptions([res.data, ...redemptions]);
      refreshUser();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit redemption request.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: RedemptionStatus) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold flex items-center gap-1 w-fit">
            <CheckCircle2 className="w-3 h-3" /> Approved
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[11px] font-semibold flex items-center gap-1 w-fit">
            <RefreshCw className="w-3 h-3 animate-spin" /> Processing
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[11px] font-semibold flex items-center gap-1 w-fit">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px] font-semibold flex items-center gap-1 w-fit">
            <Clock className="w-3 h-3" /> Pending Review
          </span>
        );
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white">Redemption Request System</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Request manual settlement or balance redemption for your virtual holdings
        </p>
      </div>

      {/* Mandatory Display Notices */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 48h Processing SLA */}
        <div className="bg-navy-900 border border-blue-500/30 rounded-2xl p-4 flex items-start gap-3">
          <Clock className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
          <div className="text-xs text-blue-200">
            <span className="font-bold">Administrative Review: </span>
            "All requests are subject to manual review. Processing may take up to 48 hours."
          </div>
        </div>

        {/* Virtual asset disclosure */}
        <div className="bg-navy-900 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-200">
            <span className="font-bold">Virtual Asset Mandate: </span>
            Virtual assets are simulated portfolio balances and do not constitute real blockchain tokens or guarantee on-chain crypto withdrawals.
          </div>
        </div>
      </div>

      {/* Main Grid: Form (5 cols) + History (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Redemption Form */}
        <div className="lg:col-span-5 bg-navy-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-blue-400" /> New Redemption Request
          </h3>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Crypto Selection */}
            <div>
              <label className="block font-semibold text-slate-300 mb-1.5">
                Select Virtual Cryptocurrency
              </label>
              <select
                value={selectedCoin?.id || ''}
                onChange={(e) => setSelectedCoinId(Number(e.target.value))}
                className="w-full bg-navy-950 border border-slate-700 rounded-xl py-3 px-3 text-white focus:outline-none focus:border-blue-500"
              >
                {cryptos.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.symbol}) - ${parseFloat(c.price_usd).toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            {/* Available Balance Pill */}
            <div className="p-3 rounded-xl bg-navy-950 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400">Available Virtual Balance:</span>
              <span className="font-mono font-bold text-white">
                {currentAvailableBalance.toFixed(6)} {selectedCoin?.symbol}
              </span>
            </div>

            {/* Virtual Quantity Input */}
            <div>
              <div className="flex justify-between items-center mb-1.5 font-semibold text-slate-300">
                <label>Virtual Quantity to Redeem</label>
                <button
                  type="button"
                  onClick={() => setCryptoAmount(String(currentAvailableBalance))}
                  className="text-blue-400 hover:text-blue-300 font-mono text-[11px]"
                >
                  Max Available
                </button>
              </div>
              <input
                type="number"
                step="any"
                min="0.00000001"
                required
                value={cryptoAmount}
                onChange={(e) => setCryptoAmount(e.target.value)}
                placeholder="0.00000000"
                className="w-full bg-navy-950 border border-slate-700 rounded-xl py-3 px-4 text-white font-mono text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* USD Equivalent Calculation */}
            <div className="p-3 rounded-xl bg-navy-950 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400">Equivalent USD Valuation:</span>
              <span className="font-mono font-bold text-emerald-400 text-sm">
                ${calculatedUsd} USD
              </span>
            </div>

            {/* Settlement Method */}
            <div>
              <label className="block font-semibold text-slate-300 mb-1.5">Preferred Settlement Rail</label>
              <select
                value={payoutMethod}
                onChange={(e) => setPayoutMethod(e.target.value)}
                className="w-full bg-navy-950 border border-slate-700 rounded-xl py-3 px-3 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Payoneer Settlement">Payoneer Account Settlement</option>
                <option value="ACH / US Wire Transfer">ACH / Domestic Bank Wire</option>
                <option value="Internal Portfolio Credit">Internal Portfolio Credit</option>
              </select>
            </div>

            {/* Destination details */}
            <div>
              <label className="block font-semibold text-slate-300 mb-1.5">
                Settlement Destination Info (e.g. Payoneer email, Routing/Acct)
              </label>
              <input
                type="text"
                required
                value={payoutDetails}
                onChange={(e) => setPayoutDetails(e.target.value)}
                placeholder="e.g. payoneer-alex@mercer.com or Bank Acct ending in 4921"
                className="w-full bg-navy-950 border border-slate-700 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* User Note */}
            <div>
              <label className="block font-semibold text-slate-300 mb-1.5">Additional Note (Optional)</label>
              <textarea
                rows={2}
                value={userNote}
                onChange={(e) => setUserNote(e.target.value)}
                placeholder="Any special handling instructions or references..."
                className="w-full bg-navy-950 border border-slate-700 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading || currentAvailableBalance <= 0}
              className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? 'Submitting Request...' : (
                <>
                  Submit Redemption Request <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Redemption Requests History */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-lg font-bold text-white">My Redemption History</h3>

          <div className="bg-navy-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-navy-950/80 border-b border-slate-800 text-slate-400 uppercase font-semibold">
                  <tr>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Asset</th>
                    <th className="py-3.5 px-4">Virtual Quantity</th>
                    <th className="py-3.5 px-4">USD Value</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Admin Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
                  {redemptions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-500">
                        No redemption requests recorded yet.
                      </td>
                    </tr>
                  ) : (
                    redemptions.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-slate-400">
                          {new Date(r.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-white flex items-center gap-1.5">
                          <CryptoIcon symbol={r.crypto_details?.symbol || 'BTC'} size={18} />
                          {r.crypto_details?.symbol}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-white">
                          {r.crypto_amount}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-emerald-400">
                          ${r.usd_amount}
                        </td>
                        <td className="py-3.5 px-4">
                          {getStatusBadge(r.status)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 text-[11px] max-w-xs truncate">
                          {r.admin_note || '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
