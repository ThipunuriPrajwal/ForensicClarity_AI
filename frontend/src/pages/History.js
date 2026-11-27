import React, { useEffect, useState } from 'react';
import HistoryTable from '../components/HistoryTable';
import { getHistory, errorMessage } from '../services/api';

export default function History() {
  const [records, setRecords] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getHistory().then((d) => setRecords(d.records)).catch((e) => { setError(errorMessage(e)); setRecords([]); });
  }, []);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Enhancement history</h2>
          <p className="muted">Every upload and its processed output.</p>
        </div>
      </div>
      {error && <div className="alert">{error}</div>}
      {records === null && <p className="muted">Loading…</p>}
      {records && records.length === 0 && !error && <div className="panel"><p className="muted">No enhancements yet.</p></div>}
      {records && records.length > 0 && <div className="panel flush"><HistoryTable records={records} /></div>}
    </div>
  );
}
