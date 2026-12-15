import React, { useEffect, useRef, useState } from 'react';
import lottie from 'lottie-web';

export function LottieBadge({
  path = '/lottie/medal-unlock.json',
  loop = true,
  size = 72,
  label,
  onComplete,
}) {
  const containerRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return undefined;
    const anim = lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop,
      autoplay: true,
      path,
    });

    const handleDomLoaded = () => setLoaded(true);
    const handleComplete = () => onComplete?.();

    anim.addEventListener('DOMLoaded', handleDomLoaded);
    anim.addEventListener('complete', handleComplete);

    return () => {
      anim.removeEventListener('DOMLoaded', handleDomLoaded);
      anim.removeEventListener('complete', handleComplete);
      anim.destroy();
    };
  }, [path, loop, onComplete]);

  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
      <div
        ref={containerRef}
        style={{ width: size, height: size, opacity: loaded ? 1 : 0.4, transition: 'opacity 0.2s' }}
      />
      {label && <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</span>}
    </div>
  );
}
