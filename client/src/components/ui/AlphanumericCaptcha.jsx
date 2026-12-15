import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateCaptchaCode(length = 6) {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return out;
}

export function AlphanumericCaptcha({ value, onChange, onCodeChange }) {
  const [code, setCode] = useState(() => generateCaptchaCode(6));
  const canvasRef = useRef(null);

  const refresh = () => {
    const next = generateCaptchaCode(6);
    setCode(next);
    onCodeChange?.(next);
    onChange?.('');
  };

  useEffect(() => {
    onCodeChange?.(code);
  }, [code]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#F3F4F6';
    ctx.fillRect(0, 0, w, h);

    // Subtle noise lines
    for (let i = 0; i < 6; i += 1) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(232,93,4,0.28)' : 'rgba(17,24,39,0.18)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(Math.random() * w, Math.random() * h);
      ctx.lineTo(Math.random() * w, Math.random() * h);
      ctx.stroke();
    }

    // Characters with slight rotation
    ctx.font = 'bold 22px monospace';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < code.length; i += 1) {
      ctx.save();
      const x = 18 + i * 26;
      const y = h / 2 + (Math.random() * 6 - 3);
      const angle = (Math.random() - 0.5) * 0.35;
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = i % 2 === 0 ? '#111827' : '#E85D04';
      ctx.fillText(code[i], 0, 0);
      ctx.restore();
    }
  }, [code]);

  return (
    <div style={{ display: 'grid', gap: '0.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <canvas
          ref={canvasRef}
          width={180}
          height={44}
          style={{ borderRadius: '8px', border: '1px solid var(--arc-border)' }}
        />
        <button
          type="button"
          onClick={refresh}
          aria-label="Refresh CAPTCHA"
          style={{
            padding: '0.55rem',
            borderRadius: '8px',
            border: '1px solid var(--arc-border)',
            background: 'var(--bg-surface)',
            cursor: 'pointer',
            color: 'var(--text-primary)',
          }}
        >
          <RefreshCw size={16} />
        </button>
      </div>
      <input
        className="arc-input"
        required
        maxLength={6}
        placeholder="Enter 6-character CAPTCHA"
        value={value}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
      />
    </div>
  );
}
