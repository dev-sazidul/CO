import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { User, Cryptocurrency } from '../../types';
import { CryptoIcon } from '../../components/CryptoIcon';
import {
  Scale,
  PlusCircle,
  MinusCircle,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  User as UserIcon
} from 'lucide-react';

export const AdminBalanceManagementPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [users, setUsers] = useState<User[]>([]);
  const [cryptos, setCryptos] = useState<Cryptocurrency[]>([]);

  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedCryptoId, setSelectedCryptoId] = useState<number | null>(null);
  const [action, setAction] = useState<'ADD' | 'DEDUCT'>('ADD');
  const [amount, setAmount] = useState<string>('');
  const [adminNote, setAdminNote] = useState<string>('');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get('/auth/admin/users/'),
      api.get('/cryptos/admin/all/'),
    ])
      .then(([uRes, cRes]) => {
        setUsers(uRes.data);
        setCryptos(cRes.data);

        // Preselect from URL if provided
        const qUser = searchParams.get('user_id');
        if (qUser) {
          setSelectedUserId(qUser);
        } else if (uRes.data.length > 0) {
          setSelectedUserId(uRes.data[0].id);
        }

        const qCrypto = searchParams.get('crypto');
        if (qCrypto) {
          const match = cRes.data.find((c: Cryptocurrency) => c.symbol.toLowerCase() === qCrypto.toLowerCase());
          if (match) setSelectedCryptoId(match.id);
        } else if (cRes.data.length > 0) {
          setSelectedCryptoId(cRes.data[0].id);
        }
      })
      .catch((err) => console.error(err));
  }, [searchParams]);

  const targetUser = users.find((u) => u.id === selectedUserId);
  const targetCrypto = cryptos.find((c) => c.id === selectedCryptoId);

  // Find user's current balance for this crypto
  const userCurrentBalance = targetUser?.virtual_balances?.find(
    (b) => b.symbol === targetCrypto?.symbol
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!selectedUserId || !selectedCryptoId) {
      setError('Please select both a user and a cryptocurrency.');
      return;
    }
    if (parseFloat(amount) <= 0) {
      setError('Amount must be greater than zero.');
      return;
    }
    if (!adminNote.trim()) {
      setError('An audit note is required for all manual balance adjustments.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/cryptos/admin/balance-adjust/', {
        user_id: selectedUserId,
        crypto_id: selectedCryptoId,
        action,
        amount,
        admin_note: adminNote.trim(),
      });

      setSuccess(res.data);
      setAmount('');
      setAdminNote('');

      // Refresh users to get latest balances
      const uRes = await api.get('/auth/admin/users/');
      setUsers(uRes.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to adjust balance.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Manual Balance Adjustment</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Credit or debit any of the 15 virtual cryptocurrencies for any user with an audited ledger note
        </p>
      </div>

      {/* Audit Warning */}
      <div className="bg-navy-900 border border-purple-500/30 rounded-2xl p-4 flex items-start gap-3">
        <Scale className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
        <div className="text-xs text-purple-200">
          <span className="font-bold">Administrative Ledger Compliance: </span>
          All manual modifications write permanently to the user's transaction ledger, generate an audit record in Admin Activity Logs, and dispatch an in-app notification to the account holder.
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs space-y-1">
          <div className="flex items-center gap-2 font-bold text-sm">
            <CheckCircle2 className="w-4 h-4" />
            <span>{success.message}</span>
          </div>
          <p className="text-[11px] font-mono text-emerald-400/80">
            Balance Before: {success.balance_before} • Balance After: {success.balance_after} • Ledger Ref: {success.ledger_id}
          </p>
        </div>
      )}

      {/* Main Adjustment Form */}
      <div className="bg-navy-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6 text-xs">
          {/* Target User */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">
              Select Target User <span className="text-rose-400">*</span>
            </label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="w-full bg-navy-950 border border-slate-700 rounded-xl py-3 px-3 text-white focus:outline-none focus:border-purple-500 font-mono"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.full_name} ({u.email}) - Portfolio: ${u.total_portfolio_usd?.toLocaleString()}
                </option>
              ))}
            </select>
          </div>

          {/* Target Cryptocurrency */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">
              Select Cryptocurrency (15 Virtual Assets) <span className="text-rose-400">*</span>
            </label>
            <select
              value={selectedCryptoId || ''}
              onChange={(e) => setSelectedCryptoId(Number(e.target.value))}
              className="w-full bg-navy-950 border border-slate-700 rounded-xl py-3 px-3 text-white focus:outline-none focus:border-purple-500"
            >
              {cryptos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.symbol}) - Rate: ${parseFloat(c.price_usd).toLocaleString()}
                </option>
              ))}
            </select>
          </div>

          {/* Current Balance Display Pill */}
          {targetCrypto && (
            <div className="p-4 rounded-2xl bg-navy-950 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CryptoIcon symbol={targetCrypto.symbol} size={28} />
                <div>
                  <span className="text-slate-400 text-xs">User Current Virtual Balance:</span>
                  <p className="text-sm font-mono font-bold text-white">
                    {userCurrentBalance ? parseFloat(userCurrentBalance.balance).toFixed(8) : '0.00000000'} {targetCrypto.symbol}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-slate-400 text-xs">USD Value</span>
                <p className="text-sm font-mono font-bold text-emerald-400">
                  ${userCurrentBalance ? userCurrentBalance.value_usd?.toLocaleString() : '0.00'}
                </p>
              </div>
            </div>
          )}

          {/* Action Choice: Credit (Add) or Debit (Deduct) */}
          <div>
            <label className="block font-semibold text-slate-300 mb-2">Adjustment Operation</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAction('ADD')}
                className={`py-3 px-4 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  action === 'ADD'
                    ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 shadow-md'
                    : 'bg-navy-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <PlusCircle className="w-4 h-4 text-emerald-400" />
                Credit (Add to Balance)
              </button>

              <button
                type="button"
                onClick={() => setAction('DEDUCT')}
                className={`py-3 px-4 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  action === 'DEDUCT'
                    ? 'bg-rose-600/20 border-rose-500 text-rose-300 shadow-md'
                    : 'bg-navy-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <MinusCircle className="w-4 h-4 text-rose-400" />
                Debit (Deduct from Balance)
              </button>
            </div>
          </div>

          {/* Amount to Adjust */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">
              Virtual Quantity to {action === 'ADD' ? 'Credit' : 'Deduct'} <span className="text-rose-400">*</span>
            </label>
            <input
              type="number"
              step="any"
              min="0.00000001"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 0.05000000"
              className="w-full bg-navy-950 border border-slate-700 rounded-xl py-3 px-4 text-white font-mono text-sm focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Mandatory Admin Audit Note */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">
              Mandatory Administrative Audit Note <span className="text-rose-400">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="State the explicit justification for this balance modification (e.g. Manual bank wire verified off-chain, settlement compensation, promotional award)..."
              className="w-full bg-navy-950 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-2xl font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition-all ${
              action === 'ADD'
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                : 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/20'
            }`}
          >
            {loading ? 'Processing Ledger Mutation...' : (
              <>
                <Scale className="w-4 h-4" />
                Execute Manual Balance {action === 'ADD' ? 'Credit' : 'Debit'}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
