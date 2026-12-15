import React, { useState } from 'react';
import './ui.css';

export function Card({ children, hoverable = false, className = '', style = {}, ...props }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={`arc-card ${hoverable && hovered ? 'arc-card-elevated' : ''} ${className}`.trim()}
      style={style}
      onMouseEnter={hoverable ? () => setHovered(true) : undefined}
      onMouseLeave={hoverable ? () => setHovered(false) : undefined}
      {...props}
    >
      {children}
    </div>
  );
}
