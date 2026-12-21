import { FileDown } from 'lucide-react';

export function toCSV(rows, headers) {
  const head = headers.map((h) => `"${h.label.replace(/"/g, '""')}"`).join(',');
  const lines = rows.map((r) =>
    headers.map((h) => {
      const v = h.value(r);
      const s = v === null || v === undefined ? '' : String(v);
      return `"${s.replace(/"/g, '""')}"`;
    }).join(',')
  );
  return [head, ...lines].join('\n');
}

export function downloadCSV(filename, rows, headers) {
  const csv = toCSV(rows, headers);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function ExportButton({ filename, rows, headers, label = 'Export CSV' }) {
  const disabled = !rows || rows.length === 0;
  return (
    <button
      className="btn btn-ghost btn-sm"
      disabled={disabled}
      onClick={() => downloadCSV(filename, rows, headers)}
      title={disabled ? 'No data to export' : label}
    >
      <FileDown size={15} /> {label}
    </button>
  );
}
