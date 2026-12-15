import React from 'react';
import './ui.css';

export function Badge({ children, tone = 'orange', className = '' }) {
  return <span className={`arc-badge arc-badge-${tone} ${className}`.trim()}>{children}</span>;
}
