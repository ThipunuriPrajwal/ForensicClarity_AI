import React, { useEffect, useState } from 'react';

const fmtSize = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(2)} MB` : `${Math.round(b / 1024)} KB`);

export default function ImagePreview({ file, src, title = 'Original image' }) {
  const [dims, setDims] = useState(null);
  useEffect(() => setDims(null), [src]);

  return (
    <div className="panel">
      <h3>{title}</h3>
      <div className="preview-frame">
        <img src={src} alt={file?.name || title} onLoad={(e) => setDims(`${e.target.naturalWidth} × ${e.target.naturalHeight}px`)} />
      </div>
      {file && (
        <dl className="info-list">
          <div><dt>File</dt><dd>{file.name}</dd></div>
          <div><dt>Size</dt><dd>{fmtSize(file.size)}</dd></div>
          <div><dt>Type</dt><dd>{file.type}</dd></div>
          <div><dt>Dimensions</dt><dd>{dims || '…'}</dd></div>
          {dims && (() => {
            const [w, h] = dims.replace('px', '').split(' × ').map(Number);
            return <div><dt>After 4× upscale</dt><dd>{w * 4} × {h * 4}px</dd></div>;
          })()}
        </dl>
      )}
    </div>
  );
}
