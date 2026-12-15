import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { MEDIA_CATALOG } from '../../assets/images/mediaCatalog';

const SLIDES = MEDIA_CATALOG.heroSlides;

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(id);
  }, [paused]);

  const prev = () => setIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setIndex((i) => (i + 1) % SLIDES.length);

  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 'var(--radius-card)',
        overflow: 'hidden',
        height: '440px',
        background: '#111827',
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      <img
        src={SLIDES[index].url}
        alt={SLIDES[index].caption}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'opacity 0.4s ease' }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to top, rgba(17,24,39,0.78) 0%, rgba(17,24,39,0.1) 55%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '1.25rem',
          left: '1.25rem',
          right: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: '#FFFFFF',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{SLIDES[index].caption}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              style={{
                width: idx === index ? '22px' : '8px',
                height: '8px',
                borderRadius: '999px',
                border: 'none',
                background: idx === index ? 'var(--accent-primary)' : 'rgba(255,255,255,0.5)',
                cursor: 'pointer',
                transition: 'width 0.2s ease',
              }}
            />
          ))}
          <button
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play carousel' : 'Pause carousel'}
            style={{
              marginLeft: '0.4rem',
              background: 'rgba(17,24,39,0.7)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.25)',
              borderRadius: '999px',
              width: '32px',
              height: '32px',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        </div>
      </div>

      <button
        onClick={prev}
        aria-label="Previous slide"
        style={{
          position: 'absolute',
          top: '50%',
          left: '0.9rem',
          transform: 'translateY(-50%)',
          background: 'rgba(17,24,39,0.65)',
          color: '#fff',
          border: 'none',
          borderRadius: '50%',
          width: '38px',
          height: '38px',
          display: 'grid',
          placeItems: 'center',
          cursor: 'pointer',
        }}
      >
        <ChevronLeft size={20} />
      </button>
      <button
        onClick={next}
        aria-label="Next slide"
        style={{
          position: 'absolute',
          top: '50%',
          right: '0.9rem',
          transform: 'translateY(-50%)',
          background: 'rgba(17,24,39,0.65)',
          color: '#fff',
          border: 'none',
          borderRadius: '50%',
          width: '38px',
          height: '38px',
          display: 'grid',
          placeItems: 'center',
          cursor: 'pointer',
        }}
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
