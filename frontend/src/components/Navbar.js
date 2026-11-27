import React, { useEffect, useState } from 'react';
import { getHealth } from '../services/api';

export function useHealth() {
  const [health, setHealth] = useState(null);
  useEffect(() => {
    let alive = true;
    const check = () =>
      getHealth().then((h) => alive && setHealth(h)).catch(() => alive && setHealth({ backend: false, ai: false, database: false }));
    check();
    const t = setInterval(check, 15000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  return health;
}

function Dot({ label, ok }) {
  return (
    <span className="health-item">
      <i className={`dot ${ok === null ? '' : ok ? 'ok' : 'bad'}`} /> {label}
    </span>
  );
}

export default function Navbar() {
  const h = useHealth();
  return (
    <header className="navbar">
      <h1>ForensicClarity AI</h1>
      <div className="health">
        <Dot label="Backend" ok={h ? h.backend : null} />
        <Dot label="AI service" ok={h ? h.ai : null} />
        <Dot label="Database" ok={h ? h.database : null} />
      </div>
    </header>
  );
}
