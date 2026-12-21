import { Inbox } from 'lucide-react';

export default function EmptyState({ title, message, icon: Icon, action }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        {Icon ? <Icon size={30} /> : <Inbox size={30} />}
      </div>
      <h5>{title}</h5>
      {message && <p>{message}</p>}
      {action && <div style={{ marginTop: 16 }}>{action}</div>}
    </div>
  );
}
