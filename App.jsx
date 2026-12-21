import { useState } from 'react';
import { StoreProvider } from './lib/store';
import { AuthProvider, useAuth } from './lib/auth';
import { ToastProvider } from './components/Toast';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Inventory from './pages/Inventory';
import Sales from './pages/Sales';
import Analytics from './pages/Analytics';
import Customers from './pages/Customers';
import Settings from './pages/Settings';
import AuthPage from './pages/AuthPage';

const TITLES = {
  dashboard: { title: 'Dashboard', sub: 'Overview of your business performance' },
  products: { title: 'Products', sub: 'Manage your product catalog' },
  inventory: { title: 'Inventory', sub: 'Track and adjust stock levels' },
  sales: { title: 'Sales', sub: 'Create and review transactions' },
  analytics: { title: 'Analytics', sub: 'Insights into sales and stock' },
  customers: { title: 'Customers', sub: 'Customer relationships and history' },
  settings: { title: 'Settings', sub: 'Business configuration' },
};

function AppInner() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = (id) => {
    setPage(id);
    setSidebarOpen(false);
  };

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-spinner lg" />
      </div>
    );
  }

  if (!user) {
    return (
      <ToastProvider>
        <AuthPage />
      </ToastProvider>
    );
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard onNavigate={navigate} />;
      case 'products': return <Products />;
      case 'inventory': return <Inventory />;
      case 'sales': return <Sales />;
      case 'analytics': return <Analytics />;
      case 'customers': return <Customers />;
      case 'settings': return <Settings />;
      default: return <Dashboard onNavigate={navigate} />;
    }
  };

  const meta = TITLES[page] || TITLES.dashboard;

  return (
    <StoreProvider userId={user.id}>
      <ToastProvider>
        <div className="app">
          <Sidebar active={page} onNavigate={navigate} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <div className="main">
            <Topbar
              title={meta.title}
              subtitle={meta.sub}
              onMenu={() => setSidebarOpen(true)}
              onNavigate={navigate}
            />
            <main className="content">{renderPage()}</main>
          </div>
        </div>
      </ToastProvider>
    </StoreProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}

export default App;
