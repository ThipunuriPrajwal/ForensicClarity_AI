import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Images, Sparkles, AlertOctagon, Upload } from 'lucide-react';
import StatCard from '../components/StatCard';
import { StatusBadge, fmtDate } from '../components/HistoryTable';
import { useHealth } from '../components/Navbar';
import { getStats, errorMessage } from '../services/api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const health = useHealth();

  useEffect(() => {
    getStats().then(setData).catch((e) => setError(errorMessage(e)));
  }, []);

  const s = data?.stats;
  const aiLabel = !health ? 'Checking…' : health.ai ? 'Ready' : 'Offline';

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Dashboard</h2>
          <p className="muted">Sharpen low-quality CCTV stills with 4× AI super-resolution.</p>
        </div>
        <Link to="/enhance" className="btn btn-primary"><Upload size={16} /> Upload image</Link>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="stat-grid">
        <StatCard icon={Images} label="Images uploaded" value={s ? s.uploaded : '–'} />
        <StatCard icon={Sparkles} label="Images enhanced" value={s ? s.enhanced : '–'} />
        <StatCard icon={AlertOctagon} label="Failed jobs" value={s ? s.failed : '–'} />
        <StatCard icon={Sparkles} label="AI processing" value={aiLabel} hint="Real-ESRGAN x4plus" />
      </div>

      <div className="two-col">
        <section className="panel">
          <h3>Recent activity</h3>
          {data && data.recent.length === 0 && <p className="muted">Nothing yet. Upload an image to get started.</p>}
          <ul className="activity">
            {data?.recent.map((r) => (
              <li key={r.id}>
                <div>
                  <strong>{r.originalFilename}</strong>
                  <div className="muted small">{fmtDate(r.createdAt)} · {r.method}</div>
                </div>
                <StatusBadge status={r.status} />
              </li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <h3>How it works</h3>
          <p>Upload a still from surveillance footage. The original is stored untouched, and the enhanced copy is saved as a separate processed output.</p>
          <p className="muted">Noise reduction and low-light enhancement are planned for a later release.</p>
        </section>
      </div>
    </div>
  );
}
