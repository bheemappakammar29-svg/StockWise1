import { useMemo } from 'react';
import {
  Package, IndianRupee, ShoppingCart, AlertTriangle, TrendingUp, ArrowUpRight, ArrowDownRight, Boxes, Wallet,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Cell } from 'recharts';
import { useStore } from '../lib/store';
import { formatINR, formatDate, formatNumber } from '../lib/format';

export default function Dashboard({ onNavigate }) {
  const { products, sales, customers } = useStore();

  const stats = useMemo(() => {
    const totalProducts = (products || []).length;
    const stockValue = (products || []).reduce((s, p) => s + p.price * p.quantity, 0);
    const totalSales = (sales || []).length;
    const revenue = (sales || []).reduce((s, x) => s + x.total, 0);
    const lowStock = (products || []).filter((p) => p.quantity <= (p.reorderLevel || 0) && p.quantity > 0).length;
    const outStock = (products || []).filter((p) => p.quantity === 0).length;
    return { totalProducts, stockValue, totalSales, revenue, lowStock, outStock };
  }, [products, sales]);

  const monthlyData = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleDateString('en-IN', { month: 'short' });
      const monthSales = (sales || []).filter((s) => {
        const sd = new Date(s.date);
        return sd.getFullYear() === d.getFullYear() && sd.getMonth() === d.getMonth();
      });
      months.push({
        name: label,
        revenue: monthSales.reduce((sum, x) => sum + x.total, 0),
        orders: monthSales.length,
      });
    }
    return months;
  }, [sales]);

  const categoryData = useMemo(() => {
    const map = {};
    (products || []).forEach((p) => {
      map[p.category] = (map[p.category] || 0) + p.quantity;
    });
    return Object.entries(map).map(([name, qty]) => ({ name, qty })).sort((a, b) => b.qty - a.qty).slice(0, 6);
  }, [products]);

  const recentSales = (sales || []).slice(0, 6);
  const barColors = ['#2563eb', '#0d9488', '#f59e0b', '#8b5cf6', '#ef4444', '#22c55e'];

  return (
    <div className="fade-in">
      <div className="page-head">
        <div>
          <h3>Welcome back to your dashboard</h3>
          <p>Here's what's happening with your inventory and sales today.</p>
        </div>
        <button className="btn btn-primary" onClick={() => onNavigate('sales')}>
          <ShoppingCart size={16} /> New Sale
        </button>
      </div>

      <div className="stats-grid">
        <StatCard icon={Package} color="blue" label="Total Products" value={formatNumber(stats.totalProducts)} foot={`${stats.outStock} out of stock`} />
        <StatCard icon={Wallet} color="teal" label="Stock Value" value={formatINR(stats.stockValue)} foot="Current inventory worth" />
        <StatCard icon={IndianRupee} color="green" label="Total Revenue" value={formatINR(stats.revenue)} foot={`${stats.totalSales} sales recorded`} />
        <StatCard icon={AlertTriangle} color="amber" label="Low Stock Alerts" value={formatNumber(stats.lowStock + stats.outStock)} foot={`${stats.lowStock} low · ${stats.outStock} out`} />
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head">
            <div>
              <h4>Monthly Sales Revenue</h4>
              <p>Last 6 months performance</p>
            </div>
            <div className="row">
              <TrendingUp size={16} style={{ color: 'var(--green-500)' }} />
              <span className="text-sm" style={{ color: 'var(--green-500)', fontWeight: 600 }}>
                {formatINR(monthlyData.reduce((s, m) => s + m.revenue, 0))}
              </span>
            </div>
          </div>
          <div className="panel-body">
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => '₹' + (v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v)} />
                  <Tooltip formatter={(v) => formatINR(v)} contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }} />
                  <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2.5} fill="url(#rev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h4>Inventory Overview</h4>
              <p>Stock by category</p>
            </div>
            <Boxes size={18} style={{ color: 'var(--teal-600)' }} />
          </div>
          <div className="panel-body">
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }} />
                  <Bar dataKey="qty" radius={[6, 6, 0, 0]}>
                    {categoryData.map((_, i) => <Cell key={i} fill={barColors[i % barColors.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h4>Recent Transactions</h4>
            <p>Latest sales activity</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('sales')}>View all</button>
        </div>
        <div className="panel-body no-pad">
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Receipt</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {recentSales.length === 0 && (
                  <tr><td colSpan={6}><div className="empty"><h5>No sales yet</h5><p>Create your first sale to see it here.</p></div></td></tr>
                )}
                {recentSales.map((s) => {
                  const cust = (customers || []).find((c) => c.id === s.customerId);
                  return (
                    <tr key={s.id}>
                      <td className="cell-strong">{s.receiptNo}</td>
                      <td>{cust ? cust.name : 'Walk-in Customer'}</td>
                      <td>{s.items.length} item{s.items.length > 1 ? 's' : ''}</td>
                      <td className="text-muted">{formatDate(s.date)}</td>
                      <td><span className="badge badge-green"><ArrowUpRight size={12} /> Completed</span></td>
                      <td className="text-right cell-strong">{formatINR(s.total)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, color, label, value, foot }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon icon-${color}`}><Icon size={22} /></div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {foot && <div className="stat-foot">{foot}</div>}
    </div>
  );
}
