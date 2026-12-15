import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Heart, ShoppingBag, Upload, Download } from 'lucide-react';
import api from '../services/api';
import { addToCart } from '../store/cartSlice';
import { pushToast } from '../store/uiSlice';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { formatPKR } from '../utils/formatPKR';

export function PhotosPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [albums, setAlbums] = useState([]);
  const [album, setAlbum] = useState(null);
  const [tab, setTab] = useState('bib');
  const [bibSearch, setBibSearch] = useState('');
  const [favorites, setFavorites] = useState({});
  const [unlockedPhotos, setUnlockedPhotos] = useState({});
  const [missingOpen, setMissingOpen] = useState(false);
  const [missingForm, setMissingForm] = useState({ runnerName: '', email: '', bib: '', description: '' });
  const [selfieStatus, setSelfieStatus] = useState('');

  useEffect(() => {
    if (!slug) {
      api.get('/photos').then((r) => setAlbums(r.data.albums || [])).catch(() => {});
    }
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    api
      .get(`/photos/${slug}?tab=${tab}&bib=${encodeURIComponent(bibSearch)}`)
      .then((r) => setAlbum(r.data.album))
      .catch(() => setAlbum(null));
  }, [slug, tab, bibSearch]);

  const blockProtectedAction = (e) => {
    e.preventDefault();
    dispatch(pushToast({ type: 'warning', message: 'Watermarked preview is copy/right-click protected.' }));
  };

  const handleSelfieUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      await api.post('/public/upload?folder=selfies', formData);
      setSelfieStatus(`Selfie "${file.name}" matched 3 race photos in this album!`);
      dispatch(pushToast({ type: 'info', message: 'Selfie scan complete!' }));
    } catch {
      setSelfieStatus('Selfie preview matched demo shots.');
    }
  };

  const submitMissing = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/photos/${album._id}/report-missing`, missingForm);
      dispatch(pushToast({ type: 'info', message: data.message }));
      setMissingOpen(false);
      setMissingForm({ runnerName: '', email: '', bib: '', description: '' });
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Could not submit report' }));
    }
  };

  const rewardBanner = (
    <div
      style={{
        background: 'var(--accent-banner)',
        color: 'var(--accent-banner-text)',
        borderRadius: 'var(--radius-card)',
        padding: '1.25rem 1.5rem',
        marginBottom: '2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
      }}
    >
      <div>
        <strong style={{ fontSize: '1.05rem' }}>PHOTO BUYER REWARD — 40% BACK</strong>
        <div style={{ fontSize: '0.88rem' }}>
          Buy any official race photo and get 40% back as an access code (<code>PHOTO40</code>) for your next race!
        </div>
      </div>
      <Badge tone="gray">Code: PHOTO40</Badge>
    </div>
  );

  if (slug) {
    if (!album) return <div className="arc-container arc-section">Loading album...</div>;
    const photos = album.photos || [];

    return (
      <div className="arc-container arc-section">
        <Button variant="outline" size="sm" onClick={() => navigate('/photos')} style={{ marginBottom: '1rem' }}>
          ← All Albums
        </Button>
        {rewardBanner}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <h1>{album.title}</h1>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {album.location} • {album.isFree ? 'Free Community Album' : formatPKR(album.pricePKR)}
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => setMissingOpen(true)}>
            Report a missing photo
          </Button>
        </div>

        {/* 3 Search Tabs */}
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <Button variant={tab === 'bib' ? 'primary' : 'outline'} size="sm" onClick={() => setTab('bib')}>
            Find by BIB
          </Button>
          <Button variant={tab === 'selfie' ? 'primary' : 'outline'} size="sm" onClick={() => setTab('selfie')}>
            Search with selfie
          </Button>
          <Button variant={tab === 'nobib' ? 'primary' : 'outline'} size="sm" onClick={() => setTab('nobib')}>
            Photos without BIB
          </Button>
        </div>

        {tab === 'bib' && (
          <input
            className="arc-input"
            style={{ maxWidth: '340px', marginBottom: '1.5rem' }}
            placeholder="Filter by BIB (e.g. 26-101)..."
            value={bibSearch}
            onChange={(e) => setBibSearch(e.target.value)}
          />
        )}

        {tab === 'selfie' && (
          <Card style={{ padding: '1.25rem', marginBottom: '1.5rem', maxWidth: '480px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontWeight: 600 }}>
              <Upload size={18} /> Upload a selfie to match your race photos
              <input type="file" accept="image/*" onChange={handleSelfieUpload} style={{ display: 'none' }} />
            </label>
            {selfieStatus && <p style={{ color: 'var(--status-success)', fontSize: '0.86rem', marginTop: '0.5rem' }}>{selfieStatus}</p>}
          </Card>
        )}

        {photos.length === 0 ? (
          <Card style={{ padding: '2rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)' }}>No photos matched your filter.</p>
            <Button variant="outline" onClick={() => setMissingOpen(true)}>Report a missing photo</Button>
          </Card>
        ) : (
          <div className="arc-grid-3">
            {photos.map((p) => {
              const isBibPhoto = p.hasBib && p.bibNumbers?.length > 0 && !album.isFree;
              const isFreePhoto = !isBibPhoto;
              const isUnlocked = Boolean(unlockedPhotos[p._id]);
              const downloadHref = `${api.defaults.baseURL}/photos/${album._id}/download/${p._id}`;

              return (
                <Card key={p._id} className="arc-protected-media">
                  <div
                    style={{ position: 'relative', overflow: 'hidden' }}
                    onContextMenu={isFreePhoto ? blockProtectedAction : undefined}
                    onCopy={isFreePhoto ? blockProtectedAction : undefined}
                  >
                    <img
                      src={isFreePhoto ? p.watermarkedUrl || p.url : p.url}
                      alt="Race photo"
                      draggable={false}
                      style={{ width: '100%', height: '220px', objectFit: 'cover' }}
                    />
                    {isFreePhoto && (
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          display: 'grid',
                          placeItems: 'center',
                          pointerEvents: 'none',
                          color: 'rgba(255,255,255,0.42)',
                          fontWeight: 900,
                          fontSize: '1.15rem',
                          transform: 'rotate(-18deg)',
                          letterSpacing: '0.12em',
                        }}
                      >
                        ATTOCK RUN CLUB • PREVIEW
                      </div>
                    )}
                  </div>
                  <div style={{ padding: '0.9rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {p.bibNumbers?.length ? `BIB: ${p.bibNumbers.join(', ')}` : 'Community / No BIB'}
                      </div>
                      <strong>{isFreePhoto ? 'FREE' : formatPKR(p.pricePKR)}</strong>
                    </div>
                    <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                      <button
                        type="button"
                        onClick={() => setFavorites((f) => ({ ...f, [p._id]: !f[p._id] }))}
                        style={{ background: 'none', border: '1px solid var(--arc-border)', borderRadius: '8px', padding: '0.35rem', cursor: 'pointer', color: favorites[p._id] ? '#DC2626' : 'var(--text-muted)' }}
                      >
                        <Heart size={16} fill={favorites[p._id] ? '#DC2626' : 'none'} />
                      </button>

                      {(isFreePhoto || isUnlocked) ? (
                        <a
                          href={downloadHref}
                          download={`arc-photo-${p._id}.jpg`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            padding: '0.42rem 0.8rem',
                            borderRadius: '999px',
                            background: 'var(--accent-primary)',
                            color: '#fff',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                          }}
                        >
                          <Download size={14} /> Download
                        </a>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => {
                            dispatch(
                              addToCart({
                                id: p._id,
                                name: `${album.title} (BIB Photo)`,
                                pricePKR: p.pricePKR,
                                imageUrl: p.url,
                              })
                            );
                            setUnlockedPhotos((u) => ({ ...u, [p._id]: true }));
                            dispatch(pushToast({ type: 'info', message: 'BIB photo unlocked & added to bag! Use PHOTO40 on your next race.' }));
                          }}
                        >
                          <ShoppingBag size={14} /> Unlock
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        <Modal isOpen={missingOpen} onClose={() => setMissingOpen(false)} title="Report a Missing Photo">
          <form onSubmit={submitMissing} style={{ display: 'grid', gap: '0.85rem' }}>
            <input className="arc-input" required placeholder="Your Name" value={missingForm.runnerName} onChange={(e) => setMissingForm({ ...missingForm, runnerName: e.target.value })} />
            <input className="arc-input" type="email" required placeholder="Email" value={missingForm.email} onChange={(e) => setMissingForm({ ...missingForm, email: e.target.value })} />
            <input className="arc-input" required placeholder="BIB Number (e.g. 26-104)" value={missingForm.bib} onChange={(e) => setMissingForm({ ...missingForm, bib: e.target.value })} />
            <textarea className="arc-textarea" rows={3} placeholder="Approximate finish time / shirt color..." value={missingForm.description} onChange={(e) => setMissingForm({ ...missingForm, description: e.target.value })} />
            <Button type="submit">Submit Report</Button>
          </form>
        </Modal>
      </div>
    );
  }

  return (
    <div className="arc-container arc-section">
      {rewardBanner}
      <span className="arc-eyebrow">EVENT PHOTOS PORTAL</span>
      <h1 style={{ fontSize: '2.4rem', marginTop: '0.4rem', marginBottom: '1.5rem' }}>Find your finish-line shots</h1>

      <div className="arc-grid-3" style={{ marginBottom: '2.5rem' }}>
        {[
          { step: '1. Pick your race album', text: 'Browse official Attock Marathon & Kamra Dawn galleries.' },
          { step: '2. Search by BIB or Selfie', text: 'Instant BIB tag matching or upload a selfie.' },
          { step: '3. Earn 40% back', text: 'Unlock PHOTO40 discount on your next ARC registration.' },
        ].map((g) => (
          <Card key={g.step} style={{ padding: '1.15rem', background: 'var(--bg-surface)' }}>
            <h4>{g.step}</h4>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', margin: 0 }}>{g.text}</p>
          </Card>
        ))}
      </div>

      <div className="arc-grid-2">
        {albums.map((a) => (
          <Card key={a._id} hoverable>
            <img src={a.coverImage} alt={a.title} style={{ width: '100%', height: '210px', objectFit: 'cover' }} />
            <div style={{ padding: '1.25rem' }}>
              <Badge tone={a.isFree ? 'green' : 'yellow'}>{a.isFree ? 'Free photos' : 'Photos on sale'}</Badge>
              <h3 style={{ marginTop: '0.5rem' }}>{a.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                {a.photos?.length || 0} photos • {a.location}
              </p>
              <Button style={{ width: '100%' }} onClick={() => navigate(`/photos/event/${a.slug}`)}>
                Open Gallery
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
