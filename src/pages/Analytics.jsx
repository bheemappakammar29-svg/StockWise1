import { useMemo, useState } from 'react';
import { TrendingUp, BarChart3, IndianRupee, Award, Activity, Calendar } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, Cell, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Legend, LineChart, Line } from 'recharts';
import { useStore } from '../lib/store';
import { formatINR } from '../lib/format';

export default function Analytics() {
  const { sales, products } = useStore();
  const [range, setRange] = useState('monthly');

  const rangeData = useMemo(() => {
    const now = new Date();
    const buckets = [];
    if (range === 'daily') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now); d.setDate(now.getDate() - i);
        const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
        const daySales = (sales || []).filter((s) => {
          const sd = new Date(s.date);
          return sd.toDateString() === d.toDateString();
        });
        buckets.push({ name: label, revenue: daySales.reduce((s, x) => s + x.total, 0), orders: daySales.length });
      }
    } else if (range === 'weekly') {
      for (let i = 3; i >= 0; i--) {
        const end = new Date(now); end.setDate(now.getDate() - i * 7);
        const start = new Date(end); start.setDate(end.getDate() - 6);
        const label = `Wk ${4 - i}`;
        const wkSales = (sales || []).filter((s) => {
          const sd = new Date(s.date);
          return sd >= start && sd <= end;
        });
        buckets.push({ name: label, revenue: wkSales.reduce((s, x) => s + x.total, 0), orders: wkSales.length });
      }
    } else {
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const label = d.toLocaleDateString('en-IN', { month: 'short' });
        const mSales = (sales || []).filter((s) => {
          const sd = new Date(s.date);
          return sd.getFullYear() === d.getFullYear() && sd.getMonth() === d.getMonth();
        });
        buckets.push({ name: label, revenue: mSales.reduce((s, x) => s + x.total, 0), orders: mSales.length });
      }
    }
    return buckets;
  }, [sales, range]);

  const bestSellers = useMemo(() => {
    const map = {};
    (sales || []).forEach((s) => s.items.forEach((it) => {
      map[it.productId] = map[it.productId] || { name: it.name, qty: 0, revenue: 0 };
      map[it.productId].qty += it.quantity;
      map[it.productId].revenue += it.subtotal;
    }));
    return Object.values(map).sort((a, b) => b.qty - a.qty).slice(0, 5);
  }, [sales]);

  const categoryRevenue = useMemo(() => {
    const map = {};
    (sales || []).forEach((s) => s.items.forEach((it) => {
      const p = (products || []).find((x) => x.id === it.productId);
      const cat = p?.category || 'Other';
      map[cat] = (map[cat] || 0) + it.subtotal;
    }));
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [sales, products]);

  const movementTrend = useMemo(() => {
    const days = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now); d.setDate(now.getDate() - i);
      const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      const daySales = (sales || []).filter((s) => new Date(s.date).toDateString() === d.toDateString());
      const itemsSold = daySales.reduce((s, x) => s + x.items.reduce((a, b) => a + b.quantity, 0), 0);
      days.push({ name: label, items: itemsSold });
    }
    return days;
  }, [sales]);

  const totalRevenue = (sales || []).reduce((s, x) => s + x.total, 0);
  const avgOrder = (sales || []).length ? totalRevenue / sales.length : 0;
  const pieColors = ['#2563eb', '#0d9488', '#f59e0b', '#8b5cf6', '#ef4444', '#22c55e'];

  return (
    <div className="fade-in">
      <div className="page-head">
        <div>
          <h3>Analytics</h3>
          <p>Deep insights into your sales and stock performance.</p>
        </div>
        <div className="row" style={{ gap: 4 }}>
          <Calendar size={15} style={{ color: 'var(--navy-400)' }} />
          <button className={`btn btn-sm ${range === 'daily' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setRange('daily')}>Daily</button>
          <button className={`btn btn-sm ${range === 'weekly' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setRange('weekly')}>Weekly</button>
          <button className={`btn btn-sm ${range === 'monthly' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setRange('monthly')}>Monthly</button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon icon-blue"><IndianRupee size={22} /></div><div className="stat-label">Total Revenue</div><div className="stat-value">{formatINR(totalRevenue)}</div><div className="stat-foot">All time</div></div>
        <div className="stat-card"><div className="stat-icon icon-teal"><TrendingUp size={22} /></div><div className="stat-label">Avg Order Value</div><div className="stat-value">{formatINR(avgOrder)}</div><div className="stat-foot">Per transaction</div></div>
        <div className="stat-card"><div className="stat-icon icon-green"><BarChart3 size={22} /></div><div className="stat-label">Total Orders</div><div className="stat-value">{(sales || []).length}</div><div className="stat-foot">All time</div></div>
        <div className="stat-card"><div className="stat-icon icon-amber"><Award size={22} /></div><div className="stat-label">Top Seller</div><div className="stat-value" style={{ fontSize: 16 }}>{bestSellers[0]?.name || '—'}</div><div className="stat-foot">{bestSellers[0] ? `${bestSellers[0].qty} units sold` : 'No sales'}</div></div>
      </div>

      <div className="panel" style={{ marginBottom: 22 }}>
        <div className="panel-head"><div><h4>Sales Trend</h4><p>Revenue over the selected period</p></div></div>
        <div className="panel-body">
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rangeData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="a1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0d9488" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#0d9488" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => '₹' + (v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v)} />
                <Tooltip formatter={(v) => formatINR(v)} contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="#0d9488" strokeWidth={2.5} fill="url(#a1)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head"><div><h4>Best-Selling Products</h4><p>Top 5 by units sold</p></div><Award size={18} style={{ color: 'var(--amber-500)' }} /></div>
          <div className="panel-body">
            {bestSellers.length === 0 ? (
              <div className="empty"><h5>No sales data yet</h5><p>Best sellers will appear here.</p></div>
            ) : (
              <div className="chart-wrap" style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bestSellers} layout="vertical" margin={{ left: 10, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={110} />
                    <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }} />
                    <Bar dataKey="qty" radius={[0, 6, 6, 0]} name="Units sold">
                      {bestSellers.map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><div><h4>Revenue by Category</h4><p>Sales distribution</p></div></div>
          <div className="panel-body">
            {categoryRevenue.length === 0 ? (
              <div className="empty"><h5>No data</h5></div>
            ) : (
              <div className="chart-wrap" style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryRevenue} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3}>
                      {categoryRevenue.map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => formatINR(v)} contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head"><div><h4>Stock Movement Analysis</h4><p>Items sold over the last 14 days</p></div><Activity size={18} style={{ color: 'var(--blue-600)' }} /></div>
        <div className="panel-body">
          <div className="chart-wrap" style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={movementTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Line type="monotone" dataKey="items" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 6 }} name="Items sold" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
