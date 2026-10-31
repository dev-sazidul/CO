import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { WebsiteSetting } from '../../types';
import { Sliders, Save, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

export const AdminWebsiteSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<WebsiteSetting | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    api.get('/settings/admin/website/')
      .then((res) => setSettings(res.data))
      .catch((err) => console.error(err));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setMessage(null);

    try {
      const res = await api.patch('/settings/admin/website/', settings);
      setSettings(res.data);
      setMessage('Platform website settings and disclaimers updated successfully.');
    } catch (err: any) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Platform & Website Configuration</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Customize global parameters, purchase thresholds, and legal virtual disclaimers
        </p>
      </div>

      {message && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-navy-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Platform Brand Name</label>
            <input
              type="text"
              required
              value={settings.platform_name}
              onChange={(e) => setSettings({ ...settings, platform_name: e.target.value })}
              className="w-full bg-navy-950 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Platform Tagline</label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              className="w-full bg-navy-950 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Minimum Purchase USD Amount</label>
            <input
              type="number"
              step="1"
              min="1"
              required
              value={settings.min_purchase_usd}
              onChange={(e) => setSettings({ ...settings, min_purchase_usd: e.target.value })}
              className="w-full bg-navy-950 border border-slate-700 rounded-xl p-3 text-white font-mono focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Purchase Verification SLA (Hours)</label>
            <input
              type="number"
              required
              value={settings.purchase_processing_hours}
              onChange={(e) => setSettings({ ...settings, purchase_processing_hours: Number(e.target.value) })}
              className="w-full bg-navy-950 border border-slate-700 rounded-xl p-3 text-white font-mono focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Redemption Review SLA (Hours)</label>
            <input
              type="number"
              required
              value={settings.redemption_processing_hours}
              onChange={(e) => setSettings({ ...settings, redemption_processing_hours: Number(e.target.value) })}
              className="w-full bg-navy-950 border border-slate-700 rounded-xl p-3 text-white font-mono focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Support Contact Email</label>
            <input
              type="email"
              required
              value={settings.contact_email}
              onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
              className="w-full bg-navy-950 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-300 mb-1">Virtual Asset Disclaimer Text</label>
          <textarea
            rows={4}
            required
            value={settings.virtual_asset_disclaimer}
            onChange={(e) => setSettings({ ...settings, virtual_asset_disclaimer: e.target.value })}
            className="w-full bg-navy-950 border border-slate-700 rounded-xl p-3 text-white leading-relaxed resize-none focus:outline-none focus:border-purple-500"
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-300 mb-1">Office / Corporate Address</label>
          <input
            type="text"
            value={settings.office_address}
            onChange={(e) => setSettings({ ...settings, office_address: e.target.value })}
            className="w-full bg-navy-950 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-purple-600/30 transition-all"
          >
            <Save className="w-4 h-4" /> Save Website Parameters
          </button>
        </div>
      </form>
    </div>
  );
};
