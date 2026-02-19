
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar.tsx';
import { Home } from './components/Home.tsx';
import { NewProduct } from './components/NewProduct.tsx';
import { Checkout } from './components/Checkout.tsx';
import { Orders } from './components/Orders.tsx';
import { Products } from './components/Products.tsx';
import { SmartAssistant } from './components/SmartAssistant.tsx';
import { OnlineCatalog } from './components/OnlineCatalog.tsx';
import { Customers } from './components/Customers.tsx';
import { RegisterCustomer } from './components/RegisterCustomer.tsx';
import { Transactions } from './components/Transactions.tsx';
import { Analytics } from './components/Analytics.tsx';
import { Users } from './components/Users.tsx';
import { Settings } from './components/Settings.tsx';
import { Help } from './components/Help.tsx';
import { Login } from './components/Login.tsx';
import { AdminPanel } from './components/AdminPanel.tsx';
import { Account } from './components/Account.tsx';
import { AccessLogs } from './components/AccessLogs.tsx';
import { TerminatedUsers } from './components/TerminatedUsers.tsx';
import { Menu, ShieldAlert } from 'lucide-react';
import { backend } from './lib/backend.ts';
import { UserRole } from './types.ts';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>('staff');
  const [sessionUser, setSessionUser] = useState<any>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState('checkout'); 
  const [isAppLoading, setIsAppLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const session = await backend.getSession();
      if (session) {
        setUserRole(session.role as UserRole);
        setSessionUser(session);
        setIsLoggedIn(true);
        setActiveView('checkout');
      }
      setIsAppLoading(false);
    };
    checkSession();
  }, []);

  const handleLogin = async (role: UserRole) => {
    const session = await backend.getSession();
    setSessionUser(session);
    setUserRole(role);
    setIsLoggedIn(true);
    setActiveView('checkout');
  };

  const handleLogout = async () => {
    await backend.logout();
    setSessionUser(null);
    setIsLoggedIn(false);
    setIsSidebarOpen(false);
  };

  const handleNavigate = (view: string) => {
    const adminOnlyViews = ['users', 'admin-panel', 'access-logs', 'revocation-archive'];
    const isAdmin = userRole === 'admin' || userRole === 'super-admin';
    
    if (adminOnlyViews.includes(view) && !isAdmin) {
      alert("Access Denied: Administrative privileges required.");
      setActiveView('checkout');
      return;
    }

    setActiveView(view);
    setIsSidebarOpen(false);
  };

  if (isAppLoading) {
    return (
      <div className="h-screen w-full bg-[#2d3748] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-white/20 border-t-emerald-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-white overflow-hidden font-sans text-slate-800">
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[40] lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className={`
        fixed inset-y-0 left-0 z-[50] transform transition-transform duration-300 ease-in-out
        lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <Sidebar 
          activeView={activeView} 
          onNavigate={handleNavigate} 
          onLogout={handleLogout}
          userRole={userRole} 
        />
      </div>

      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 text-slate-600"
            >
              <Menu size={24} />
            </button>
            <span className="font-bold text-sm text-slate-800 uppercase tracking-tight">{activeView}</span>
          </div>
        </div>

        <div className="flex-1 h-full overflow-hidden flex flex-col">
          {activeView === 'home' && <Home onNavigate={handleNavigate} />}
          {activeView === 'account' && <Account userRole={userRole} onLogout={handleLogout} />}
          {activeView === 'admin-panel' && <AdminPanel onBack={() => setActiveView('home')} onNavigateToUsers={() => setActiveView('users')} onNavigateToLogs={() => setActiveView('access-logs')} onNavigateToTerminated={() => setActiveView('revocation-archive')} />}
          {activeView === 'new-product' && <NewProduct onBack={() => setActiveView('home')} onProductCreated={() => setActiveView('products')} />}
          {activeView === 'checkout' && <Checkout />}
          {activeView === 'orders' && <Orders onBack={() => setActiveView('settings')} sessionUser={sessionUser} userRole={userRole} />}
          {activeView === 'products' && <Products userRole={userRole} sessionUser={sessionUser} onBack={() => setActiveView('settings')} />}
          {activeView === 'smart-assistant' && <SmartAssistant />}
          {activeView === 'online-catalog' && <OnlineCatalog onBack={() => setActiveView('settings')} />}
          {activeView === 'customers' && (
            <Customers 
              onRegister={() => setActiveView('register-customer')} 
              onSelectCustomer={() => setActiveView('register-customer')}
            />
          )}
          {activeView === 'register-customer' && <RegisterCustomer onBack={() => setActiveView('customers')} onNewOrder={() => setActiveView('checkout')} sessionUser={sessionUser} />}
          {activeView === 'transactions' && <Transactions onBack={() => setActiveView('settings')} />}
          {activeView === 'analytics' && <Analytics onBack={() => setActiveView('settings')} />}
          {activeView === 'users' && <Users userRole={userRole} onAccountDeleted={handleLogout} />}
          {activeView === 'access-logs' && <AccessLogs onBack={() => setActiveView('admin-panel')} />}
          {activeView === 'revocation-archive' && <TerminatedUsers onBack={() => setActiveView('admin-panel')} />}
          {activeView === 'settings' && <Settings onNavigate={handleNavigate} />}
          {activeView === 'help' && <Help />}
        </div>
      </div>
    </div>
  );
};

export default App;
