import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { NotificationItem } from '../../types';
import {
  Bell,
  CheckCheck,
  CreditCard,
  RefreshCw,
  Scale,
  ShieldAlert,
  Info,
  Clock,
  ArrowRight
} from 'lucide-react';

export const Notifications: React.FC = () => {
  const { refreshNotifications } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');
  const [loading, setLoading] = useState(true);

  const fetchList = () => {
    api.get('/notifications/')
      .then((res) => {
        setNotifications(res.data.notifications);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchList();
  }, []);

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read/`);
      setNotifications(
        notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      refreshNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const markAllRead = async () => {
    try {
      await api.post('/notifications/mark-all-read/');
      setNotifications(notifications.map((n) => ({ ...n, is_read: true })));
      refreshNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = notifications.filter((n) => {
    if (filter === 'UNREAD') return !n.is_read;
    return true;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'PURCHASE':
        return <CreditCard className="w-4 h-4 text-emerald-400" />;
      case 'REDEMPTION':
        return <RefreshCw className="w-4 h-4 text-cyan-400" />;
      case 'BALANCE':
        return <Scale className="w-4 h-4 text-purple-400" />;
      case 'SECURITY':
        return <ShieldAlert className="w-4 h-4 text-rose-400" />;
      default:
        return <Info className="w-4 h-4 text-blue-400" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Notifications</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time updates regarding payments, approvals, and portfolio balance changes
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter(filter === 'ALL' ? 'UNREAD' : 'ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === 'UNREAD'
                ? 'bg-blue-600 text-white'
                : 'bg-navy-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {filter === 'UNREAD' ? 'Showing Unread' : 'Filter Unread'}
          </button>

          <button
            onClick={markAllRead}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <CheckCheck className="w-3.5 h-3.5 text-blue-400" /> Mark All Read
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-navy-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-500 text-xs">
            <Bell className="w-10 h-10 mx-auto mb-3 opacity-30" />
            No notifications found in this view.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                item.is_read
                  ? 'bg-navy-900/60 border-slate-800 text-slate-400'
                  : 'bg-navy-900 border-blue-500/30 shadow-lg text-slate-200'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-navy-950 border border-slate-800 shrink-0 mt-0.5">
                  {getIcon(item.notification_type)}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white text-xs sm:text-sm">{item.title}</h4>
                    {!item.is_read && (
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">{item.message}</p>
                  <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(item.created_at).toLocaleString()}
                    </span>
                    {item.link && (
                      <Link
                        to={item.link}
                        className="text-blue-400 hover:text-blue-300 font-medium flex items-center gap-0.5"
                      >
                        View Details <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              {!item.is_read && (
                <button
                  onClick={() => markAsRead(item.id)}
                  title="Mark as read"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
                >
                  <CheckCheck className="w-4 h-4" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
