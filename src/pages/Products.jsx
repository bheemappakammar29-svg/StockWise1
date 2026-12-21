import { useMemo, useState } from 'react';
import { Package, Plus, Search, Edit2, Trash2, Filter } from 'lucide-react';
import { useStore } from '../lib/store';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { ExportButton } from '../components/Export';
import { formatINR } from '../lib/format';

const empty = { name: '', sku: '', category: '', price: '', quantity: '', reorderLevel: '' };

export default function Products() {
  const { products, addProduct, updateProduct, deleteProduct } = useStore();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);

  const categories = useMemo(() => {
    const set = new Set((products || []).map((p) => p.category).filter(Boolean));
    return ['all', ...Array.from(set).sort()];
  }, [products]);

  const filtered = useMemo(() => {
    return (products || []).filter((p) => {
      const matchQ = !query ||
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.sku.toLowerCase().includes(query.toLowerCase());
      const matchC = category === 'all' || p.category === category;
      return matchQ && matchC;
    });
  }, [products, query, category]);

  const openAdd = () => {
    setEditing(null);
    setForm(empty);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({ name: p.name, sku: p.sku, category: p.category, price: p.price, quantity: p.quantity, reorderLevel: p.reorderLevel });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Product name is required';
    if (!form.sku.trim()) e.sku = 'SKU is required';
    if (!form.category.trim()) e.category = 'Category is required';
    if (form.price === '' || isNaN(form.price) || Number(form.price) < 0) e.price = 'Enter a valid price';
    if (form.quantity === '' || isNaN(form.quantity) || Number(form.quantity) < 0) e.quantity = 'Enter a valid quantity';
    if (form.reorderLevel === '' || isNaN(form.reorderLevel) || Number(form.reorderLevel) < 0) e.reorderLevel = 'Enter a valid level';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    const data = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      category: form.category.trim(),
      price: Number(form.price),
      quantity: Number(form.quantity),
      reorderLevel: Number(form.reorderLevel),
    };
    if (editing) {
      updateProduct(editing.id, data);
      toast.success('Product updated successfully');
    } else {
      addProduct(data);
      toast.success('Product added successfully');
    }
    setModalOpen(false);
  };

  const confirmDelete = () => {
    deleteProduct(deleteId);
    toast.success('Product deleted');
    setDeleteId(null);
  };

  const stockBadge = (p) => {
    if (p.quantity === 0) return <span className="badge badge-red">Out of stock</span>;
    if (p.quantity <= p.reorderLevel) return <span className="badge badge-amber">Low stock</span>;
    return <span className="badge badge-green">In stock</span>;
  };

  return (
    <div className="fade-in">
      <div className="page-head">
        <div>
          <h3>Products</h3>
          <p>Manage your product catalog and pricing.</p>
        </div>
        <div className="row">
          <ExportButton
            filename="products.csv"
            rows={filtered}
            headers={[
              { label: 'Name', value: (r) => r.name },
              { label: 'SKU', value: (r) => r.sku },
              { label: 'Category', value: (r) => r.category },
              { label: 'Price', value: (r) => r.price },
              { label: 'Quantity', value: (r) => r.quantity },
              { label: 'Reorder Level', value: (r) => r.reorderLevel },
            ]}
          />
          <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Product</button>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div className="toolbar" style={{ width: '100%' }}>
            <div className="search-mini">
              <Search size={16} />
              <input placeholder="Search by name or SKU..." value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <div className="row">
              <Filter size={15} style={{ color: 'var(--navy-400)' }} />
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => <option key={c} value={c}>{c === 'all' ? 'All categories' : c}</option>)}
              </select>
            </div>
            <div className="spacer" />
            <span className="text-sm text-muted">{filtered.length} product{filtered.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
        <div className="panel-body no-pad">
          {filtered.length === 0 ? (
            <EmptyState icon={Package} title="No products found" message={query || category !== 'all' ? 'Try adjusting your search or filters.' : 'Add your first product to get started.'}
              action={<button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Product</button>} />
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Category</th>
                    <th style={{ textAlign: 'right' }}>Price</th>
                    <th style={{ textAlign: 'right' }}>Qty</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id}>
                      <td className="cell-strong">{p.name}</td>
                      <td className="cell-mono">{p.sku}</td>
                      <td><span className="badge badge-blue">{p.category}</span></td>
                      <td className="text-right cell-strong">{formatINR(p.price)}</td>
                      <td className="text-right">{p.quantity}</td>
                      <td>{stockBadge(p)}</td>
                      <td className="text-right">
                        <div className="row" style={{ justifyContent: 'flex-end' }}>
                          <button className="btn btn-icon btn-ghost btn-sm" onClick={() => openEdit(p)} title="Edit"><Edit2 size={15} /></button>
                          <button className="btn btn-icon btn-danger btn-sm" onClick={() => setDeleteId(p.id)} title="Delete"><Trash2 size={15} /></button>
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Product' : 'Add New Product'}
        subtitle="Fill in the product details below"
        footer={<>
          <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={submit}>{editing ? 'Save Changes' : 'Add Product'}</button>
        </>}
      >
        <div className="form-grid">
          <div className="field full">
            <label>Product Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Wireless Mouse" />
            {errors.name && <div className="err">{errors.name}</div>}
          </div>
          <div className="field">
            <label>SKU / Product ID</label>
            <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="e.g. MS-001" />
            {errors.sku && <div className="err">{errors.sku}</div>}
          </div>
          <div className="field">
            <label>Category</label>
            <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Accessories" />
            {errors.category && <div className="err">{errors.category}</div>}
          </div>
          <div className="field">
            <label>Price (₹)</label>
            <input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0.00" />
            {errors.price && <div className="err">{errors.price}</div>}
          </div>
          <div className="field">
            <label>Quantity</label>
            <input type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="0" />
            {errors.quantity && <div className="err">{errors.quantity}</div>}
          </div>
          <div className="field full">
            <label>Reorder Level (low-stock alert threshold)</label>
            <input type="number" min="0" value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })} placeholder="e.g. 10" />
            {errors.reorderLevel && <div className="err">{errors.reorderLevel}</div>}
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Delete product?"
        message="This will permanently remove the product from your catalog. This action cannot be undone."
      />
    </div>
  );
}
