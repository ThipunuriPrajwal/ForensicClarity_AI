import React from 'react';
import { Download } from 'lucide-react';
import { assetUrl } from '../services/api';

export const fmtDate = (d) => new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export function StatusBadge({ status }) {
  return <span className={`badge ${status}`}>{status}</span>;
}

export default function HistoryTable({ records }) {
  return (
    <div className="table-wrap">
      <table className="history-table">
        <thead>
          <tr>
            <th>Original</th><th>Enhanced</th><th>File</th><th>Uploaded</th><th>Method</th><th>Status</th><th />
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={r.id}>
              <td><img className="thumb" src={assetUrl(r.originalUrl)} alt="Original" loading="lazy" /></td>
              <td>
                {r.enhancedUrl ? <img className="thumb" src={assetUrl(r.enhancedUrl)} alt="Enhanced" loading="lazy" /> : <span className="muted">None</span>}
              </td>
              <td className="filename">{r.originalFilename}</td>
              <td>{fmtDate(r.createdAt)}</td>
              <td>{r.method}</td>
              <td><StatusBadge status={r.status} /></td>
              <td>
                {r.downloadUrl && (
                  <a className="btn btn-small" href={assetUrl(r.downloadUrl)}><Download size={14} /> Download</a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
