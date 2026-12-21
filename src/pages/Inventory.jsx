import { useMemo, useState } from 'react';
import { Warehouse, Search, ArrowDownLeft, ArrowUpRight, Sliders, AlertTriangle, PackageX } from 'lucide-react';
import { useStore } from '../lib/store';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { ExportButton } from '../components/Export';
import { formatINR, formatDate } from '../lib/format';

export default function Inventory() {
  const { products, movements, adjustStock } = useStore();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('stock');
  const [adjustProduct, setAdjustProduct] = useState(null);
  const [adjustForm, setAdjustForm] = useState({ type: 'in', quantity: '', note: '' });

  const stock = useMemo(() => {
    return (products || []).filter((p) =>
      !query || p.name.toLowerCase().includes(query.toLowerCase()) || p.sku.toLowerCase().includes(query.toLowerCase())
    );
  }, [products, query]);

  const lowStock = (products || []).filter((p) => p.quantity <= p.reorderLevel && p.quantity > 0);
  const outStock = (products || []).filter((p) => p.quantity === 0);

  const filteredMoves = useMemo(() => {
    return (movements || []).filter((m) =>
      !query || m.productName.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 80);
  }, [movements, query]);

  const openAdjust = (p, type) => {
    setAdjustProduct(p);
    setAdjustForm({ type, quantity: '', note: '' });
  };

  const submitAdjust = () => {
    const qty = Number(adjustForm.quantity);
    if (!qty || qty <= 0) { toast.error('Enter a valid quantity'); return; }
    const delta = adjustForm.type === 'in' ? qty : -qty;
    adjustStock(adjustProduct.id, delta, adjustForm.note || (adjustForm.type === 'in' ? 'Stock received' : 'Stock removed'));
    toast.success(`Stock ${adjustForm.type === 'in' ? 'added' : 'removed'} successfully`);
    setAdjustProduct(null);
  };

  const totalUnits = (products || []).reduce((s, p) => s + p.quantity, 0);
  const totalValue = (products || []).reduce((s, p) => s + p.price * p.quantity, 0);

  return (
    <div className="fade-in">
      <div className="page-head">
        <div>
          <h3>Inventory Management</h3>
          <p>Track stock levels, movements and alerts.</p>
        </div>
        <ExportButton
          filename="inventory.csv"
          rows={stock}
          headers={[
            { label: 'Product', value: (r) => r.name },
            { label: 'SKU', value: (r) => r.sku },
            { label: 'Category', value: (r) => r.category },
            { label: 'Quantity', value: (r) => r.quantity },
            { label: 'Reorder Level', value: (r) => r.reorderLevel },
            { label: 'Stock Value', value: (r) => r.price * r.quantity },
            { label: 'Status', value: (r) => r.quantity === 0 ? 'Out of stock' : r.quantity <= r.reorderLevel ? 'Low stock' : 'In stock' },
          ]}
        />
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon icon-blue"><Warehouse size={22} /></div>
          <div className="stat-label">Total Units</div>
          <div className="stat-value">{totalUnits.toLocaleString('en-IN')}</div>
          <div className="stat-foot">Across {products.length} products</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon icon-teal"><Sliders size={22} /></div>
          <div className="stat-label">Stock Value</div>
          <div className="stat-value">{formatINR(totalValue)}</div>
          <div className="stat-foot">Current inventory worth</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon icon-amber"><AlertTriangle size={22} /></div>
          <div className="stat-label">Low Stock</div>
          <div className="stat-value">{lowStock.length}</div>
          <div className="stat-foot">Need restocking soon</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon icon-red"><PackageX size={22} /></div>
          <div className="stat-label">Out of Stock</div>
          <div className="stat-value">{outStock.length}</div>
          <div className="stat-foot">Unavailable items</div>
        </div>
      </div>

      {(lowStock.length > 0 || outStock.length > 0) && (
        <div className="panel" style={{ borderColor: 'var(--amber-500)' }}>
          <div className="panel-head">
            <div className="row"><AlertTriangle size={18} style={{ color: 'var(--amber-500)' }} /><h4>Stock Alerts</h4></div>
          </div>
          <div className="panel-body no-pad">
            <div className="table-wrap">
              <table className="data">
                <thead><tr><th>Product</th><th>SKU</th><th style={{ textAlign: 'right' }}>Current</th><th style={{ textAlign: 'right' }}>Reorder At</th><th>Status</th><th style={{ textAlign: 'right' }}>Action</th></tr></thead>
                <tbody>
                  {[...outStock, ...lowStock].map((p) => (
                    <tr key={p.id}>
                      <td className="cell-strong">{p.name}</td>
                      <td className="cell-mono">{p.sku}</td>
                      <td className="text-right">{p.quantity}</td>
                      <td className="text-right">{p.reorderLevel}</td>
                      <td>{p.quantity === 0 ? <span className="badge badge-red">Out of stock</span> : <span className="badge badge-amber">Low stock</span>}</td>
                      <td className="text-right"><button className="btn btn-primary btn-sm" onClick={() => openAdjust(p, 'in')}><ArrowDownLeft size={14} /> Restock</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <div className="panel">
        <div className="panel-head">
          <div className="row" style={{ gap: 4 }}>
            <button className={`btn btn-sm ${tab === 'stock' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('stock')}>Stock Levels</button>
            <button className={`btn btn-sm ${tab === 'movements' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('movements')}>Stock Movements</button>
          </div>
          <div className="search-mini" style={{ maxWidth: 280 }}>
            <Search size={16} />
            <input placeholder="Search..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>
        <div className="panel-body no-pad">
          {tab === 'stock' && (
            stock.length === 0 ? <EmptyState icon={Warehouse} title="No products" message="Add products to track inventory." /> : (
              <div className="table-wrap">
                <table className="data">
                  <thead><tr><th>Product</th><th>Category</th><th style={{ textAlign: 'right' }}>In Stock</th><th style={{ textAlign: 'right' }}>Value</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
                  <tbody>
                    {stock.map((p) => (
                      <tr key={p.id}>
                        <td className="cell-strong">{p.name}</td>
                        <td><span className="badge badge-blue">{p.category}</span></td>
                        <td className="text-right">{p.quantity}</td>
                        <td className="text-right">{formatINR(p.price * p.quantity)}</td>
                        <td>{p.quantity === 0 ? <span className="badge badge-red">Out</span> : p.quantity <= p.reorderLevel ? <span className="badge badge-amber">Low</span> : <span className="badge badge-green">OK</span>}</td>
                        <td className="text-right">
                          <div className="row" style={{ justifyContent: 'flex-end' }}>
                            <button className="btn btn-ghost btn-sm" onClick={() => openAdjust(p, 'in')}><ArrowDownLeft size={14} /> In</button>
                            <button className="btn btn-ghost btn-sm" onClick={() => openAdjust(p, 'out')}><ArrowUpRight size={14} /> Out</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
          {tab === 'movements' && (
            filteredMoves.length === 0 ? <EmptyState title="No movements yet" message="Stock adjustments and sales will appear here." /> : (
              <div className="table-wrap">
                <table className="data">
                  <thead><tr><th>Date</th><th>Product</th><th>Type</th><th style={{ textAlign: 'right' }}>Quantity</th><th>Note</th></tr></thead>
                  <tbody>
                    {filteredMoves.map((m) => (
                      <tr key={m.id}>
                        <td className="text-muted">{formatDate(m.date)}</td>
                        <td className="cell-strong">{m.productName}</td>
                        <td>
                          {m.type === 'in' && <span className="badge badge-green"><ArrowDownLeft size={12} /> Stock In</span>}
                          {m.type === 'out' && <span className="badge badge-red"><ArrowUpRight size={12} /> Stock Out</span>}
                          {m.type === 'adjustment' && <span className="badge badge-gray"><Sliders size={12} /> Adjustment</span>}
                        </td>
                        <td className="text-right cell-strong">{m.quantity}</td>
                        <td className="text-muted">{m.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </div>
      </div>

      <Modal
        open={!!adjustProduct}
        onClose={() => setAdjustProduct(null)}
        title={`Adjust stock — ${adjustProduct?.name || ''}`}
        subtitle={`Current quantity: ${adjustProduct?.quantity || 0}`}
        footer={<>
          <button className="btn btn-ghost" onClick={() => setAdjustProduct(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={submitAdjust}>Save Adjustment</button>
        </>}
      >
        <div className="form-grid">
          <div className="field full">
            <label>Movement Type</label>
            <div className="row">
              <button className={`btn ${adjustForm.type === 'in' ? 'btn-teal' : 'btn-ghost'}`} onClick={() => setAdjustForm({ ...adjustForm, type: 'in' })}><ArrowDownLeft size={15} /> Stock In</button>
              <button className={`btn ${adjustForm.type === 'out' ? 'btn-danger' : 'btn-ghost'}`} onClick={() => setAdjustForm({ ...adjustForm, type: 'out' })}><ArrowUpRight size={15} /> Stock Out</button>
            </div>
          </div>
          <div className="field full">
            <label>Quantity</label>
            <input type="number" min="1" value={adjustForm.quantity} onChange={(e) => setAdjustForm({ ...adjustForm, quantity: e.target.value })} placeholder="Enter quantity" />
          </div>
          <div className="field full">
            <label>Note (optional)</label>
            <input value={adjustForm.note} onChange={(e) => setAdjustForm({ ...adjustForm, note: e.target.value })} placeholder="Reason for adjustment" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
