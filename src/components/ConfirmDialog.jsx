import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Delete', danger = true }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title || 'Confirm action'}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={() => { onConfirm(); onClose(); }}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <div className={`stat-icon ${danger ? 'icon-red' : 'icon-blue'}`} style={{ width: 44, height: 44, flexShrink: 0 }}>
          <AlertTriangle size={22} />
        </div>
        <p style={{ color: 'var(--navy-700)', fontSize: 14, paddingTop: 6 }}>{message}</p>
      </div>
    </Modal>
  );
}
