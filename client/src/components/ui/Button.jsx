import React from 'react';
import './ui.css';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) {
  const sizeClass = size === 'sm' ? 'arc-btn-sm' : '';
  return (
    <button
      className={`arc-btn arc-btn-${variant} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
