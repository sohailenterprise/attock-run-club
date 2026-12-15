import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useScrollLock } from '../../hooks/useScrollLock';
import './ui.css';

export function Drawer({ isOpen, onClose, title, children, footer }) {
  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="arc-drawer-backdrop" onClick={onClose}>
      <aside className="arc-drawer" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            padding: '1.15rem 1.25rem',
            borderBottom: '1px solid var(--arc-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h3 style={{ margin: 0, fontSize: '1.15rem' }}>{title}</h3>
          <button
            onClick={onClose}
            aria-label="Close drawer"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            <X size={20} />
          </button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.15rem 1.25rem' }}>{children}</div>
        {footer && (
          <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--arc-border)' }}>{footer}</div>
        )}
      </aside>
    </div>
  );
}
