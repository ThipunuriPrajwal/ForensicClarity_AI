import React, { useCallback, useRef, useState } from 'react';

export default function ComparisonSlider({ original, enhanced }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(50);

  const move = useCallback((clientX) => {
    const r = ref.current.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }, []);

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    move(e.clientX);
  };
  const onPointerMove = (e) => e.buttons && move(e.clientX);
  const onKey = (e) => {
    if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 2));
    if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + 2));
  };

  return (
    <div ref={ref} className="compare" onPointerDown={onPointerDown} onPointerMove={onPointerMove}>
      {/* Enhanced is the base layer and sets the size; original is clipped on top at identical dimensions. */}
      <img className="compare-base" src={enhanced} alt="Enhanced" draggable={false} />
      <img className="compare-top" src={original} alt="Original" draggable={false} style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
      <span className="tag tag-left">Original</span>
      <span className="tag tag-right">Enhanced</span>
      <div
        className="handle"
        style={{ left: `${pos}%` }}
        role="slider"
        tabIndex={0}
        aria-label="Comparison position"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        onKeyDown={onKey}
      >
        <span className="grip">⇆</span>
      </div>
    </div>
  );
}
