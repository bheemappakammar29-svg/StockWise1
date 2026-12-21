import { useState, useRef, useEffect } from 'react';
import { Menu, Search, Bell, X, Package, ShoppingCart, LogOut } from 'lucide-react';
import { useStore } from '../lib/store';
import { useAuth } from '../lib/auth';
import { formatINR } from '../lib/format';
import { useToast } from './Toast';

export default function Topbar({ title, subtitle, onMenu, onNavigate, onOpenSearch }) {
  const { products, sales } = useStore();
  const { user, signOut } = useAuth();
  const toast = useToast();
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const notifRef = useRef(null);
  const searchRef = useRef(null);
  const userRef = useRef(null);

  const initials = (user?.email || 'AD').slice(0, 2).toUpperCase();

  const handleSignOut = async () => {
    await signOut();
    toast.info('Signed out successfully');
  };

  const lowStock = (products || []).filter((p) => p.quantity <= (p.reorderLevel || 0) && p.quantity > 0);
  const outStock = (products || []).filter((p) => p.quantity === 0);
  const notifications = [
    ...outStock.slice(0, 4).map((p) => ({ type: 'out', title: p.name, sub: 'Out of stock', color: 'red' })),
    ...lowStock.slice(0, 4).map((p) => ({ type: 'low', title: p.name, sub: `Only ${p.quantity} left`, color: 'amber' })),
  ];
  const notifCount = notifications.length;

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (userRef.current && !userRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const results = query.trim().length > 0
    ? [
        ...(products || []).filter((p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.sku.toLowerCase().includes(query.toLowerCase()) ||
          p.category.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 4).map((p) => ({ kind: 'Product', title: p.name, sub: `${p.sku} · ${formatINR(p.price)}`, nav: 'products', icon: Package, color: 'blue' })),
        ...(sales || []).filter((s) => s.receiptNo.toLowerCase().includes(query.toLowerCase())).slice(0, 3).map((s) => ({ kind: 'Sale', title: s.receiptNo, sub: formatINR(s.total), nav: 'sales', icon: ShoppingCart, color: 'teal' })),
      ]
    : [];

  return (
    <header className="topbar">
      <button className="btn btn-icon menu-btn" onClick={onMenu}><Menu size={20} /></button>
      <div>
        <h2>{title}</h2>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>

      <button
        className="btn btn-icon topbar-icon-btn mobile-search-btn"
        aria-label="Search"
        onClick={() => setMobileSearchOpen((o) => !o)}
      >
        <Search size={18} />
      </button>

      <div className={`topbar-search ${mobileSearchOpen ? 'mobile-open' : ''}`} ref={searchRef}>
        <Search size={17} />
        <input
          placeholder="Search products, sales..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); setSearchOpen(true); }}
          onFocus={() => setSearchOpen(true)}
          onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
        />
        {searchOpen && query && (
          <div className="search-results">
            <div className="sr-head">Search results</div>
            {results.length === 0 && <div style={{ padding: 20, color: 'var(--navy-400)', fontSize: 13, textAlign: 'center' }}>No matches found</div>}
            {results.map((r, i) => (
              <div key={i} className="sr-item" onClick={() => { onNavigate(r.nav); setSearchOpen(false); setQuery(''); }}>
                <div className={`sr-icon icon-${r.color}`}><r.icon size={17} /></div>
                <div>
                  <div className="sr-title">{r.title}</div>
                  <div className="sr-sub">{r.kind} · {r.sub}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ position: 'relative' }} ref={notifRef}>
        <button className="topbar-icon-btn" onClick={() => setNotifOpen((o) => !o)}>
          <Bell size={18} />
          {notifCount > 0 && <span className="badge">{notifCount}</span>}
        </button>
        {notifOpen && (
          <div className="notif-panel">
            <div className="np-head">
              <span>Notifications</span>
              <button className="modal-close" onClick={() => setNotifOpen(false)}><X size={16} /></button>
            </div>
            {notifications.length === 0 && (
              <div style={{ padding: 28, textAlign: 'center', color: 'var(--navy-400)', fontSize: 13 }}>All good — no alerts</div>
            )}
            {notifications.map((n, i) => (
              <div key={i} className="np-item" onClick={() => { onNavigate('inventory'); setNotifOpen(false); }}>
                <div className={`np-icon icon-${n.color}`}><Bell size={16} /></div>
                <div className="np-text">
                  <strong>{n.title}</strong>
                  <div className="np-time">{n.sub}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ position: 'relative' }} ref={userRef}>
        <button className="topbar-avatar" onClick={() => setUserMenuOpen((o) => !o)}>
          {initials}
        </button>
        {userMenuOpen && (
          <div className="notif-panel" style={{ width: 240 }}>
            <div className="np-head" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
              <span style={{ fontSize: 13 }}>{user?.email || 'User'}</span>
              <span className="text-sm text-muted">Signed in</span>
            </div>
            <button className="np-item" style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' }} onClick={handleSignOut}>
              <div className="np-icon icon-red"><LogOut size={16} /></div>
              <div className="np-text"><strong>Sign Out</strong></div>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
