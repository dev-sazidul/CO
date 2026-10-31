import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { User } from '../../types';
import { CryptoIcon } from '../../components/CryptoIcon';
import {
  Users,
  Search,
  UserCheck,
  UserX,
  Eye,
  X,
  Wallet,
  ShieldCheck,
  Scale,
  RefreshCw
} from 'lucide-react';

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const fetchUsers = () => {
    api.get(`/auth/admin/users/?search=${encodeURIComponent(search)}`)
      .then((res) => setUsers(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const toggleUserActive = async (user: User) => {
    try {
      const res = await api.patch(`/auth/admin/users/${user.id}/`, {
        is_active: !user.is_active,
      });
      setUsers(users.map((u) => (u.id === user.id ? res.data : u)));
      if (selectedUser?.id === user.id) setSelectedUser(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const openUserDetails = async (userId: string) => {
    setModalLoading(true);
    try {
      const res = await api.get(`/auth/admin/users/${userId}/`);
      setSelectedUser(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">User Management</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Search, inspect balances, and manage account statuses across all registered users
          </p>
        </div>

        {/* Search by Name, Email, or ID */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or ID..."
            className="w-full bg-navy-900 border border-slate-700/80 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-navy-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy-950/80 border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-4 px-4">User Details</th>
                <th className="py-4 px-4">Account ID</th>
                <th className="py-4 px-4">Phone</th>
                <th className="py-4 px-4">Virtual Portfolio</th>
                <th className="py-4 px-4">Role</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4">Registered</th>
                <th className="py-4 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No users found matching search query.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white text-xs">
                          {u.full_name?.charAt(0) || u.email.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">{u.full_name}</p>
                          <p className="text-slate-400 text-[11px] font-mono">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono text-[11px] text-slate-400 select-all">
                      {u.id.slice(0, 13)}...
                    </td>
                    <td className="py-4 px-4 text-slate-300 font-mono">
                      {u.phone || '—'}
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-emerald-400">
                      ${u.total_portfolio_usd?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                    </td>
                    <td className="py-4 px-4">
                      {u.is_staff ? (
                        <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] font-bold uppercase">
                          Admin
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-bold uppercase">
                          User
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      {u.is_active ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold flex items-center gap-1 w-fit">
                          Active
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[11px] font-semibold flex items-center gap-1 w-fit">
                          Banned
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-400">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => openUserDetails(u.id)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-blue-400" /> Balances
                      </button>

                      <Link
                        to={`/admin/balances?user_id=${u.id}`}
                        className="px-2.5 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <Scale className="w-3.5 h-3.5" /> Adjust
                      </Link>

                      <button
                        onClick={() => toggleUserActive(u)}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
                          u.is_active
                            ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/20'
                            : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20'
                        }`}
                      >
                        {u.is_active ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                        {u.is_active ? 'Ban' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Balances Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-navy-900 border border-slate-700 max-w-2xl w-full rounded-3xl p-6 sm:p-8 shadow-2xl relative max-h-[85vh] flex flex-col">
            <button
              onClick={() => setSelectedUser(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white text-base">
                {selectedUser.full_name?.charAt(0) || selectedUser.email.charAt(0)}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{selectedUser.full_name}</h3>
                <p className="text-xs text-slate-400 font-mono">{selectedUser.email}</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-navy-950 border border-slate-800 flex items-center justify-between mb-4">
              <span className="text-xs text-slate-400">Total Virtual Valuation:</span>
              <span className="text-xl font-bold font-mono text-emerald-400">
                ${selectedUser.total_portfolio_usd?.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
              </span>
            </div>

            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Individual Balances Across 15 Assets:
            </h4>

            <div className="overflow-y-auto flex-1 pr-1 space-y-2">
              {(selectedUser.virtual_balances || []).map((b) => (
                <div
                  key={b.symbol}
                  className="p-3 rounded-xl bg-navy-950 border border-slate-800/80 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <CryptoIcon symbol={b.symbol} size={24} />
                    <div>
                      <span className="font-bold text-white">{b.name}</span>
                      <span className="text-slate-400 ml-1 font-mono uppercase">({b.symbol})</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold font-mono text-white">
                      {parseFloat(b.balance).toFixed(6)} {b.symbol}
                    </p>
                    <p className="text-[11px] font-mono text-emerald-400">
                      ${b.value_usd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 mt-4 border-t border-slate-800 flex justify-between items-center">
              <Link
                to={`/admin/balances?user_id=${selectedUser.id}`}
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md"
              >
                <Scale className="w-3.5 h-3.5" /> Adjust Virtual Balance
              </Link>
              <button
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
