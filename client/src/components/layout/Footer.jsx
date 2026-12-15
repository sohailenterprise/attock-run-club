import React from 'react';
import { Link } from 'react-router-dom';
import { THEMES } from '../../theme/themes';
import { useTheme } from '../../hooks/useTheme';

export function Footer() {
  const { theme, setTheme } = useTheme();

  return (
    <footer
      style={{
        background: 'var(--bg-dark-bar)',
        color: '#E5E7EB',
        padding: '4rem 0 2rem',
        marginTop: '3rem',
      }}
    >
      <div className="arc-container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: '2rem',
            marginBottom: '3rem',
          }}
        >
          <div>
            <h3 style={{ color: '#FFFFFF', marginBottom: '0.65rem' }}>ATTOCK RUN CLUB</h3>
            <p style={{ color: '#9CA3AF', fontSize: '0.88rem' }}>
              Building Pakistan’s strongest grassroots running community across Attock, Kamra Cantt, Hazro,
              Hasan Abdal, Attock Khurd &amp; Ghazi Barotha.
            </p>
            <div style={{ marginTop: '1rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#9CA3AF', marginBottom: '0.45rem' }}>
                THEME SWITCHER
              </div>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    style={{
                      padding: '0.3rem 0.65rem',
                      borderRadius: '999px',
                      border: theme === t.id ? `2px solid ${t.swatch}` : '1px solid #374151',
                      background: theme === t.id ? '#1F2937' : 'transparent',
                      color: '#F9FAFB',
                      fontSize: '0.74rem',
                      cursor: 'pointer',
                    }}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', marginBottom: '0.75rem', fontSize: '0.95rem' }}>Races &amp; Runs</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.45rem', fontSize: '0.88rem' }}>
              <li><Link to="/races">All Races</Link></li>
              <li><Link to="/attock-marathon">Attock Marathon Series</Link></li>
              <li><Link to="/weekly-runs">5 Free Weekly Runs</Link></li>
              <li><Link to="/adventures">Trails &amp; Adventures</Link></li>
              <li><Link to="/leaderboard">Club Leaderboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', marginBottom: '0.75rem', fontSize: '0.95rem' }}>Community &amp; Gear</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.45rem', fontSize: '0.88rem' }}>
              <li><Link to="/photos">Event Photos Portal</Link></li>
              <li><Link to="/shop">ARC Gear Shop</Link></li>
              <li><Link to="/blog">Community Blog</Link></li>
              <li><Link to="/ai-coach">AI Run Coach</Link></li>
              <li><Link to="/settings">Account Settings</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', marginBottom: '0.75rem', fontSize: '0.95rem' }}>Club &amp; Legal</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.45rem', fontSize: '0.88rem' }}>
              <li><Link to="/about">About Attock Run Club</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms &amp; Conditions</Link></li>
              <li><Link to="/refund-policy">Refund Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', marginBottom: '0.75rem', fontSize: '0.95rem' }}>Follow</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.45rem', fontSize: '0.88rem' }}>
              <li>
                <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
              </li>
              <li>
                <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer">
                  Facebook
                </a>
              </li>
              <li>
                <a href="https://www.strava.com/" target="_blank" rel="noopener noreferrer">
                  Strava
                </a>
              </li>
              <li>
                <a href="https://x.com/" target="_blank" rel="noopener noreferrer">
                  X / Twitter
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', marginBottom: '0.75rem', fontSize: '0.95rem' }}>Contact</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.45rem', fontSize: '0.88rem' }}>
              <li style={{ color: '#D1D5DB', fontWeight: 600 }}>Contact us</li>
              <li>
                <a href="tel:+923155364835">+92 3155364835</a>
              </li>
              <li>
                <a href="mailto:attockrunclub@gmail.com">attockrunclub@gmail.com</a>
              </li>
              <li style={{ color: '#9CA3AF', fontSize: '0.84rem', lineHeight: 1.45 }}>
                Office no 3 First Floor, Commerce Market Kamra Bazar
              </li>
            </ul>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid #374151',
            paddingTop: '1.25rem',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            fontSize: '0.82rem',
            color: '#9CA3AF',
          }}
        >
          <span>© {new Date().getFullYear()} Attock Run Club (ARC). All rights reserved.</span>
          <span>Kamra &amp; Attock, Punjab, Pakistan</span>
        </div>
      </div>
    </footer>
  );
}
