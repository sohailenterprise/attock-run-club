import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Flag,
  Trophy,
  Users,
  Camera,
  ShoppingBag,
  FileText,
  KeyRound,
  Bell,
  Search,
  Settings,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';
import { pushToast } from '../store/uiSlice';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { DataTable } from '../components/ui/DataTable';
import { AdminCharts } from '../components/charts/AdminCharts';
import { formatPKR } from '../utils/formatPKR';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'events', label: 'Races & Runs', icon: Flag },
  { id: 'results', label: 'Results & BIBs', icon: Trophy },
  { id: 'registrations', label: 'Registrations', icon: Users, badgeType: 'registration' },
  { id: 'photos', label: 'Photo Galleries', icon: Camera, badgeType: 'photo' },
  { id: 'shop', label: 'Merch & Orders', icon: ShoppingBag, badgeType: 'order' },
  { id: 'blog', label: 'Blog & News', icon: FileText },
  { id: 'apikeys', label: 'API Keys', icon: KeyRound },
];

const STEPPER_LABELS = ['Placed', 'Verified', 'Kit/BIB Ready', 'Completed'];

export function AdminPage() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const searchRef = useRef(null);

  const [tab, setTab] = useState('overview');
  const [globalSearch, setGlobalSearch] = useState('');
  const [bellOpen, setBellOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [selectedDetail, setSelectedDetail] = useState(null); // { kind: 'registration' | 'order', item }

  const [overview, setOverview] = useState(null);
  const [events, setEvents] = useState([]);
  const [runs, setRuns] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [regFilter, setRegFilter] = useState('');
  const [regStatusFilter, setRegStatusFilter] = useState('All');
  const [albums, setAlbums] = useState([]);
  const [products, setProducts] = useState([]);
  const [shopOrders, setShopOrders] = useState([]);
  const [posts, setPosts] = useState([]);
  const [apiKeys, setApiKeys] = useState([]);

  // Forms
  const [newEvent, setNewEvent] = useState({ title: '', slug: '', date: '2027-05-01', location: 'Attock Stadium', startingPricePKR: 2000, imageUrl: '' });
  const [newResult, setNewResult] = useState({ eventId: '', bib: '', runnerName: '', gender: 'Male', category: '10 Km', chipTime: '00:42:00' });
  const [newProduct, setNewProduct] = useState({ name: '', pricePKR: 2500, category: 'Apparel', stock: 25, description: 'Official ARC gear.', imageUrl: '' });
  const [newPost, setNewPost] = useState({ title: '', category: 'Announcement', content: '', isPinned: true, coverImage: '' });
  const [newKey, setNewKey] = useState({ label: '', role: 'runner', maxRows: 20, creditsLimit: 100 });
  const [photoAdd, setPhotoAdd] = useState({ albumId: '', url: '', bibNumbers: '' });

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const uploadAdminImage = async (file, folder, onSuccess) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const { data } = await api.post(`/upload?folder=${folder}`, formData);
      onSuccess(data.url);
      dispatch(pushToast({ type: 'info', message: `Uploaded: ${data.url}` }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Image upload failed' }));
    }
  };

  const loadAll = async () => {
    try {
      const [ov, ev, rn, rg, al, pr, so, bl, ak, nt] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/events'),
        api.get('/community/runs'),
        api.get('/admin/registrations'),
        api.get('/photos'),
        api.get('/shop'),
        api.get('/admin/shop-orders'),
        api.get('/community/blog'),
        api.get('/admin/api-keys'),
        api.get('/notifications').catch(() => ({ data: { notifications: [], unreadCount: 0 } })),
      ]);
      setOverview(ov.data);
      setEvents(ev.data.events || []);
      setRuns(rn.data.runs || []);
      setRegistrations(rg.data.orders || []);
      setAlbums(al.data.albums || []);
      setProducts(pr.data.products || []);
      setShopOrders(so.data.orders || []);
      setPosts(bl.data.posts || []);
      setApiKeys(ak.data.keys || []);
      setNotifications(nt.data.notifications || []);
      setUnreadCount(nt.data.unreadCount || 0);

      if (!newResult.eventId && ev.data.events?.length) {
        const pastEv = ev.data.events.find((e) => e.isPast) || ev.data.events[0];
        setNewResult((r) => ({ ...r, eventId: pastEv._id }));
      }
      if (!photoAdd.albumId && al.data.albums?.length) {
        setPhotoAdd((p) => ({ ...p, albumId: al.data.albums[0]._id }));
      }
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Failed to load admin data' }));
    }
  };

  useEffect(() => {
    if (user && (user.role === 'admin' || user.role === 'organizer')) {
      loadAll();
    }
  }, [user]);

  if (!user || (user.role !== 'admin' && user.role !== 'organizer')) {
    return (
      <div className="arc-container arc-section" style={{ textAlign: 'center' }}>
        <h2>403 Forbidden — Admin / Organizer Access Only</h2>
        <p style={{ color: 'var(--text-muted)' }}>Please sign in with an authorized organizer or admin account.</p>
        <Link to="/login"><Button>Go to Login</Button></Link>
      </div>
    );
  }

  const badgeCountFor = (badgeType) => {
    if (!badgeType) return 0;
    return notifications.filter((n) => !n.isRead && n.type === badgeType).length;
  };

  const handleMarkAllRead = async () => {
    await api.patch('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const handleNotificationClick = async (n) => {
    if (!n.isRead) {
      await api.patch(`/notifications/${n._id}/read`).catch(() => {});
    }
    setBellOpen(false);
    setSelectedDetail(null);
    setTab(n.targetTab || 'overview');
    loadAll();
  };

  const handleVerifyReg = async (id, verificationStatus) => {
    try {
      const { data } = await api.patch(`/admin/registrations/${id}/verify`, { verificationStatus });
      dispatch(pushToast({ type: 'info', message: `Registration marked ${verificationStatus}` }));
      if (selectedDetail?.kind === 'registration') {
        setSelectedDetail({ kind: 'registration', item: { ...selectedDetail.item, verificationStatus: data.order.verificationStatus } });
      }
      loadAll();
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Update failed' }));
    }
  };

  const updateOrderStatus = async (id, status) => {
    const { data } = await api.patch(`/admin/shop-orders/${id}`, { status });
    if (selectedDetail?.kind === 'order') {
      setSelectedDetail({ kind: 'order', item: data.order });
    }
    loadAll();
  };

  const createEvent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/events', newEvent);
      dispatch(pushToast({ type: 'info', message: 'Event created!' }));
      setNewEvent({ title: '', slug: '', date: '2027-05-01', location: 'Attock Stadium', startingPricePKR: 2000, imageUrl: '' });
      loadAll();
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Error creating event' }));
    }
  };

  const qLower = globalSearch.trim().toLowerCase();

  const filteredRegs = registrations.filter((o) => {
    const query = (regFilter || qLower).trim().toLowerCase();
    const matchesText = !query
      ? true
      : o.tickets.some(
          (t) =>
            t.runnerName.toLowerCase().includes(query) ||
            t.bibNumber.toLowerCase().includes(query)
        );
    const vStatus = o.verificationStatus || 'pending_review';
    const matchesStatus =
      regStatusFilter === 'All'
        ? true
        : regStatusFilter === 'Pending Review'
        ? vStatus === 'pending_review'
        : regStatusFilter === 'Verified'
        ? vStatus === 'verified'
        : regStatusFilter === 'Rejected'
        ? vStatus === 'rejected'
        : regStatusFilter === 'COD'
        ? o.paymentMethod === 'cod'
        : true;
    return matchesText && matchesStatus;
  });

  const filteredEvents = events.filter((e) => !qLower || e.title.toLowerCase().includes(qLower) || e.location.toLowerCase().includes(qLower));
  const filteredOrders = shopOrders.filter((o) => !qLower || o.customerName.toLowerCase().includes(qLower));

  const renderDetailView = () => {
    if (!selectedDetail) return null;
    const isReg = selectedDetail.kind === 'registration';
    const item = selectedDetail.item;

    const currentStepIdx = isReg
      ? item.verificationStatus === 'verified'
        ? 2
        : item.verificationStatus === 'rejected'
        ? 0
        : 1
      : item.status === 'delivered'
      ? 3
      : item.status === 'confirmed'
      ? 2
      : 0;

    return (
      <div>
        <Button variant="outline" size="sm" onClick={() => setSelectedDetail(null)} style={{ marginBottom: '1rem' }}>
          ← Back to List
        </Button>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(280px, 1fr)', gap: '1.25rem', alignItems: 'start' }}>
          <div style={{ display: 'grid', gap: '1rem' }}>
            <Card style={{ padding: '1.25rem' }}>
              <h3 style={{ marginBottom: '0.75rem' }}>{isReg ? 'Runner & Ticket Details' : 'Customer & Shipping Details'}</h3>
              {isReg ? (
                item.tickets.map((t, i) => (
                  <div key={i} style={{ padding: '0.6rem 0', borderBottom: '1px solid var(--arc-border)', fontSize: '0.88rem' }}>
                    <strong>{t.runnerName}</strong> • BIB <code>{t.bibNumber}</code> • {t.category}
                    <div style={{ color: 'var(--text-muted)' }}>
                      {t.email} • {t.phonePK} • CNIC: {t.cnic}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ fontSize: '0.88rem' }}>
                  <strong>{item.customerName}</strong> • {item.email} • {item.phonePK}
                  <div style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Address: {item.address}</div>
                </div>
              )}
            </Card>

            <Card style={{ padding: '1.25rem' }}>
              <h3 style={{ marginBottom: '0.6rem' }}>Payment Breakdown</h3>
              <div style={{ fontSize: '0.88rem', display: 'grid', gap: '0.35rem' }}>
                <div><strong>Method:</strong> {String(item.paymentMethod || 'cod').toUpperCase()}</div>
                <div><strong>Transaction Ref:</strong> <code>{item.transactionRef || '—'}</code></div>
                <div><strong>Total:</strong> {formatPKR(item.totalPKR)}</div>
              </div>
            </Card>
          </div>

          <Card style={{ padding: '1.25rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Order Status Stepper</h3>
            <div style={{ display: 'grid', gap: '0.85rem', marginBottom: '1.25rem' }}>
              {STEPPER_LABELS.map((label, idx) => {
                const done = idx <= currentStepIdx;
                return (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <CheckCircle2 size={18} color={done ? 'var(--status-success)' : '#9CA3AF'} />
                    <span style={{ fontWeight: done ? 700 : 500, fontSize: '0.88rem', color: done ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              <Button
                onClick={() =>
                  isReg
                    ? handleVerifyReg(item._id, 'verified')
                    : updateOrderStatus(item._id, item.status === 'pending' ? 'confirmed' : 'delivered')
                }
              >
                Approve / Advance Step
              </Button>
              {isReg && (
                <Button variant="outline" onClick={() => handleVerifyReg(item._id, 'rejected')}>
                  Cancel / Reject
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    );
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-surface)' }}>
      {/* Slim Top Bar */}
      <header
        style={{
          height: '56px',
          background: 'var(--bg-page)',
          borderBottom: '1px solid var(--arc-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1.25rem',
          gap: '1rem',
          position: 'sticky',
          top: 0,
          zIndex: 800,
        }}
      >
        <strong style={{ fontSize: '0.92rem', letterSpacing: '0.04em' }}>ARC ADMIN OS</strong>

        <div style={{ flex: 1, maxWidth: '420px', position: 'relative' }}>
          <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            ref={searchRef}
            className="arc-input"
            style={{ paddingLeft: '2.1rem', height: '36px', fontSize: '0.84rem' }}
            placeholder="Global search (Ctrl + K)..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', position: 'relative' }}>
          <button
            type="button"
            onClick={() => setBellOpen((o) => !o)}
            aria-label="Notifications"
            style={{ position: 'relative', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)' }}
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-5px',
                  right: '-6px',
                  background: 'var(--accent-primary)',
                  color: '#fff',
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  minWidth: '17px',
                  height: '17px',
                  borderRadius: '999px',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {bellOpen && (
            <div
              className="arc-card"
              style={{
                position: 'absolute',
                top: '42px',
                right: 0,
                width: '320px',
                maxHeight: '360px',
                overflowY: 'auto',
                zIndex: 900,
                padding: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                <strong style={{ fontSize: '0.86rem' }}>Notifications</strong>
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontSize: '0.76rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  Mark all read
                </button>
              </div>
              {notifications.length === 0 ? (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No notifications yet.</p>
              ) : (
                <div style={{ display: 'grid', gap: '0.45rem' }}>
                  {notifications.map((n) => (
                    <button
                      key={n._id}
                      type="button"
                      onClick={() => handleNotificationClick(n)}
                      style={{
                        textAlign: 'left',
                        padding: '0.55rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: n.isRead ? 'transparent' : 'rgba(232,93,4,0.08)',
                        cursor: 'pointer',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>{n.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{n.message}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <Badge tone="gray">{user.name.split(' ')[0]}</Badge>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1 }}>
        {/* Compact Left Sidebar (220px) */}
        <aside
          style={{
            width: '220px',
            background: 'var(--bg-dark-bar)',
            color: '#FFFFFF',
            padding: '0.9rem 0.65rem',
            display: 'flex',
            flexDirection: 'column',
            flexShrink: 0,
          }}
        >
          <nav style={{ display: 'grid', gap: '0.25rem', flex: 1 }}>
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              const count = badgeCountFor(t.badgeType);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedDetail(null);
                    setTab(t.id);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.55rem 0.75rem',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    background: active ? 'var(--accent-primary)' : 'transparent',
                    color: active ? '#FFFFFF' : '#9CA3AF',
                    fontWeight: active ? 700 : 500,
                    fontSize: '13.5px',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                    <Icon size={16} />
                    {t.label}
                  </span>
                  {count > 0 && (
                    <span style={{ background: '#FACC15', color: '#111827', fontSize: '0.7rem', fontWeight: 800, padding: '0 6px', borderRadius: '999px' }}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div style={{ display: 'grid', gap: '0.4rem', marginTop: '1rem' }}>
            <Link
              to="/settings"
              style={{
                padding: '0.5rem 0.75rem',
                borderRadius: '8px',
                background: '#1F2937',
                color: '#E5E7EB',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <Settings size={15} /> Settings
            </Link>
            <Link
              to="/"
              style={{
                padding: '0.5rem 0.75rem',
                borderRadius: '8px',
                background: '#1F2937',
                color: '#E5E7EB',
                fontSize: '13px',
                textAlign: 'center',
              }}
            >
              ← Back to Site
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main style={{ flex: 1, padding: '1.5rem', overflowY: 'auto' }}>
          {selectedDetail ? (
            renderDetailView()
          ) : (
            <>
              {tab === 'overview' && overview && (
                <div>
                  <h2 style={{ marginBottom: '1.25rem' }}>Overview &amp; Analytics</h2>
                  <div className="arc-grid-4" style={{ marginBottom: '1.5rem' }}>
                    <Card style={{ padding: '1rem' }}><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>REGISTRATIONS</div><div style={{ fontSize: '1.6rem', fontWeight: 900 }}>{overview.kpis.totalRegistrations}</div></Card>
                    <Card style={{ padding: '1rem' }}><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL REVENUE</div><div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--accent-primary)' }}>{formatPKR(overview.kpis.totalRevenuePKR)}</div></Card>
                    <Card style={{ padding: '1rem' }}><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ACTIVE RUNNERS</div><div style={{ fontSize: '1.6rem', fontWeight: 900 }}>{overview.kpis.activeRunners}</div></Card>
                    <Card style={{ padding: '1rem' }}><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ACTIVE API KEYS</div><div style={{ fontSize: '1.6rem', fontWeight: 900 }}>{overview.kpis.activeApiKeys}</div></Card>
                  </div>
                  <AdminCharts charts={overview.charts} />
                </div>
              )}

              {tab === 'events' && (
                <div>
                  <h2 style={{ marginBottom: '1rem' }}>Races &amp; Weekly Runs</h2>
                  <Card style={{ padding: '1.15rem', marginBottom: '1.25rem' }}>
                    <h4>Create New Race Event</h4>
                    <form onSubmit={createEvent} className="arc-grid-3" style={{ marginTop: '0.75rem', gap: '0.65rem' }}>
                      <input className="arc-input" required placeholder="Title" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} />
                      <input className="arc-input" required placeholder="Slug" value={newEvent.slug} onChange={(e) => setNewEvent({ ...newEvent, slug: e.target.value })} />
                      <input className="arc-input" type="date" value={newEvent.date} onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })} />
                      <input className="arc-input" placeholder="Location" value={newEvent.location} onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })} />
                      <input className="arc-input" type="number" placeholder="Price PKR" value={newEvent.startingPricePKR} onChange={(e) => setNewEvent({ ...newEvent, startingPricePKR: Number(e.target.value) })} />
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        <input className="arc-input" placeholder="Image URL or /uploads/..." value={newEvent.imageUrl} onChange={(e) => setNewEvent({ ...newEvent, imageUrl: e.target.value })} />
                        <label style={{ cursor: 'pointer', padding: '0.45rem 0.65rem', border: '1px solid var(--arc-border)', borderRadius: '8px', fontSize: '0.76rem' }}>
                          Upload
                          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => uploadAdminImage(e.target.files?.[0], 'misc', (url) => setNewEvent((ev) => ({ ...ev, imageUrl: url })))} />
                        </label>
                      </div>
                      <Button type="submit" size="sm">Create Event</Button>
                    </form>
                  </Card>
                  <DataTable
                    columns={[
                      { key: 'title', label: 'Event' },
                      { key: 'location', label: 'Location' },
                      { key: 'isPast', label: 'Status', render: (e) => <Badge tone={e.isPast ? 'gray' : 'green'}>{e.isPast ? 'Past' : 'Upcoming'}</Badge> },
                      {
                        key: 'actions',
                        label: 'Actions',
                        render: (e) => (
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <Button size="sm" variant="outline" onClick={async () => { await api.patch(`/events/${e._id}`, { isPast: !e.isPast }); loadAll(); }}>Toggle Past</Button>
                            <Button size="sm" variant="outline" onClick={async () => { await api.delete(`/events/${e._id}`); loadAll(); }}>Delete</Button>
                          </div>
                        ),
                      },
                    ]}
                    rows={filteredEvents}
                  />
                </div>
              )}

              {tab === 'results' && (
                <div>
                  <h2 style={{ marginBottom: '1rem' }}>Results &amp; Digital BIBs</h2>
                  <Card style={{ padding: '1.15rem' }}>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await api.post('/results', newResult);
                        dispatch(pushToast({ type: 'info', message: 'Result added & podiums recomputed!' }));
                        setNewResult((r) => ({ ...r, bib: '', runnerName: '' }));
                      }}
                      className="arc-grid-3"
                      style={{ gap: '0.65rem' }}
                    >
                      <select className="arc-select" value={newResult.eventId} onChange={(e) => setNewResult({ ...newResult, eventId: e.target.value })}>
                        {events.map((ev) => <option key={ev._id} value={ev._id}>{ev.title}</option>)}
                      </select>
                      <input className="arc-input" required placeholder="BIB" value={newResult.bib} onChange={(e) => setNewResult({ ...newResult, bib: e.target.value })} />
                      <input className="arc-input" required placeholder="Runner Name" value={newResult.runnerName} onChange={(e) => setNewResult({ ...newResult, runnerName: e.target.value })} />
                      <select className="arc-select" value={newResult.gender} onChange={(e) => setNewResult({ ...newResult, gender: e.target.value })}>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                      <select className="arc-select" value={newResult.category} onChange={(e) => setNewResult({ ...newResult, category: e.target.value })}>
                        {['5 Km', '10 Km', '21.1 Km', '42.2 Km'].map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <input className="arc-input" required placeholder="Chip Time (00:42:10)" value={newResult.chipTime} onChange={(e) => setNewResult({ ...newResult, chipTime: e.target.value })} />
                      <Button type="submit" size="sm">Add Result</Button>
                    </form>
                  </Card>
                </div>
              )}

              {tab === 'registrations' && (
                <div>
                  <h2 style={{ marginBottom: '1rem' }}>Registrations</h2>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    <input className="arc-input" style={{ maxWidth: '280px' }} placeholder="Filter by runner or BIB..." value={regFilter} onChange={(e) => setRegFilter(e.target.value)} />
                    <select className="arc-select" style={{ width: 'auto' }} value={regStatusFilter} onChange={(e) => setRegStatusFilter(e.target.value)}>
                      {['All', 'Pending Review', 'Verified', 'COD', 'Rejected'].map((st) => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </div>
                  <DataTable
                    columns={[
                      {
                        key: 'bibs',
                        label: 'BIB(s)',
                        render: (o) => (
                          <button
                            type="button"
                            onClick={() => setSelectedDetail({ kind: 'registration', item: o })}
                            style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                          >
                            {o.tickets.map((t) => t.bibNumber).join(', ')}
                          </button>
                        ),
                      },
                      { key: 'runners', label: 'Runner(s)', render: (o) => o.tickets.map((t) => `${t.runnerName} (${t.category})`).join(', ') },
                      { key: 'paymentMethod', label: 'Payment Method', render: (o) => String(o.paymentMethod || 'cod').toUpperCase() },
                      { key: 'transactionRef', label: 'Transaction Ref', render: (o) => <code>{o.transactionRef || '—'}</code> },
                      {
                        key: 'verificationStatus',
                        label: 'Status',
                        render: (o) => {
                          const st = o.verificationStatus || 'pending_review';
                          return <Badge tone={st === 'verified' ? 'green' : st === 'rejected' ? 'red' : 'yellow'}>{st}</Badge>;
                        },
                      },
                      { key: 'totalPKR', label: 'Total', render: (o) => formatPKR(o.totalPKR) },
                      {
                        key: 'actions',
                        label: 'Actions',
                        render: (o) => (
                          <div style={{ display: 'flex', gap: '0.35rem' }}>
                            <Button size="sm" variant="outline" onClick={() => handleVerifyReg(o._id, 'verified')}>Approve</Button>
                            <Button size="sm" variant="outline" onClick={() => handleVerifyReg(o._id, 'rejected')}>Reject</Button>
                          </div>
                        ),
                      },
                    ]}
                    rows={filteredRegs}
                  />
                </div>
              )}

              {tab === 'photos' && (
                <div>
                  <h2 style={{ marginBottom: '1rem' }}>Photo Galleries</h2>
                  <Card style={{ padding: '1.15rem', marginBottom: '1.25rem' }}>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await api.post(`/photos/${photoAdd.albumId}/photos`, photoAdd);
                        dispatch(pushToast({ type: 'info', message: 'Photo added!' }));
                        loadAll();
                      }}
                      className="arc-grid-3"
                      style={{ gap: '0.65rem' }}
                    >
                      <select className="arc-select" value={photoAdd.albumId} onChange={(e) => setPhotoAdd({ ...photoAdd, albumId: e.target.value })}>
                        {albums.map((a) => <option key={a._id} value={a._id}>{a.title}</option>)}
                      </select>
                      <input className="arc-input" required placeholder="Image URL" value={photoAdd.url} onChange={(e) => setPhotoAdd({ ...photoAdd, url: e.target.value })} />
                      <input className="arc-input" placeholder="BIBs (comma separated)" value={photoAdd.bibNumbers} onChange={(e) => setPhotoAdd({ ...photoAdd, bibNumbers: e.target.value })} />
                      <Button type="submit" size="sm">Add Photo</Button>
                    </form>
                  </Card>
                  <DataTable
                    columns={[
                      { key: 'title', label: 'Album' },
                      { key: 'count', label: 'Photos', render: (a) => a.photos?.length || 0 },
                      { key: 'isFree', label: 'Pricing', render: (a) => <Badge tone={a.isFree ? 'green' : 'yellow'}>{a.isFree ? 'Free' : formatPKR(a.pricePKR)}</Badge> },
                    ]}
                    rows={albums}
                  />
                </div>
              )}

              {tab === 'shop' && (
                <div>
                  <h2 style={{ marginBottom: '1rem' }}>Merch &amp; Orders</h2>
                  <Card style={{ padding: '1.15rem', marginBottom: '1.25rem' }}>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await api.post('/shop', newProduct);
                        dispatch(pushToast({ type: 'info', message: 'Product added!' }));
                        loadAll();
                      }}
                      className="arc-grid-3"
                      style={{ gap: '0.65rem' }}
                    >
                      <input className="arc-input" required placeholder="Product Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} />
                      <input className="arc-input" type="number" required placeholder="Price PKR" value={newProduct.pricePKR} onChange={(e) => setNewProduct({ ...newProduct, pricePKR: Number(e.target.value) })} />
                      <input className="arc-input" type="number" required placeholder="Stock" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })} />
                      <input className="arc-input" required placeholder="Description" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} />
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        <input className="arc-input" placeholder="Image URL or /uploads/..." value={newProduct.imageUrl} onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })} />
                        <label style={{ cursor: 'pointer', padding: '0.45rem 0.65rem', border: '1px solid var(--arc-border)', borderRadius: '8px', fontSize: '0.76rem' }}>
                          Upload
                          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => uploadAdminImage(e.target.files?.[0], 'products', (url) => setNewProduct((pr) => ({ ...pr, imageUrl: url })))} />
                        </label>
                      </div>
                      <Button type="submit" size="sm">Add Product</Button>
                    </form>
                  </Card>
                  <DataTable
                    columns={[
                      {
                        key: 'customerName',
                        label: 'Customer (Click for Detail)',
                        render: (o) => (
                          <button
                            type="button"
                            onClick={() => setSelectedDetail({ kind: 'order', item: o })}
                            style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                          >
                            {o.customerName}
                          </button>
                        ),
                      },
                      { key: 'totalPKR', label: 'Total', render: (o) => formatPKR(o.totalPKR) },
                      { key: 'status', label: 'Status', render: (o) => <Badge>{o.status}</Badge> },
                    ]}
                    rows={filteredOrders}
                  />
                </div>
              )}

              {tab === 'blog' && (
                <div>
                  <h2 style={{ marginBottom: '1rem' }}>Blog &amp; Announcements</h2>
                  <Card style={{ padding: '1.15rem', marginBottom: '1.25rem' }}>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await api.post('/community/blog', newPost);
                        setNewPost({ title: '', category: 'Announcement', content: '', isPinned: true, coverImage: '' });
                        loadAll();
                      }}
                      style={{ display: 'grid', gap: '0.65rem' }}
                    >
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        <input className="arc-input" placeholder="Cover Image URL or /uploads/..." value={newPost.coverImage} onChange={(e) => setNewPost({ ...newPost, coverImage: e.target.value })} />
                        <label style={{ cursor: 'pointer', padding: '0.45rem 0.65rem', border: '1px solid var(--arc-border)', borderRadius: '8px', fontSize: '0.76rem' }}>
                          Upload
                          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => uploadAdminImage(e.target.files?.[0], 'misc', (url) => setNewPost((bp) => ({ ...bp, coverImage: url })))} />
                        </label>
                      </div>
                      <input className="arc-input" required placeholder="Post Title" value={newPost.title} onChange={(e) => setNewPost({ ...newPost, title: e.target.value })} />
                      <textarea className="arc-textarea" required rows={3} placeholder="Announcement content..." value={newPost.content} onChange={(e) => setNewPost({ ...newPost, content: e.target.value })} />
                      <Button type="submit" size="sm" style={{ width: 'fit-content' }}>Publish Post</Button>
                    </form>
                  </Card>
                  <DataTable
                    columns={[
                      { key: 'title', label: 'Title' },
                      { key: 'category', label: 'Category' },
                      { key: 'isPinned', label: 'Pinned', render: (p) => (p.isPinned ? <Badge tone="yellow">Pinned</Badge> : 'No') },
                    ]}
                    rows={posts}
                  />
                </div>
              )}

              {tab === 'apikeys' && (
                <div>
                  <h2 style={{ marginBottom: '1rem' }}>API Keys &amp; Quotas</h2>
                  <Card style={{ padding: '1.15rem', marginBottom: '1.25rem' }}>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await api.post('/admin/api-keys', newKey);
                        setNewKey({ label: '', role: 'runner', maxRows: 20, creditsLimit: 100 });
                        loadAll();
                      }}
                      className="arc-grid-4"
                      style={{ gap: '0.65rem' }}
                    >
                      <input className="arc-input" required placeholder="Label" value={newKey.label} onChange={(e) => setNewKey({ ...newKey, label: e.target.value })} />
                      <select className="arc-select" value={newKey.role} onChange={(e) => setNewKey({ ...newKey, role: e.target.value })}>
                        <option value="runner">runner</option>
                        <option value="organizer">organizer</option>
                        <option value="admin">admin</option>
                      </select>
                      <input className="arc-input" type="number" placeholder="maxRows" value={newKey.maxRows} onChange={(e) => setNewKey({ ...newKey, maxRows: Number(e.target.value) })} />
                      <Button type="submit" size="sm">Generate Key</Button>
                    </form>
                  </Card>
                  <DataTable
                    columns={[
                      { key: 'label', label: 'Label' },
                      { key: 'keyValue', label: 'Key', render: (k) => <code>{k.keyValue}</code> },
                      { key: 'usage', label: 'Credits', render: (k) => `${k.creditsUsed} / ${k.creditsLimit}` },
                      { key: 'status', label: 'Status', render: (k) => <Badge tone={k.status === 'active' ? 'green' : 'red'}>{k.status}</Badge> },
                    ]}
                    rows={apiKeys}
                  />
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
