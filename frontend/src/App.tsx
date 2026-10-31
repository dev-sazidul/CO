import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { VirtualDisclosureBanner } from './components/VirtualDisclosureBanner';
import { CryptoTickerBar } from './components/CryptoTickerBar';
import { Sidebar } from './components/Sidebar';

// Public Pages
import { Home } from './pages/Home';
import { CryptoMarkets } from './pages/CryptoMarkets';
import { HowItWorks } from './pages/HowItWorks';
import { AboutUs } from './pages/AboutUs';
import { FAQ } from './pages/FAQ';
import { Contact } from './pages/Contact';
import { TermsAndPrivacy } from './pages/TermsAndPrivacy';

// Auth Pages
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { ForgotPassword } from './pages/ForgotPassword';
import { EmailVerification } from './pages/EmailVerification';

// User Dashboard Pages
import { UserOverview } from './pages/user/UserOverview';
import { BuyCrypto } from './pages/user/BuyCrypto';
import { MyVirtualAssets } from './pages/user/MyVirtualAssets';
import { PurchaseHistory } from './pages/user/PurchaseHistory';
import { RedemptionRequests } from './pages/user/RedemptionRequests';
import { TransactionHistory } from './pages/user/TransactionHistory';
import { Notifications } from './pages/user/Notifications';
import { ProfileSettings } from './pages/user/ProfileSettings';

// Admin Dashboard Pages
import { AdminAnalyticsPage } from './pages/admin/AdminAnalytics';
import { AdminUsersPage } from './pages/admin/AdminUsers';
import { AdminCryptosPage } from './pages/admin/AdminCryptos';
import { AdminBalanceManagementPage } from './pages/admin/AdminBalanceManagement';
import { AdminPurchaseVerificationPage } from './pages/admin/AdminPurchaseVerification';
import { AdminRedemptionsPage } from './pages/admin/AdminRedemptions';
import { AdminTransactionsPage } from './pages/admin/AdminTransactions';
import { AdminPaymentSettingsPage } from './pages/admin/AdminPaymentSettings';
import { AdminWebsiteSettingsPage } from './pages/admin/AdminWebsiteSettings';
import { AdminActivityLogsPage } from './pages/admin/AdminActivityLogs';

// Layout wrappers
const PublicLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-navy-950 text-slate-100">
      <VirtualDisclosureBanner />
      <Navbar />
      <CryptoTickerBar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

const ProtectedUserLayout: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center text-slate-400">
        Authenticating session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-navy-950 text-slate-100">
      <VirtualDisclosureBanner />
      <Navbar />
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        <div className="hidden md:block">
          <Sidebar mode="user" />
        </div>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
};

const ProtectedAdminLayout: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center text-slate-400">
        Verifying administrator credentials...
      </div>
    );
  }

  if (!user || !user.is_staff) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-navy-950 text-slate-100">
      <div className="bg-purple-900/60 border-b border-purple-500/30 px-4 py-1.5 text-center text-xs font-semibold text-purple-200">
        🛡️ Payoneer Crypto US — Administrator Operations Mode
      </div>
      <Navbar />
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        <div className="hidden md:block">
          <Sidebar mode="admin" />
        </div>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/markets" element={<CryptoMarkets />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/terms" element={<TermsAndPrivacy />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/verify-email" element={<EmailVerification />} />
          </Route>

          {/* User Dashboard Routes */}
          <Route path="/dashboard" element={<ProtectedUserLayout />}>
            <Route index element={<UserOverview />} />
            <Route path="buy" element={<BuyCrypto />} />
            <Route path="assets" element={<MyVirtualAssets />} />
            <Route path="purchases" element={<PurchaseHistory />} />
            <Route path="redemptions" element={<RedemptionRequests />} />
            <Route path="transactions" element={<TransactionHistory />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="settings" element={<ProfileSettings />} />
          </Route>

          {/* Admin Dashboard Routes */}
          <Route path="/admin" element={<ProtectedAdminLayout />}>
            <Route index element={<AdminAnalyticsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="cryptos" element={<AdminCryptosPage />} />
            <Route path="balances" element={<AdminBalanceManagementPage />} />
            <Route path="purchases" element={<AdminPurchaseVerificationPage />} />
            <Route path="redemptions" element={<AdminRedemptionsPage />} />
            <Route path="transactions" element={<AdminTransactionsPage />} />
            <Route path="payments" element={<AdminPaymentSettingsPage />} />
            <Route path="settings" element={<AdminWebsiteSettingsPage />} />
            <Route path="activity-logs" element={<AdminActivityLogsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
