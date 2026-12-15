import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import './ui.css';

export function Accordion({ items = [] }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div>
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={idx} className="arc-accordion-item">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1.05rem 0',
                background: 'none',
                border: 'none',
                color: 'var(--text-primary)',
                fontWeight: 600,
                fontSize: '1rem',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <span>{item.question || item.title}</span>
              <ChevronDown
                size={18}
                style={{
                  transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                  flexShrink: 0,
                }}
              />
            </button>
            {isOpen && (
              <div style={{ paddingBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.94rem' }}>
                {item.answer || item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
