import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, Clock, ExternalLink, MessageCircle } from 'lucide-react';
import api from '../services/api';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { LeafletMap } from '../components/media/LeafletMap';

export function WeeklyRunsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [runs, setRuns] = useState([]);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    if (slug) {
      api.get(`/community/runs/${slug}`).then((r) => setDetail(r.data.run)).catch(() => setDetail(null));
    } else {
      api.get('/community/runs').then((r) => setRuns(r.data.runs || [])).catch(() => {});
    }
  }, [slug]);

  if (slug) {
    if (!detail) return <div className="arc-container arc-section">Loading weekly run...</div>;
    return (
      <div className="arc-container arc-section">
        <Button variant="outline" size="sm" onClick={() => navigate('/weekly-runs')} style={{ marginBottom: '1.25rem' }}>
          ← All Weekly Runs
        </Button>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Badge>{detail.day}</Badge>
          <Badge tone="green">FREE</Badge>
        </div>
        <h1 style={{ fontSize: '2.4rem' }}>{detail.title}</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
          {detail.location} • {detail.distanceKm} Km • Pace: {detail.pace} • Pacer: {detail.pacerName}
        </p>

        <div className="arc-grid-2" style={{ alignItems: 'start', marginBottom: '2rem' }}>
          <Card style={{ padding: '1.5rem' }}>
            <h3>Session Details</h3>
            <div style={{ display: 'grid', gap: '0.65rem', margin: '1rem 0' }}>
              <div><Clock size={15} /> <strong>Start Time:</strong> {detail.time}</div>
              <div><MapPin size={15} /> <strong>Meeting Point:</strong> {detail.meetingPoint}</div>
              <div><strong>Target Distance:</strong> {detail.distanceKm} Km</div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <a href={detail.whatsappUrl} target="_blank" rel="noreferrer">
                <Button><MessageCircle size={16} /> Join WhatsApp Group</Button>
              </a>
              <a href={detail.stravaUrl} target="_blank" rel="noreferrer">
                <Button variant="outline"><ExternalLink size={16} /> Strava Club Route</Button>
              </a>
            </div>
          </Card>

          <Card style={{ padding: '1.5rem' }}>
            <h3>What You’ll Work On</h3>
            <div style={{ display: 'grid', gap: '0.65rem', marginTop: '0.9rem' }}>
              {(detail.focusPoints || []).map((pt) => (
                <div key={pt} style={{ padding: '0.7rem 0.9rem', background: 'var(--bg-surface)', borderRadius: '8px', fontWeight: 600 }}>
                  ✓ {pt}
                </div>
              ))}
            </div>
          </Card>
        </div>

        <h3 style={{ marginBottom: '0.75rem' }}>Meeting Point Map</h3>
        <LeafletMap
          lat={detail.routeCoords?.lat || 33.7667}
          lng={detail.routeCoords?.lng || 72.3609}
          title={detail.meetingPoint}
        />
      </div>
    );
  }

  return (
    <div className="arc-container arc-section">
      <span className="arc-eyebrow">5 FREE WEEKLY ACTIVITIES</span>
      <h1 style={{ fontSize: '2.4rem', marginTop: '0.4rem' }}>Weekly runs. Run together. Free, every week.</h1>
      <p style={{ color: 'var(--text-muted)', maxWidth: '640px', marginBottom: '2rem' }}>
        Five community-led pace sessions across Attock Stadium, Kamra Cantt Park, Attock Khurd Bridge, Ghazi Barotha
        Canal, and Hasan Abdal.
      </p>

      <div className="arc-grid-3">
        {runs.map((run) => (
          <Card key={run._id} hoverable>
            <img src={run.coverImage} alt={run.title} style={{ width: '100%', height: '185px', objectFit: 'cover' }} />
            <div style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <Badge>{run.day} • {run.time}</Badge>
                <Badge tone="green">Free</Badge>
              </div>
              <h3>{run.title}</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                {run.meetingPoint} • {run.distanceKm} Km
              </p>
              <Button style={{ width: '100%', marginTop: '0.75rem' }} onClick={() => navigate(`/weekly-runs/${run.slug}`)}>
                View Session &amp; Map
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
