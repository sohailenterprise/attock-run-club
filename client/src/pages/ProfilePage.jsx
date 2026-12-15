import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Upload, Share2, LogOut } from 'lucide-react';
import api from '../services/api';
import { logout, setUser } from '../store/authSlice';
import { pushToast } from '../store/uiSlice';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { LottieBadge } from '../components/media/LottieBadge';

export function ProfilePage() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.get('/orders/my').then((r) => setOrders(r.data.orders || [])).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="arc-container arc-section" style={{ textAlign: 'center' }}>
        <h2>Sign in to view your Runner Profile</h2>
        <Button style={{ marginTop: '1rem' }} onClick={() => navigate('/login')}>Go to Login</Button>
      </div>
    );
  }

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const up = await api.post('/public/upload?folder=covers', formData);
      const { data } = await api.patch('/auth/me', { coverUrl: up.data.url });
      dispatch(setUser(data.user));
      dispatch(pushToast({ type: 'info', message: 'Cover photo updated!' }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Upload failed' }));
    }
  };

  const pct = Math.min(100, Math.round(((user.weeklyCurrentKm || 0) / (user.weeklyGoalKm || 30)) * 100));
  const isNewRunner = (user.totalKm || 0) === 0 && (user.badges?.length || 0) === 0;

  return (
    <div className="arc-container arc-section">
      {isNewRunner && (
        <Card
          style={{
            padding: '1.5rem',
            marginBottom: '1.5rem',
            background: 'var(--bg-surface)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <LottieBadge path="/lottie/finish-confetti.json" size={76} />
            <div>
              <h2 style={{ margin: 0 }}>Welcome to Attock Run Club!</h2>
              <p style={{ color: 'var(--text-muted)', margin: '0.25rem 0 0' }}>
                Your runner profile is ready. Pick your first race or join a free weekly run.
              </p>
            </div>
          </div>
          <Button onClick={() => navigate('/races')}>Browse First Race</Button>
        </Card>
      )}
      <Card style={{ marginBottom: '2rem' }}>
        {/* Cover Banner */}
        <div
          style={{
            height: '200px',
            background: user.coverUrl
              ? `url(${user.coverUrl}) center/cover`
              : 'linear-gradient(120deg, #111827 0%, #1F2937 60%, #E85D04 100%)',
            position: 'relative',
          }}
        >
          <label
            style={{
              position: 'absolute',
              right: '1rem',
              bottom: '1rem',
              background: 'rgba(17,24,39,0.78)',
              color: '#fff',
              padding: '0.45rem 0.85rem',
              borderRadius: '999px',
              fontSize: '0.8rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
            }}
          >
            <Upload size={14} /> Upload Cover
            <input type="file" accept="image/*" onChange={handleCoverUpload} style={{ display: 'none' }} />
          </label>
        </div>

        <div style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                background: 'var(--accent-primary)',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
                fontSize: '1.5rem',
                fontWeight: 900,
                border: '4px solid var(--bg-page)',
                marginTop: '-2.5rem',
              }}
            >
              {initials}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0 }}>{user.name}</h2>
                <Badge>{user.clubBadge || 'Attock Club'}</Badge>
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.86rem', marginTop: '0.2rem' }}>
                {user.city} • {user.email}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (navigator.share) {
                  navigator
                    .share({
                      title: `${user.name} — Attock Run Club`,
                      text: `Check out my Attock Run Club profile!`,
                      url: window.location.href,
                    })
                    .catch(() => setShareOpen(true));
                } else {
                  setShareOpen(true);
                }
              }}
            >
              <Share2 size={14} /> Share profile
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLogoutOpen(true)}
            >
              <LogOut size={14} /> Logout
            </Button>
          </div>
        </div>

        {/* Stats Row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            borderTop: '1px solid var(--arc-border)',
            padding: '1rem 1.5rem',
            textAlign: 'center',
          }}
        >
          <div><strong>{user.totalKm || 0} km</strong><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Total Distance</div></div>
          <div><strong>{user.followersCount || 0}</strong><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Followers</div></div>
          <div><strong>{user.followingCount || 0}</strong><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Following</div></div>
          <div><strong>{user.level || 'Pacer Lv. 4'}</strong><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Level</div></div>
        </div>
      </Card>

      <div className="arc-grid-2" style={{ alignItems: 'start' }}>
        {/* Current Week Tracker (Endorphins UI) */}
        <Card style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>Current Week</h3>
            <Badge tone="green">{pct}% of weekly goal</Badge>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.85rem', fontSize: '0.9rem' }}>
            <span>Workouts: <strong>{user.weeklyWorkoutsCompleted || 0}/{user.weeklyWorkoutsTarget || 5}</strong></span>
            <span>Distance: <strong>{user.weeklyCurrentKm || 0}/{user.weeklyGoalKm || 30} km</strong></span>
          </div>
          <div style={{ height: '8px', background: 'var(--arc-surface-alt)', borderRadius: '999px', overflow: 'hidden', marginBottom: '1.25rem' }}>
            <div style={{ width: `${pct}%`, height: '100%', background: 'var(--accent-primary)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem' }}>
            {(user.weeklyDays || []).map((d) => (
              <div key={d.day} style={{ textAlign: 'center', flex: 1 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    margin: '0 auto 0.3rem',
                    background:
                      d.status === 'done'
                        ? 'var(--status-success)'
                        : d.status === 'planned'
                        ? 'var(--accent-primary)'
                        : 'var(--arc-surface-alt)',
                  }}
                />
                <div style={{ fontSize: '0.74rem', fontWeight: 600 }}>{d.day}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Badges & Digital BIBs */}
        <Card style={{ padding: '1.5rem' }}>
          <h3>Earned Badges &amp; Digital BIBs</h3>
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', margin: '1rem 0' }}>
            <LottieBadge path="/lottie/medal-unlock.json" size={64} label="Finisher Medal" />
            <LottieBadge path="/lottie/finish-confetti.json" size={64} label="Club Member" />
          </div>
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            {orders.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>No race registrations yet.</p>
            ) : (
              orders.map((o) => (
                <div key={o._id} style={{ padding: '0.75rem', background: 'var(--bg-surface)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>{o.eventId?.title || 'ARC Race'}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      BIB: {o.tickets.map((t) => t.bibNumber).join(', ')}
                    </div>
                  </div>
                  <Badge tone="green">{o.status}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Logout Confirmation Modal */}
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

      {/* Multi-Platform Share Profile Modal */}
      <Modal isOpen={shareOpen} onClose={() => setShareOpen(false)} title="Share Profile" maxWidth="440px">
        <div style={{ display: 'grid', gap: '0.65rem' }}>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`Check out my Attock Run Club profile: ${window.location.href}`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" style={{ width: '100%' }}>Share on WhatsApp</Button>
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" style={{ width: '100%' }}>Share on Facebook</Button>
          </a>
          <a
            href={`https://mail.google.com/mail/?view=cm&su=${encodeURIComponent('Check out my Attock Run Club profile')}&body=${encodeURIComponent(window.location.href)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" style={{ width: '100%' }}>Share via Gmail / Google</Button>
          </a>
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent('Check out my Attock Run Club profile!')}&url=${encodeURIComponent(window.location.href)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" style={{ width: '100%' }}>Share on X / Twitter</Button>
          </a>
          <Button
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              dispatch(pushToast({ type: 'info', message: 'Profile link copied!' }));
              setShareOpen(false);
            }}
          >
            Copy Link
          </Button>
        </div>
      </Modal>
    </div>
  );
}
