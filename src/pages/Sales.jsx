import { useMemo, useState } from 'react';
import { ShoppingCart, Plus, Search, Eye, Trash2, Receipt, X, Printer } from 'lucide-react';
import { useStore } from '../lib/store';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { ExportButton } from '../components/Export';
import { formatINR, formatDate, formatDateTime } from '../lib/format';

export default function Sales() {
  const { products, customers, sales, createSale } = useStore();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewSale, setViewSale] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  // sale form state
  const [customerId, setCustomerId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [lines, setLines] = useState([{ productId: '', quantity: 1 }]);
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    return (sales || []).filter((s) => {
      if (!query) return true;
      const cust = (customers || []).find((c) => c.id === s.customerId);
      const q = query.toLowerCase();
      return s.receiptNo.toLowerCase().includes(q) || (cust && cust.name.toLowerCase().includes(q));
    });
  }, [sales, customers, query]);

  const availableProducts = (products || []).filter((p) => p.quantity > 0);

  const addLine = () => setLines([...lines, { productId: '', quantity: 1 }]);
  const removeLine = (i) => setLines(lines.filter((_, idx) => idx !== i));
  const updateLine = (i, key, val) => setLines(lines.map((l, idx) => (idx === i ? { ...l, [key]: val } : l)));

  const lineSubtotal = (l) => {
    const p = (products || []).find((x) => x.id === l.productId);
    return p ? p.price * Number(l.quantity || 0) : 0;
  };
  const total = lines.reduce((s, l) => s + lineSubtotal(l), 0);

  const openNew = () => {
    setCustomerId('');
    setPaymentMethod('Cash');
    setLines([{ productId: '', quantity: 1 }]);
    setErrors({});
    setModalOpen(true);
  };

  const submitSale = () => {
    const e = {};
    const validLines = lines.filter((l) => l.productId);
    if (validLines.length === 0) e.lines = 'Add at least one product';
    validLines.forEach((l, i) => {
      const p = (products || []).find((x) => x.id === l.productId);
      if (!p) { e[`qty-${i}`] = 'Select a product'; return; }
      const q = Number(l.quantity);
      if (!q || q < 1) e[`qty-${i}`] = 'Enter quantity';
      else if (q > p.quantity) e[`qty-${i}`] = `Only ${p.quantity} in stock`;
    });
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    const items = validLines.map((l) => {
      const p = (products || []).find((x) => x.id === l.productId);
      return { productId: p.id, name: p.name, price: p.price, quantity: Number(l.quantity) };
    });
    const sale = createSale({ customerId: customerId || null, items, paymentMethod });
    toast.success(`Sale ${sale.receiptNo} created`);
    setModalOpen(false);
    setViewSale(sale);
  };

  const customerName = (id) => {
    const c = (customers || []).find((x) => x.id === id);
    return c ? c.name : 'Walk-in Customer';
  };

  const handlePrint = () => window.print();

  return (
    <div className="fade-in">
      <div className="page-head">
        <div>
          <h3>Sales</h3>
          <p>Create and track all your sales transactions.</p>
        </div>
        <div className="row">
          <ExportButton
            filename="sales.csv"
            rows={filtered}
            headers={[
              { label: 'Receipt', value: (r) => r.receiptNo },
              { label: 'Date', value: (r) => formatDate(r.date) },
              { label: 'Customer', value: (r) => customerName(r.customerId) },
              { label: 'Items', value: (r) => r.items.length },
              { label: 'Payment', value: (r) => r.paymentMethod },
              { label: 'Total', value: (r) => r.total },
            ]}
          />
          <button className="btn btn-primary" onClick={openNew}><Plus size={16} /> New Sale</button>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div className="search-mini" style={{ maxWidth: 320 }}>
            <Search size={16} />
            <input placeholder="Search by receipt or customer..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <span className="text-sm text-muted">{filtered.length} sale{filtered.length !== 1 ? 's' : ''}</span>
        </div>
        <div className="panel-body no-pad">
          {filtered.length === 0 ? (
            <EmptyState icon={ShoppingCart} title="No sales yet" message="Create your first sale to start tracking revenue."
              action={<button className="btn btn-primary" onClick={openNew}><Plus size={16} /> New Sale</button>} />
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead><tr><th>Receipt</th><th>Customer</th><th>Items</th><th>Payment</th><th>Date</th><th style={{ textAlign: 'right' }}>Total</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr key={s.id}>
                      <td className="cell-strong">{s.receiptNo}</td>
                      <td>{customerName(s.customerId)}</td>
                      <td>{s.items.length}</td>
                      <td><span className="badge badge-gray">{s.paymentMethod}</span></td>
                      <td className="text-muted">{formatDate(s.date)}</td>
                      <td className="text-right cell-strong">{formatINR(s.total)}</td>
                      <td className="text-right">
                        <div className="row" style={{ justifyContent: 'flex-end' }}>
                          <button className="btn btn-icon btn-ghost btn-sm" onClick={() => setViewSale(s)} title="View receipt"><Eye size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* New Sale Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create New Sale"
        subtitle="Select products and quantities"
        size="lg"
        footer={<>
          <div className="spacer" />
          <div style={{ textAlign: 'right', marginRight: 16 }}>
            <div className="text-sm text-muted">Total</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--navy-900)' }}>{formatINR(total)}</div>
          </div>
          <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={submitSale}>Complete Sale</button>
        </>}
      >
        <div className="form-grid">
          <div className="field">
            <label>Customer</label>
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Walk-in Customer</option>
              {(customers || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Payment Method</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              {['Cash', 'Card', 'UPI', 'Net Banking'].map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>

        <div style={{ marginTop: 18 }}>
          <div className="flex-between" style={{ marginBottom: 10 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--navy-700)' }}>Products</label>
            <button className="btn btn-ghost btn-sm" onClick={addLine}><Plus size={14} /> Add product</button>
          </div>
          {errors.lines && <div className="err" style={{ marginBottom: 8 }}>{errors.lines}</div>}
          {availableProducts.length === 0 && <EmptyState title="No products in stock" message="Add stock before creating a sale." />}
          {lines.map((l, i) => {
            const p = (products || []).find((x) => x.id === l.productId);
            return (
              <div key={i} className="row" style={{ marginBottom: 10, gap: 10, alignItems: 'flex-end' }}>
                <div className="field" style={{ flex: 1 }}>
                  <label>Product</label>
                  <select value={l.productId} onChange={(e) => updateLine(i, 'productId', e.target.value)}>
                    <option value="">Select product...</option>
                    {availableProducts.map((pr) => <option key={pr.id} value={pr.id} disabled={lines.some((ln, idx) => idx !== i && ln.productId === pr.id)}>{pr.name} ({pr.quantity} in stock)</option>)}
                  </select>
                </div>
                <div className="field" style={{ width: 100 }}>
                  <label>Qty</label>
                  <input type="number" min="1" value={l.quantity} onChange={(e) => updateLine(i, 'quantity', e.target.value)} />
                  {errors[`qty-${i}`] && <div className="err">{errors[`qty-${i}`]}</div>}
                </div>
                <div style={{ width: 110, textAlign: 'right', paddingBottom: 10 }}>
                  <div className="text-sm text-muted">Subtotal</div>
                  <div className="cell-strong">{formatINR(lineSubtotal(l))}</div>
                </div>
                <button className="btn btn-icon btn-danger btn-sm" onClick={() => removeLine(i)} disabled={lines.length === 1}><X size={15} /></button>
              </div>
            );
          })}
        </div>
      </Modal>

      {/* Receipt view */}
      <Modal
        open={!!viewSale}
        onClose={() => setViewSale(null)}
        title="Sales Receipt"
        subtitle={viewSale?.receiptNo}
        size="lg"
        footer={<>
          <button className="btn btn-ghost" onClick={() => setViewSale(null)}>Close</button>
          <button className="btn btn-primary" onClick={handlePrint}><Printer size={16} /> Print Receipt</button>
        </>}
      >
        {viewSale && <ReceiptView sale={viewSale} customerName={customerName(viewSale.customerId)} settings={useStoreSettings()} />}
      </Modal>
    </div>
  );
}

function useStoreSettings() {
  const { settings } = useStore();
  return settings;
}

function ReceiptView({ sale, customerName, settings }) {
  const taxPercent = settings?.taxPercent || 0;
  const subTotal = sale.total;
  const tax = Math.round(subTotal * taxPercent / 100);
  const grand = subTotal + tax;
  return (
    <div className="receipt">
      <div className="r-header">
        <h5>{settings?.businessName || 'StockWise'}</h5>
        <div className="text-sm text-muted">{settings?.address || ''}</div>
        <div className="text-sm text-muted">{settings?.phone || ''}</div>
      </div>
      <div className="r-meta"><span>Receipt:</span><strong>{sale.receiptNo}</strong></div>
      <div className="r-meta"><span>Date:</span><span>{formatDateTime(sale.date)}</span></div>
      <div className="r-meta"><span>Customer:</span><span>{customerName}</span></div>
      <div className="r-meta"><span>Payment:</span><span>{sale.paymentMethod}</span></div>
      <table>
        <thead><tr><th>Item</th><th style={{ textAlign: 'center' }}>Qty</th><th style={{ textAlign: 'right' }}>Price</th><th style={{ textAlign: 'right' }}>Amount</th></tr></thead>
        <tbody>
          {sale.items.map((it, i) => (
            <tr key={i}>
              <td>{it.name}</td>
              <td style={{ textAlign: 'center' }}>{it.quantity}</td>
              <td style={{ textAlign: 'right' }}>{formatINR(it.price)}</td>
              <td style={{ textAlign: 'right' }}>{formatINR(it.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="r-meta"><span>Subtotal:</span><span>{formatINR(subTotal)}</span></div>
      <div className="r-meta"><span>Tax ({taxPercent}%):</span><span>{formatINR(tax)}</span></div>
      <div className="r-total"><span>Grand Total</span><span>{formatINR(grand)}</span></div>
      <div className="r-foot">{settings?.receiptFooter || 'Thank you for your business!'}</div>
    </div>
  );
}
