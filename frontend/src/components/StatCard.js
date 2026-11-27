import React from 'react';

export default function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="panel stat-card">
      <div className="stat-icon"><Icon size={20} /></div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {hint && <div className="muted small">{hint}</div>}
      </div>
    </div>
  );
}
