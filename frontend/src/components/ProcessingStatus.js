import React from 'react';
import { Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';

const steps = ['Upload', 'AI enhancement', 'Save result'];

export default function ProcessingStatus({ phase, progress, error }) {
  if (phase === 'idle') return null;
  const active = phase === 'uploading' ? 0 : phase === 'processing' ? 1 : 3;

  return (
    <div className={`panel status ${phase}`} role="status">
      <div className="status-head">
        {phase === 'error' ? <AlertTriangle size={20} /> : phase === 'done' ? <CheckCircle2 size={20} /> : <Loader2 size={20} className="spin" />}
        <strong>
          {phase === 'uploading' && `Uploading image… ${progress}%`}
          {phase === 'processing' && 'Enhancing with Real-ESRGAN. This can take a minute.'}
          {phase === 'done' && 'Enhancement complete'}
          {phase === 'error' && 'Enhancement failed'}
        </strong>
      </div>
      {phase === 'error' && <p className="error-text">{error}</p>}
      {(phase === 'uploading' || phase === 'processing') && (
        <ol className="steps">
          {steps.map((s, i) => (
            <li key={s} className={i < active ? 'done' : i === active ? 'current' : ''}>{s}</li>
          ))}
        </ol>
      )}
    </div>
  );
}
