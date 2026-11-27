import React, { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';

const ALLOWED = ['image/jpeg', 'image/png'];
export const MAX_MB = 10;

export function validateFile(file) {
  if (!file) return 'No file selected.';
  if (!ALLOWED.includes(file.type)) return 'Unsupported file type. Choose a JPG, JPEG or PNG image.';
  if (file.size === 0) return 'This file is empty.';
  if (file.size > MAX_MB * 1024 * 1024) return `Image is larger than ${MAX_MB} MB. Choose a smaller file.`;
  return null;
}

export default function ImageUploader({ onSelect, disabled }) {
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);

  const handle = (file) => file && onSelect(file);

  return (
    <div
      className={`dropzone ${over ? 'over' : ''} ${disabled ? 'disabled' : ''}`}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (!disabled) handle(e.dataTransfer.files[0]); }}
    >
      <UploadCloud size={36} />
      <p className="drop-title">Drop a CCTV image here</p>
      <p className="muted small">JPG, JPEG or PNG, up to {MAX_MB} MB</p>
      <button type="button" className="btn" disabled={disabled} onClick={() => inputRef.current.click()}>
        Browse files
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
        hidden
        onChange={(e) => { handle(e.target.files[0]); e.target.value = ''; }}
      />
    </div>
  );
}
