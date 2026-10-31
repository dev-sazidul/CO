import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  CreditCard,
  Wallet,
  ArrowUpRight,
  RefreshCw,
  History,
  Bell,
  Settings,
  ShieldCheck,
  Users,
  Coins,
  Scale,
  CheckCircle2,
  FileText,
  Sliders,
  Activity,
  ChevronLeft
} from 'lucide-react';

interface SidebarProps {
  mode: 'user' | 'admin';
}

interface SidebarLink {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ mode }) => {
  const { user, unreadCount } = useAuth();

  const userLinks: SidebarLink[] = [
    { label: 'Overview', path: '/dashboard', icon: LayoutDashboard, exact: true },
    { label: 'Buy Virtual Crypto', path: '/dashboard/buy', icon: CreditCard },
    { label: 'My Virtual Assets', path: '/dashboard/assets', icon: Wallet },
    { label: 'Purchase History', path: '/dashboard/purchases', icon: ArrowUpRight },
    { label: 'Redemption Requests', path: '/dashboard/redemptions', icon: RefreshCw },
    { label: 'Transaction History', path: '/dashboard/transactions', icon: History },
    { label: 'Notifications', path: '/dashboard/notifications', icon: Bell, badge: unreadCount },
    { label: 'Profile & Security', path: '/dashboard/settings', icon: Settings },
  ];

  const adminLinks: SidebarLink[] = [
    { label: 'Analytics Overview', path: '/admin', icon: LayoutDashboard, exact: true },
    { label: 'User Management', path: '/admin/users', icon: Users },
    { label: 'Crypto Management', path: '/admin/cryptos', icon: Coins },
    { label: 'Manual Balance Adj.', path: '/admin/balances', icon: Scale },
    { label: 'Purchase Verification', path: '/admin/purchases', icon: CheckCircle2 },
    { label: 'Redemption Mgmt', path: '/admin/redemptions', icon: RefreshCw },
    { label: 'Transaction Ledger', path: '/admin/transactions', icon: FileText },
    { label: 'Payment Settings', path: '/admin/payments', icon: CreditCard },
    { label: 'Website Settings', path: '/admin/settings', icon: Sliders },
    { label: 'Admin Activity Logs', path: '/admin/activity-logs', icon: Activity },
  ];

  const links = mode === 'admin' ? adminLinks : userLinks;

  return (
    <aside className="w-64 shrink-0 bg-navy-900 border-r border-slate-800/80 min-h-[calc(100vh-4.5rem)] flex flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Header badge */}
        <div className="px-3 py-2 rounded-xl bg-slate-800/60 border border-slate-700/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className={`w-2.5 h-2.5 rounded-full ${
                mode === 'admin' ? 'bg-purple-400' : 'bg-blue-400'
              } animate-pulse`}
            />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              {mode === 'admin' ? 'Administrator' : 'User Portal'}
            </span>
          </div>
          {mode === 'admin' ? (
            <NavLink
              to="/dashboard"
              className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-0.5"
            >
              <ChevronLeft className="w-3 h-3" /> User Mode
            </NavLink>
          ) : (
            user?.is_staff && (
              <NavLink
                to="/admin"
                className="text-[11px] text-purple-400 hover:text-purple-300 flex items-center gap-0.5 font-medium"
              >
                Admin <ShieldCheck className="w-3 h-3" />
              </NavLink>
            )
          )}
        </div>

        {/* Navigation list */}
        <nav className="space-y-1">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.exact}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? mode === 'admin'
                        ? 'bg-purple-600/20 text-purple-200 border border-purple-500/30 shadow-sm font-semibold'
                        : 'bg-blue-600/20 text-blue-200 border border-blue-500/30 shadow-sm font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      mode === 'admin' ? 'text-purple-400' : 'text-blue-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User info at bottom of sidebar */}
      <div className="pt-4 border-t border-slate-800 text-xs">
        <div className="px-3 py-2 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white text-xs">
            {user?.full_name?.charAt(0) || user?.email.charAt(0)}
          </div>
          <div className="truncate">
            <p className="font-semibold text-slate-200 truncate">{user?.full_name}</p>
            <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
