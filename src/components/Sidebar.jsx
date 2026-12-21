import {
  LayoutDashboard, Package, Warehouse, ShoppingCart, BarChart3,
  Users, Settings as SettingsIcon, X, Boxes,
} from 'lucide-react';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, section: 'Main' },
  { id: 'products', label: 'Products', icon: Package, section: 'Inventory' },
  { id: 'inventory', label: 'Inventory', icon: Warehouse, section: 'Inventory' },
  { id: 'sales', label: 'Sales', icon: ShoppingCart, section: 'Operations' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, section: 'Operations' },
  { id: 'customers', label: 'Customers', icon: Users, section: 'Operations' },
  { id: 'settings', label: 'Settings', icon: SettingsIcon, section: 'System' },
];

export default function Sidebar({ active, onNavigate, open, onClose }) {
  let lastSection = '';
  return (
    <>
      <div className={`sidebar-backdrop ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="logo-badge"><Boxes size={22} /></div>
          <div>
            <h1>StockWise</h1>
            <span>Inventory & Sales</span>
          </div>
          <button className="modal-close" style={{ marginLeft: 'auto', color: 'var(--navy-400)', display: open ? 'block' : 'none' }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <nav className="sidebar-nav">
          {NAV.map((item) => {
            const showSection = item.section !== lastSection;
            lastSection = item.section;
            return (
              <div key={item.id}>
                {showSection && <div className="sidebar-section">{item.section}</div>}
                <button
                  className={`nav-item ${active === item.id ? 'active' : ''}`}
                  onClick={() => onNavigate(item.id)}
                >
                  <item.icon size={19} />
                  {item.label}
                </button>
              </div>
            );
          })}
        </nav>
        <div className="sidebar-footer">StockWise v1.0 · © 2026</div>
      </aside>
    </>
  );
}
