import React, { useEffect, useState } from 'react';
import { Sparkles, Download, RotateCcw, ShieldAlert } from 'lucide-react';
import ImageUploader, { validateFile } from '../components/ImageUploader';
import ImagePreview from '../components/ImagePreview';
import ComparisonSlider from '../components/ComparisonSlider';
import ProcessingStatus from '../components/ProcessingStatus';
import { enhanceImage, errorMessage, assetUrl } from '../services/api';

const OPTIONS = [
  { id: 'esrgan', label: 'Super-resolution 4×', note: 'Real-ESRGAN x4plus', enabled: true },
  { id: 'denoise', label: 'Noise reduction', note: 'Coming soon', enabled: false },
  { id: 'lowlight', label: 'Low-light enhancement', note: 'Coming soon', enabled: false },
];

export default function Enhancement() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [phase, setPhase] = useState('idle'); // idle | uploading | processing | done | error
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [warning, setWarning] = useState('');

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const select = (f) => {
    const problem = validateFile(f);
    if (problem) { setError(problem); setPhase('error'); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null); setWarning(''); setError(''); setPhase('idle');
  };

  const reset = () => { setFile(null); setPreview(null); setResult(null); setPhase('idle'); setError(''); setWarning(''); };

  const run = async () => {
    setPhase('uploading'); setProgress(0); setError(''); setWarning('');
    try {
      const data = await enhanceImage(file, (p) => {
        setProgress(p);
        if (p >= 100) setPhase('processing');
      });
      setResult(data.record);
      setWarning(data.warning || '');
      setPhase('done');
    } catch (e) {
      setError(errorMessage(e));
      setPhase('error');
    }
  };

  const busy = phase === 'uploading' || phase === 'processing';

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Enhance image</h2>
          <p className="muted">Your original file is never changed.</p>
        </div>
        {file && <button className="btn" onClick={reset} disabled={busy}><RotateCcw size={16} /> Start over</button>}
      </div>

      {!file && (
        <>
          <ImageUploader onSelect={select} />
          {phase === 'error' && <ProcessingStatus phase="error" error={error} />}
        </>
      )}

      {file && (
        <div className="enhance-layout">
          <ImagePreview file={file} src={preview} />
          <div className="panel">
            <h3>Enhancement options</h3>
            <ul className="options">
              {OPTIONS.map((o) => (
                <li key={o.id} className={o.enabled ? '' : 'off'}>
                  <input type="checkbox" checked={o.enabled} disabled readOnly id={o.id} />
                  <label htmlFor={o.id}>{o.label}<span className="muted small"> {o.note}</span></label>
                </li>
              ))}
            </ul>
            <button className="btn btn-primary btn-wide" onClick={run} disabled={busy}>
              <Sparkles size={16} /> {phase === 'done' ? 'Enhance again' : 'Enhance image'}
            </button>
            <ProcessingStatus phase={phase} progress={progress} error={error} />
          </div>
        </div>
      )}

      {result && (
        <section className="panel result">
          <div className="page-head tight">
            <h3>Before and after</h3>
            <a className="btn btn-primary" href={assetUrl(result.downloadUrl)}><Download size={16} /> Download enhanced image</a>
          </div>
          {warning && <div className="alert">{warning}</div>}
          <ComparisonSlider original={assetUrl(result.originalUrl)} enhanced={assetUrl(result.enhancedUrl)} />
          <p className="disclaimer">
            <ShieldAlert size={16} /> AI-enhanced output may contain artificial details that were not in the original footage. It is not independent verification of the original image.
          </p>
        </section>
      )}
    </div>
  );
}
