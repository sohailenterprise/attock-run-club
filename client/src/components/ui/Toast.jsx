import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { X } from 'lucide-react';
import { dismissToast } from '../../store/uiSlice';
import './ui.css';

export function ToastContainer() {
  const toasts = useSelector((s) => s.ui.toasts);
  const dispatch = useDispatch();

  useEffect(() => {
    if (toasts.length === 0) return undefined;
    const timers = toasts.map((t) =>
      setTimeout(() => dispatch(dismissToast(t.id)), 3600)
    );
    return () => timers.forEach(clearTimeout);
  }, [toasts, dispatch]);

  return (
    <div className="arc-toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="arc-toast"
          style={{
            borderLeft: `4px solid ${
              t.type === 'error'
                ? 'var(--status-danger)'
                : t.type === 'warning'
                ? 'var(--status-warning)'
                : 'var(--accent-primary)'
            }`,
          }}
        >
          <span style={{ flex: 1 }}>{t.message}</span>
          <button
            onClick={() => dispatch(dismissToast(t.id))}
            style={{ background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer' }}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
