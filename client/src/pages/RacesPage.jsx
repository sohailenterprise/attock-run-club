import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users } from 'lucide-react';
import api from '../services/api';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { formatPKR } from '../utils/formatPKR';
import { MEDIA_CATALOG } from '../assets/images/mediaCatalog';

export function RacesPage({ marathonOnly = false }) {
  const [events, setEvents] = useState([]);
  const [tab, setTab] = useState('upcoming');
  const navigate = useNavigate();

  useEffect(() => {
    const query = marathonOnly ? '/events?series=attock-marathon' : '/events';
    api.get(query).then((r) => setEvents(r.data.events || [])).catch(() => {});
  }, [marathonOnly]);

  const upcoming = events.filter((e) => !e.isPast);
  const past = events.filter((e) => e.isPast).sort((a, b) => b.editionYear - a.editionYear);
  const list = tab === 'upcoming' ? upcoming : past;

  return (
    <div className="arc-container arc-section">
      <span className="arc-eyebrow">{marathonOnly ? 'FLAGSHIP SERIES' : 'RACE CALENDAR'}</span>
      <h1 style={{ fontSize: '2.5rem', marginTop: '0.4rem', marginBottom: '0.75rem' }}>
        {marathonOnly ? 'Attock Marathon Series' : 'All Attock Run Club Races'}
      </h1>
      <p style={{ color: 'var(--text-muted)', maxWidth: '640px', marginBottom: '1.75rem' }}>
        {marathonOnly
          ? 'From the 2020 inaugural run to Attock Marathon 2027 — browse upcoming registration or inspect past podiums and chip-timed results.'
          : 'Chip-timed road races, half marathons, and community challenges across Attock District.'}
      </p>

      <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '2rem' }}>
        <Button variant={tab === 'upcoming' ? 'primary' : 'outline'} onClick={() => setTab('upcoming')}>
          Active &amp; Upcoming ({upcoming.length})
        </Button>
        <Button variant={tab === 'past' ? 'primary' : 'outline'} onClick={() => setTab('past')}>
          Past Editions &amp; Results ({past.length})
        </Button>
      </div>

      <div className="arc-grid-3">
        {list.map((ev) => (
          <Card key={ev._id} hoverable>
            <img
              src={ev.coverImage || MEDIA_CATALOG.fallbacks.race}
              alt={ev.title}
              style={{ width: '100%', height: '190px', objectFit: 'cover' }}
            />
            <div style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <Badge tone={ev.isPast ? 'gray' : 'green'}>{ev.isPast ? `Edition ${ev.editionYear}` : 'Open'}</Badge>
                {!ev.isPast && (
                  <span style={{ fontWeight: 700, color: 'var(--accent-primary)', fontSize: '0.88rem' }}>
                    From {formatPKR(ev.startingPricePKR)}
                  </span>
                )}
              </div>
              <h3 style={{ fontSize: '1.2rem' }}>{ev.title}</h3>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'grid', gap: '0.25rem', margin: '0.6rem 0 1rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Calendar size={14} /> {new Date(ev.date).toLocaleDateString('en-PK', { dateStyle: 'medium' })}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <MapPin size={14} /> {ev.location}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Users size={14} /> {ev.participantsCount || 0} Runners
                </span>
              </div>
              <Button style={{ width: '100%' }} onClick={() => navigate(`/event/${ev.slug}`)}>
                {ev.isPast ? 'View Results & Podiums' : 'Register Now'}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {marathonOnly && past.length > 0 && (
        <div style={{ marginTop: '3.5rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>Earlier editions (2026–2020)</h2>
          <div className="arc-grid-4">
            {past.map((ed) => (
              <Card key={ed._id} hoverable style={{ padding: '1.1rem', cursor: 'pointer' }} onClick={() => navigate(`/event/${ed.slug}`)}>
                <Badge tone="gray">{ed.editionYear}</Badge>
                <h4 style={{ marginTop: '0.5rem' }}>{ed.title}</h4>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{ed.participantsCount} finishers</div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
