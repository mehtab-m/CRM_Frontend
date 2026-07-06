import { useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { DataProvider } from './context/DataContext';

import { LandingPage } from './pages/landing/LandingPage';
import { Login } from './pages/auth/Login';
import { Signup } from './pages/auth/Signup';

import { AdminDashboard } from './pages/admin/Dashboard';
import { AdminChats } from './pages/admin/Chats';
import { AdminOrders } from './pages/admin/Orders';
import { AdminProducts } from './pages/admin/Products';
import { AdminCustomers } from './pages/admin/Customers';
import { AdminAutomation } from './pages/admin/Automation';
import { AdminAnalytics } from './pages/admin/Analytics';
import { AdminCampaigns } from './pages/admin/Campaigns';
import { AdminSettings } from './pages/admin/Settings';

import { SuperAdminDashboard } from './pages/superadmin/Dashboard';
import { SuperAdminBusinesses } from './pages/superadmin/Businesses';
import { SuperAdminSubscriptions } from './pages/superadmin/Subscriptions';
import { SuperAdminRevenue } from './pages/superadmin/Revenue';
import { SuperAdminUsage } from './pages/superadmin/Usage';
import { SuperAdminSystem } from './pages/superadmin/System';
import { SuperAdminLogs } from './pages/superadmin/Logs';
import { SuperAdminSupport } from './pages/superadmin/Support';

type AppView = 'landing' | 'login' | 'signup' | 'dashboard';

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  const [currentPath, setCurrentPath] = useState('/admin/dashboard');
  const [user, setUser] = useState<any>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const handleLogin = (email: string, password: string) => {
    // In production, this would call your backend API
    console.log('Login:', email, password);

    // Check if super admin (temporary check for UI testing)
    const isSuperAdmin = email === 'superadmin@example.com';

    setUser({
      email,
      name: isSuperAdmin ? 'Super Admin' : 'Demo User',
      role: isSuperAdmin ? 'superadmin' : 'admin'
    });
    setView('dashboard');
    setCurrentPath(isSuperAdmin ? '/superadmin/dashboard' : '/admin/dashboard');
  };

  const handleSignup = (data: any) => {
    // In production, this would call your backend API
    console.log('Signup:', data);
    setUser({ email: data.email, name: data.fullName, business: data.businessName });
    setView('dashboard');
    setCurrentPath('/admin/dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setView('landing');
  };

  // If user is not logged in, show landing/auth pages
  if (!user && view === 'landing') {
    return (
      <LandingPage
        onGetStarted={() => setView('signup')}
        onLogin={() => setView('login')}
      />
    );
  }

  if (!user && view === 'login') {
    return (
      <Login
        onLogin={handleLogin}
        onSignup={() => setView('signup')}
        onBack={() => setView('landing')}
      />
    );
  }

  if (!user && view === 'signup') {
    return (
      <Signup
        onSignup={handleSignup}
        onLogin={() => setView('login')}
        onBack={() => setView('landing')}
      />
    );
  }

  // Dashboard view
  const userType = currentPath.startsWith('/superadmin') ? 'superadmin' : 'admin';

  const getPageTitle = () => {
    const titles: Record<string, string> = {
      '/admin/dashboard': 'Dashboard',
      '/admin/chats': 'Chats',
      '/admin/orders': 'Orders',
      '/admin/products': 'Products',
      '/admin/customers': 'Customers',
      '/admin/automation': 'Automation',
      '/admin/analytics': 'Analytics',
      '/admin/campaigns': 'Campaigns',
      '/admin/settings': 'Settings',
      '/superadmin/dashboard': 'Platform Overview',
      '/superadmin/businesses': 'Businesses',
      '/superadmin/subscriptions': 'Subscriptions',
      '/superadmin/revenue': 'Revenue Analytics',
      '/superadmin/usage': 'Usage Analytics',
      '/superadmin/system': 'System Settings',
      '/superadmin/logs': 'Logs & Activity',
      '/superadmin/support': 'Support Tickets',
    };
    return titles[currentPath] || 'Dashboard';
  };

  const renderPage = () => {
    switch (currentPath) {
      case '/admin/dashboard':
        return <AdminDashboard />;
      case '/admin/chats':
        return <AdminChats />;
      case '/admin/orders':
        return <AdminOrders onNavigateToChat={() => setCurrentPath('/admin/chats')} />;
      case '/admin/products':
        return <AdminProducts />;
      case '/admin/customers':
        return <AdminCustomers />;
      case '/admin/automation':
        return <AdminAutomation />;
      case '/admin/analytics':
        return <AdminAnalytics />;
      case '/admin/campaigns':
        return <AdminCampaigns />;
      case '/admin/settings':
        return <AdminSettings />;
      case '/superadmin/dashboard':
        return <SuperAdminDashboard />;
      case '/superadmin/businesses':
        return <SuperAdminBusinesses />;
      case '/superadmin/subscriptions':
        return <SuperAdminSubscriptions />;
      case '/superadmin/revenue':
        return <SuperAdminRevenue />;
      case '/superadmin/usage':
        return <SuperAdminUsage />;
      case '/superadmin/system':
        return <SuperAdminSystem />;
      case '/superadmin/logs':
        return <SuperAdminLogs />;
      case '/superadmin/support':
        return <SuperAdminSupport />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <DataProvider>
      <div className="flex h-screen bg-background overflow-hidden">
        <Sidebar
          userType={userType}
          currentPath={currentPath}
          onNavigate={setCurrentPath}
          isMobileOpen={isMobileSidebarOpen}
          onMobileClose={() => setIsMobileSidebarOpen(false)}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header
            title={getPageTitle()}
            userType={userType}
            onLogout={handleLogout}
            onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          />
          <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6">
            {renderPage()}
          </main>
        </div>
      </div>
    </DataProvider>
  );
}