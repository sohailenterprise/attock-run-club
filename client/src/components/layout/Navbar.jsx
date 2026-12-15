import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingBag, Menu, X, User as UserIcon, Shield, Settings, LogOut } from 'lucide-react';
import { openDrawer } from '../../store/cartSlice';
import { logout } from '../../store/authSlice';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

const NAV_LINKS = [
  { to: '/races', label: 'Races' },
  { to: '/attock-marathon', label: 'Attock Marathon' },
  { to: '/weekly-runs', label: 'Weekly runs' },
  { to: '/adventures', label: 'Adventures' },
  { to: '/photos', label: 'Photos' },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/blog', label: 'Blog' },
  { to: '/ai-coach', label: 'AI Coach' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1100);
  const cartCount = useSelector((s) => s.cart.items.reduce((sum, i) => sum + i.qty, 0));
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    const onResize = () => setIsMobile(window.innerWidth < 1100);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 900,
        background: scrolled ? 'rgba(255,255,255,0.94)' : 'var(--bg-page)',
        backdropFilter: scrolled ? 'blur(10px)' : 'none',
        borderBottom: '1px solid var(--arc-border)',
        boxShadow: scrolled ? 'var(--shadow-sm)' : 'none',
        transition: 'box-shadow 0.2s ease, background 0.2s ease',
      }}
    >
      <div
        className="arc-container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '72px',
          gap: '0.75rem',
        }}
      >
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexShrink: 0 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              background: 'var(--accent-primary)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 900,
              fontSize: '0.95rem',
            }}
          >
            ARC
          </div>
          <div style={{ lineHeight: 1.05 }}>
            <div style={{ fontWeight: 900, fontSize: '0.92rem', letterSpacing: '0.02em' }}>ATTOCK</div>
            <div style={{ fontWeight: 700, fontSize: '0.7rem', color: 'var(--accent-primary)', letterSpacing: '0.12em' }}>
              RUN CLUB
            </div>
          </div>
        </Link>

        {!isMobile && (
          <nav style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                style={({ isActive }) => ({
                  fontSize: '0.84rem',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  whiteSpace: 'nowrap',
                })}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexShrink: 0 }}>
          {(user?.role === 'admin' || user?.role === 'organizer') && (
            <Link
              to="/admin"
              title="Admin Panel"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                fontSize: '0.8rem',
                fontWeight: 700,
                padding: '0.35rem 0.65rem',
                borderRadius: '999px',
                background: 'rgba(232,93,4,0.12)',
                color: 'var(--accent-primary)',
              }}
            >
              <Shield size={14} /> Admin
            </Link>
          )}

          <Link
            to="/settings"
            title="Settings & API Key"
            style={{ padding: '0.35rem', color: 'var(--text-secondary)' }}
          >
            <Settings size={18} />
          </Link>

          <Link
            to={user ? '/profile' : '/login'}
            title={user ? user.name : 'Login'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontSize: '0.84rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              padding: '0.35rem 0.5rem',
            }}
          >
            <UserIcon size={17} />
            {!isMobile && <span>{user ? user.name.split(' ')[0] : 'Login'}</span>}
          </Link>

          {user && (
            <button
              type="button"
              onClick={() => setLogoutOpen(true)}
              title="Logout"
              aria-label="Logout"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '0.35rem' }}
            >
              <LogOut size={17} />
            </button>
          )}

          <button
            type="button"
            onClick={() => dispatch(openDrawer())}
            aria-label="Open shopping bag"
            style={{
              position: 'relative',
              background: 'var(--bg-surface)',
              border: '1px solid var(--arc-border)',
              borderRadius: '999px',
              width: '38px',
              height: '38px',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              color: 'var(--text-primary)',
            }}
          >
            <ShoppingBag size={17} />
            {cartCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  background: 'var(--accent-primary)',
                  color: '#fff',
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  minWidth: '18px',
                  height: '18px',
                  borderRadius: '999px',
                  display: 'grid',
                  placeItems: 'center',
                  padding: '0 4px',
                }}
              >
                {cartCount}
              </span>
            )}
          </button>

          <Button size="sm" onClick={() => navigate('/event/attock-marathon-2027')}>
            Register
          </Button>

          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)' }}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          )}
        </div>
      </div>

      {isMobile && mobileOpen && (
        <div
          style={{
            borderTop: '1px solid var(--arc-border)',
            background: 'var(--bg-page)',
            padding: '1rem 1.25rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '0.75rem',
          }}
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)' }}
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      )}

      <Modal isOpen={logoutOpen} onClose={() => setLogoutOpen(false)} title="Confirm Logout" maxWidth="420px">
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
          Are you sure you want to log out?
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
          <Button variant="outline" onClick={() => setLogoutOpen(false)}>Cancel</Button>
          <Button
            onClick={() => {
              setLogoutOpen(false);
              dispatch(logout());
              navigate('/');
            }}
          >
            Confirm Logout
          </Button>
        </div>
      </Modal>
    </header>
  );
}
