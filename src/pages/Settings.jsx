import { useState } from 'react';
import { Building2, Save, RotateCcw, Trash2, Store, Percent, Globe } from 'lucide-react';
import { useStore } from '../lib/store';
import { useToast } from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Settings() {
  const { settings, updateSettings, resetData, clearData } = useStore();
  const toast = useToast();
  const [form, setForm] = useState({ ...settings });
  const [resetOpen, setResetOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);

  const save = () => {
    updateSettings(form);
    toast.success('Settings saved successfully');
  };

  const field = (key, label, type = 'text', placeholder = '') => (
    <div className="field">
      <label>{label}</label>
      <input type={type} value={form[key] ?? ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} placeholder={placeholder} />
    </div>
  );

  return (
    <div className="fade-in">
      <div className="page-head">
        <div>
          <h3>Settings</h3>
          <p>Configure your business information and preferences.</p>
        </div>
        <button className="btn btn-primary" onClick={save}><Save size={16} /> Save Changes</button>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head">
            <div className="row"><Building2 size={18} style={{ color: 'var(--blue-600)' }} /><div><h4>Business Information</h4><p>Your company details</p></div></div>
          </div>
          <div className="panel-body">
            <div className="form-grid">
              <div className="field full">{field('businessName', 'Business Name', 'text', 'Your company name')}</div>
              <div className="field">{field('ownerName', 'Owner Name', 'text', 'Owner name')}</div>
              <div className="field">{field('email', 'Email', 'email', 'admin@company.com')}</div>
              <div className="field">{field('phone', 'Phone', 'text', '+91 98765 43210')}</div>
              <div className="field">{field('address', 'Address', 'text', 'Street, City, State')}</div>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div className="row"><Globe size={18} style={{ color: 'var(--teal-600)' }} /><div><h4>Preferences</h4><p>Application configuration</p></div></div>
          </div>
          <div className="panel-body">
            <div className="form-grid">
              <div className="field">
                <label>Currency</label>
                <select value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
                  <option value="INR">Indian Rupee (₹)</option>
                  <option value="USD">US Dollar ($)</option>
                  <option value="EUR">Euro (€)</option>
                  <option value="GBP">British Pound (£)</option>
                </select>
              </div>
              <div className="field">
                <label>Tax Percentage</label>
                <div className="row"><Percent size={16} style={{ color: 'var(--navy-400)' }} /><input type="number" min="0" max="100" value={form.taxPercent} onChange={(e) => setForm({ ...form, taxPercent: e.target.value })} /></div>
              </div>
              <div className="field full">
                <label>Default Low-Stock Threshold</label>
                <input type="number" min="0" value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })} />
              </div>
              <div className="field full">
                <label>Receipt Footer Message</label>
                <input value={form.receiptFooter} onChange={(e) => setForm({ ...form, receiptFooter: e.target.value })} placeholder="Thank you message" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div className="row"><Store size={18} style={{ color: 'var(--amber-500)' }} /><div><h4>Data Management</h4><p>Reset or clear your application data</p></div></div>
        </div>
        <div className="panel-body">
          <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div className="cell-strong">Reset to sample data</div>
              <div className="text-sm text-muted">Restore all products, customers and sales to the original demo data.</div>
            </div>
            <button className="btn btn-ghost" onClick={() => setResetOpen(true)}><RotateCcw size={16} /> Reset Data</button>
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid var(--navy-200)', margin: '18px 0' }} />
          <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div className="cell-strong" style={{ color: 'var(--red-500)' }}>Clear all data</div>
              <div className="text-sm text-muted">Permanently remove all products, customers and sales. This cannot be undone.</div>
            </div>
            <button className="btn btn-danger" onClick={() => setClearOpen(true)}><Trash2 size={16} /> Clear All Data</button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => { resetData(); toast.success('Data reset to sample dataset'); }}
        title="Reset to sample data?"
        message="This will replace all your current data with the original demo products, customers and sales."
        confirmLabel="Reset"
        danger={false}
      />
      <ConfirmDialog
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        onConfirm={() => { clearData(); toast.success('All data cleared'); }}
        title="Clear all data?"
        message="This will permanently delete every product, customer, sale and stock movement. This cannot be undone."
        confirmLabel="Delete Everything"
      />
    </div>
  );
}
