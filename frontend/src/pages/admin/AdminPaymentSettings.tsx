import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { PaymentSetting } from '../../types';
import {
  CreditCard,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  X,
  Save,
  AlertTriangle,
  Power
} from 'lucide-react';

export const AdminPaymentSettingsPage: React.FC = () => {
  const [methods, setMethods] = useState<PaymentSetting[]>([]);
  const [editingMethod, setEditingMethod] = useState<PaymentSetting | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const emptyForm: PaymentSetting = {
    id: '',
    method_name: '',
    account_id: '',
    account_name: '',
    bank_name: '',
    routing_number: '',
    instructions: '',
    qr_code_url: '',
    support_email: 'billing@payoneercrypto.us',
    support_phone: '+1 (800) 492-8172',
    is_active: true,
    order: 0,
  };

  const fetchMethods = () => {
    api.get('/settings/admin/payments/')
      .then((res) => setMethods(res.data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchMethods();
  }, []);

  const handleOpenCreate = () => {
    setEditingMethod({ ...emptyForm });
    setIsCreating(true);
    setError(null);
  };

  const handleOpenEdit = (m: PaymentSetting) => {
    setEditingMethod({ ...m });
    setIsCreating(false);
    setError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMethod) return;
    setSaving(true);
    setError(null);

    try {
      if (isCreating) {
        const res = await api.post('/settings/admin/payments/', editingMethod);
        setMethods([...methods, res.data]);
        setMessage('Payment method created successfully.');
      } else {
        const res = await api.patch(`/settings/admin/payments/${editingMethod.id}/`, editingMethod);
        setMethods(methods.map((m) => (m.id === editingMethod.id ? res.data : m)));
        setMessage('Payment method updated successfully.');
      }
      setEditingMethod(null);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save payment setting.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this payment method?')) return;
    try {
      await api.delete(`/settings/admin/payments/${id}/`);
      setMethods(methods.filter((m) => m.id !== id));
      setMessage('Payment method deleted.');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Payment Method Settings</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Configure Payoneer account IDs, ACH routing numbers, and transfer instructions loaded by checkout
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-purple-600/30 transition-all w-fit"
        >
          <Plus className="w-4 h-4" /> Add Payment Method
        </button>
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

      {/* Methods Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {methods.map((m) => (
          <div
            key={m.id}
            className="bg-navy-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl relative"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
                <CreditCard className="w-5 h-5" />
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  m.is_active
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                }`}
              >
                {m.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>

            <div>
              <h3 className="font-bold text-white text-base">{m.method_name}</h3>
              <p className="text-xs font-mono text-purple-300 font-semibold mt-1 select-all">
                {m.account_id}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-navy-950 border border-slate-800 space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-500">Name:</span>
                <span className="font-medium truncate">{m.account_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Bank:</span>
                <span className="font-medium truncate">{m.bank_name || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Routing / Swift:</span>
                <span className="font-mono">{m.routing_number || 'N/A'}</span>
              </div>
            </div>

            <div>
              <span className="text-[11px] font-semibold text-slate-400 block mb-1">Instructions:</span>
              <p className="text-[11px] text-slate-400 line-clamp-3 leading-relaxed whitespace-pre-line">
                {m.instructions}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[10px] text-slate-500">Order #{m.order}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(m)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1"
                >
                  <Edit className="w-3 h-3 text-blue-400" /> Edit
                </button>
                <button
                  onClick={() => handleDelete(m.id)}
                  className="p-1 rounded-lg text-rose-400 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Modal */}
      {editingMethod && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-navy-900 border border-slate-700 max-w-lg w-full rounded-3xl p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setEditingMethod(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-2">
              {isCreating ? 'Add New Payment Method' : 'Edit Payment Method'}
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Details configured here will be immediately served to users on the Buy Crypto screen.
            </p>

            {error && (
              <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Method Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingMethod.method_name}
                  onChange={(e) => setEditingMethod({ ...editingMethod, method_name: e.target.value })}
                  placeholder="e.g. Payoneer Direct Transfer (US)"
                  className="w-full bg-navy-950 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Payment Account ID / Address <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingMethod.account_id}
                  onChange={(e) => setEditingMethod({ ...editingMethod, account_id: e.target.value })}
                  placeholder="e.g. payoneer-billing@payoneercrypto.us"
                  className="w-full bg-navy-950 border border-slate-700 rounded-xl p-3 text-white font-mono focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Beneficiary Account Name</label>
                  <input
                    type="text"
                    value={editingMethod.account_name}
                    onChange={(e) => setEditingMethod({ ...editingMethod, account_name: e.target.value })}
                    placeholder="e.g. Payoneer Crypto US LLC"
                    className="w-full bg-navy-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Bank Name</label>
                  <input
                    type="text"
                    value={editingMethod.bank_name}
                    onChange={(e) => setEditingMethod({ ...editingMethod, bank_name: e.target.value })}
                    placeholder="e.g. First Century Bank, N.A."
                    className="w-full bg-navy-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Routing / SWIFT Number</label>
                  <input
                    type="text"
                    value={editingMethod.routing_number}
                    onChange={(e) => setEditingMethod({ ...editingMethod, routing_number: e.target.value })}
                    placeholder="e.g. 083000137"
                    className="w-full bg-navy-950 border border-slate-700 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Support Email</label>
                  <input
                    type="email"
                    value={editingMethod.support_email}
                    onChange={(e) => setEditingMethod({ ...editingMethod, support_email: e.target.value })}
                    placeholder="billing@payoneercrypto.us"
                    className="w-full bg-navy-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Payment Instructions</label>
                <textarea
                  rows={4}
                  required
                  value={editingMethod.instructions}
                  onChange={(e) => setEditingMethod({ ...editingMethod, instructions: e.target.value })}
                  placeholder="Step-by-step instructions for the user when making payment..."
                  className="w-full bg-navy-950 border border-slate-700 rounded-xl p-3 text-white resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="active-checkbox"
                  checked={editingMethod.is_active}
                  onChange={(e) => setEditingMethod({ ...editingMethod, is_active: e.target.checked })}
                  className="rounded border-slate-700 bg-navy-950 text-purple-600 focus:ring-0"
                />
                <label htmlFor="active-checkbox" className="text-slate-300 font-semibold cursor-pointer">
                  Enable this payment method for user checkout
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingMethod(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" /> Save Payment Method
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
