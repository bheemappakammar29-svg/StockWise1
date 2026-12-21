import { useMemo, useState } from 'react';
import { Users, Plus, Search, Edit2, Trash2, Phone, Mail, Building2, Eye } from 'lucide-react';
import { useStore } from '../lib/store';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { formatINR, formatDate } from '../lib/format';

const empty = { name: '', email: '', phone: '', company: '', address: '' };

export default function Customers() {
  const { customers, sales, addCustomer, updateCustomer, deleteCustomer } = useStore();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const [historyId, setHistoryId] = useState(null);

  const filtered = useMemo(() => {
    return (customers || []).filter((c) =>
      !query ||
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      (c.email || '').toLowerCase().includes(query.toLowerCase()) ||
      (c.phone || '').includes(query)
    );
  }, [customers, query]);

  const openAdd = () => { setEditing(null); setForm(empty); setErrors({}); setModalOpen(true); };
  const openEdit = (c) => { setEditing(c); setForm({ name: c.name, email: c.email, phone: c.phone, company: c.company, address: c.address }); setErrors({}); setModalOpen(true); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = 'Enter a valid email';
    if (form.phone && !/^[\d\s+\-]{7,15}$/.test(form.phone)) e.phone = 'Enter a valid phone';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    const data = { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), company: form.company.trim(), address: form.address.trim() };
    if (editing) { updateCustomer(editing.id, data); toast.success('Customer updated'); }
    else { addCustomer(data); toast.success('Customer added'); }
    setModalOpen(false);
  };

  const confirmDelete = () => { deleteCustomer(deleteId); toast.success('Customer deleted'); setDeleteId(null); };

  const customerSales = (id) => (sales || []).filter((s) => s.customerId === id);
  const historyCustomer = (customers || []).find((c) => c.id === historyId);
  const historySales = historyId ? customerSales(historyId) : [];

  return (
    <div className="fade-in">
      <div className="page-head">
        <div>
          <h3>Customers</h3>
          <p>Manage customer information and view purchase history.</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Customer</button>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div className="search-mini" style={{ maxWidth: 320 }}>
            <Search size={16} />
            <input placeholder="Search by name, email or phone..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <span className="text-sm text-muted">{filtered.length} customer{filtered.length !== 1 ? 's' : ''}</span>
        </div>
        <div className="panel-body no-pad">
          {filtered.length === 0 ? (
            <EmptyState icon={Users} title="No customers yet" message="Add your first customer to track their purchases."
              action={<button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Customer</button>} />
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead><tr><th>Customer</th><th>Contact</th><th>Company</th><th style={{ textAlign: 'right' }}>Orders</th><th style={{ textAlign: 'right' }}>Total Spent</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
                <tbody>
                  {filtered.map((c) => {
                    const cs = customerSales(c.id);
                    const spent = cs.reduce((s, x) => s + x.total, 0);
                    return (
                      <tr key={c.id}>
                        <td>
                          <div className="cell-strong">{c.name}</div>
                          <div className="text-sm text-muted">Since {formatDate(c.createdAt)}</div>
                        </td>
                        <td>
                          {c.email && <div className="text-sm row"><Mail size={13} style={{ color: 'var(--navy-400)' }} /> {c.email}</div>}
                          {c.phone && <div className="text-sm row"><Phone size={13} style={{ color: 'var(--navy-400)' }} /> {c.phone}</div>}
                          {!c.email && !c.phone && <span className="text-muted">—</span>}
                        </td>
                        <td>{c.company ? <span className="row"><Building2 size={13} style={{ color: 'var(--navy-400)' }} /> {c.company}</span> : <span className="text-muted">—</span>}</td>
                        <td className="text-right">{cs.length}</td>
                        <td className="text-right cell-strong">{formatINR(spent)}</td>
                        <td className="text-right">
                          <div className="row" style={{ justifyContent: 'flex-end' }}>
                            <button className="btn btn-icon btn-ghost btn-sm" onClick={() => setHistoryId(c.id)} title="Purchase history"><Eye size={15} /></button>
                            <button className="btn btn-icon btn-ghost btn-sm" onClick={() => openEdit(c)} title="Edit"><Edit2 size={15} /></button>
                            <button className="btn btn-icon btn-danger btn-sm" onClick={() => setDeleteId(c.id)} title="Delete"><Trash2 size={15} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Customer' : 'Add New Customer'}
        subtitle="Customer contact information"
        footer={<>
          <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={submit}>{editing ? 'Save Changes' : 'Add Customer'}</button>
        </>}
      >
        <div className="form-grid">
          <div className="field full"><label>Full Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Customer name" />{errors.name && <div className="err">{errors.name}</div>}</div>
          <div className="field"><label>Email</label><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />{errors.email && <div className="err">{errors.email}</div>}</div>
          <div className="field"><label>Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="9876543210" />{errors.phone && <div className="err">{errors.phone}</div>}</div>
          <div className="field"><label>Company</label><input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company name" /></div>
          <div className="field"><label>Address</label><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="City, State" /></div>
        </div>
      </Modal>

      <Modal
        open={!!historyId}
        onClose={() => setHistoryId(null)}
        title="Purchase History"
        subtitle={historyCustomer?.name}
        size="lg"
      >
        {historySales.length === 0 ? (
          <EmptyState title="No purchases yet" message="This customer hasn't made any purchases." />
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Receipt</th><th>Date</th><th>Items</th><th>Payment</th><th style={{ textAlign: 'right' }}>Total</th></tr></thead>
              <tbody>
                {historySales.map((s) => (
                  <tr key={s.id}>
                    <td className="cell-strong">{s.receiptNo}</td>
                    <td className="text-muted">{formatDate(s.date)}</td>
                    <td>{s.items.length}</td>
                    <td><span className="badge badge-gray">{s.paymentMethod}</span></td>
                    <td className="text-right cell-strong">{formatINR(s.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Delete customer?"
        message="This will remove the customer record. Their past sales will remain in your records as walk-in transactions."
      />
    </div>
  );
}
