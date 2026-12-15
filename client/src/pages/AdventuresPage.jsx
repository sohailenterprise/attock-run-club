import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Accordion } from '../components/ui/Accordion';
import { formatPKR } from '../utils/formatPKR';

export function AdventuresPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [adventures, setAdventures] = useState([]);
  const [tab, setTab] = useState('active');
  const [detail, setDetail] = useState(null);
  const [packingItems, setPackingItems] = useState([]);
  const [customGear, setCustomGear] = useState('');

  useEffect(() => {
    if (slug) {
      api.get(`/community/adventures/${slug}`).then((r) => {
        setDetail(r.data.adventure);
        setPackingItems((r.data.adventure.packingList || []).map((name) => ({ name, checked: false })));
      }).catch(() => setDetail(null));
    } else {
      api.get('/community/adventures').then((r) => setAdventures(r.data.adventures || [])).catch(() => {});
    }
  }, [slug]);

  if (slug) {
    if (!detail) return <div className="arc-container arc-section">Loading adventure...</div>;
    return (
      <div className="arc-container arc-section">
        <Button variant="outline" size="sm" onClick={() => navigate('/adventures')} style={{ marginBottom: '1rem' }}>
          ← All Adventures
        </Button>
        <Badge>{detail.category}</Badge>
        <h1 style={{ fontSize: '2.4rem', marginTop: '0.4rem' }}>{detail.title}</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          {detail.location} • {detail.distanceKm} Km • +{detail.elevationM}m • {formatPKR(detail.pricePKR)}
        </p>

        <div className="arc-grid-2" style={{ alignItems: 'start' }}>
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <img src={detail.coverImage} alt={detail.title} style={{ width: '100%', height: '260px', objectFit: 'cover', borderRadius: 'var(--radius-card)' }} />
            <div>
              <h3>Expedition Itinerary</h3>
              <Accordion items={(detail.itinerary || []).map((s) => ({ title: `${s.dayLabel} — ${s.title}`, content: s.details }))} />
            </div>
            <div className="arc-grid-2">
              <Card style={{ padding: '1rem' }}>
                <h4>Included</h4>
                <ul style={{ paddingLeft: '1.1rem', color: 'var(--status-success)', fontSize: '0.9rem' }}>
                  {(detail.included || []).map((i) => <li key={i}>{i}</li>)}
                </ul>
              </Card>
              <Card style={{ padding: '1rem' }}>
                <h4>Excluded</h4>
                <ul style={{ paddingLeft: '1.1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  {(detail.excluded || []).map((i) => <li key={i}>{i}</li>)}
                </ul>
              </Card>
            </div>
          </div>

          <Card style={{ padding: '1.5rem' }}>
            <h3>Interactive Packing Checklist</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Check off gear or add your own items.</p>
            <div style={{ display: 'grid', gap: '0.5rem', margin: '1rem 0' }}>
              {packingItems.map((item, idx) => (
                <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: item.checked ? 'line-through' : 'none' }}>
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() =>
                      setPackingItems((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, checked: !p.checked } : p))
                      )
                    }
                  />
                  {item.name}
                </label>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customGear.trim()) return;
                setPackingItems((prev) => [...prev, { name: customGear.trim(), checked: false }]);
                setCustomGear('');
              }}
              style={{ display: 'flex', gap: '0.5rem' }}
            >
              <input className="arc-input" placeholder="Add custom gear..." value={customGear} onChange={(e) => setCustomGear(e.target.value)} />
              <Button type="submit" size="sm">Add</Button>
            </form>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
              <strong>Cancellation Policy:</strong> {detail.cancellationPolicy}
            </p>
          </Card>
        </div>
      </div>
    );
  }

  const list = adventures.filter((a) => a.status === tab);

  return (
    <div className="arc-container arc-section">
      <span className="arc-eyebrow">BEYOND THE ROAD</span>
      <h1 style={{ fontSize: '2.4rem', marginTop: '0.4rem' }}>ARC Trails &amp; Adventures</h1>
      <div style={{ display: 'flex', gap: '0.6rem', margin: '1.5rem 0 2rem' }}>
        <Button variant={tab === 'active' ? 'primary' : 'outline'} onClick={() => setTab('active')}>
          Active &amp; Upcoming
        </Button>
        <Button variant={tab === 'past' ? 'primary' : 'outline'} onClick={() => setTab('past')}>
          Past Expeditions
        </Button>
      </div>
      <div className="arc-grid-2">
        {list.map((a) => (
          <Card key={a._id} hoverable>
            <img src={a.coverImage} alt={a.title} style={{ width: '100%', height: '210px', objectFit: 'cover' }} />
            <div style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <Badge>{a.category}</Badge>
                <strong>{formatPKR(a.pricePKR)}</strong>
              </div>
              <h3>{a.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{a.location} • {a.difficulty}</p>
              <Button style={{ width: '100%', marginTop: '0.75rem' }} onClick={() => navigate(`/adventures/${a.slug}`)}>
                View Itinerary &amp; Gear
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
