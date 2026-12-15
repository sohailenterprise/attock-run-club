import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { CloudSun, MapPin, Calendar, Trophy, Search, Plus, Minus } from 'lucide-react';
import api from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { setRaceCheckout } from '../store/cartSlice';
import { pushToast } from '../store/uiSlice';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Accordion } from '../components/ui/Accordion';
import { DataTable } from '../components/ui/DataTable';
import { LeafletMap } from '../components/media/LeafletMap';
import { formatPKR } from '../utils/formatPKR';

export function EventDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [event, setEvent] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  // Ticket widget state
  const [selectedCategory, setSelectedCategory] = useState('10 Km');
  const [qty, setQty] = useState(1);
  const [accessCodeInput, setAccessCodeInput] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [unlockedCode, setUnlockedCode] = useState('');

  // Past event results state
  const [pastTab, setPastTab] = useState('results');
  const [resultCat, setResultCat] = useState('10 Km');
  const [podiums, setPodiums] = useState({ men: [], women: [] });
  const [results, setResults] = useState([]);
  const [resultsMeta, setResultsMeta] = useState({ total: 0, limitApplied: 20, creditsRemaining: null });
  const [resultsError, setResultsError] = useState('');
  const [searchQ, setSearchQ] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const debouncedQ = useDebounce(searchQ, 250);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/events/${slug}`)
      .then((res) => {
        const ev = res.data.event;
        setEvent(ev);
        if (ev.distances?.length) setSelectedCategory(ev.distances[1] || ev.distances[0]);
      })
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));

    api.get('/public/weather').then((r) => setWeather(r.data)).catch(() => {});
  }, [slug]);

  useEffect(() => {
    if (!event?.isPast) return;
    api
      .get(`/results/${event._id}/podiums?category=${encodeURIComponent(resultCat)}`)
      .then((r) => setPodiums(r.data))
      .catch(() => {});

    setResultsError('');
    api
      .get(`/results/${event._id}?category=${encodeURIComponent(resultCat)}&q=${encodeURIComponent(debouncedQ)}&limit=20`)
      .then((r) => {
        setResults(r.data.results || []);
        setResultsMeta({
          total: r.data.total,
          limitApplied: r.data.limitApplied,
          creditsRemaining: r.data.creditsRemaining,
        });
      })
      .catch((err) => {
        setResultsError(err.response?.data?.error || 'Unable to load results (check API key in /settings)');
      });
  }, [event, resultCat, debouncedQ]);

  useEffect(() => {
    if (!event?.isPast || !debouncedQ.trim()) {
      setSuggestions([]);
      return;
    }
    api
      .get(`/results/${event._id}/autocomplete?q=${encodeURIComponent(debouncedQ)}`)
      .then((r) => setSuggestions(r.data.suggestions || []))
      .catch(() => {});
  }, [event, debouncedQ]);

  const handleUnlockCode = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/events/${event.slug}/unlock`, { code: accessCodeInput });
      setDiscountPercent(data.discountPercent);
      setUnlockedCode(data.code);
      dispatch(pushToast({ type: 'info', message: data.message }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Invalid access code' }));
    }
  };

  const openTier =
    event?.pricingTiers?.find((t) => t.status === 'open') ||
    event?.pricingTiers?.[0] || { pricePKR: event?.startingPricePKR || 2000 };
  const unitPrice = Math.round(openTier.pricePKR * (1 - discountPercent / 100));

  const proceedToCheckout = () => {
    const tickets = Array.from({ length: qty }, () => ({
      category: selectedCategory,
      pricePKR: openTier.pricePKR,
    }));
    dispatch(
      setRaceCheckout({
        eventSlug: event.slug,
        tickets,
        accessCode: unlockedCode,
        discountPercent,
      })
    );
    navigate('/checkout');
  };

  if (loading) return <div className="arc-container arc-section">Loading event...</div>;
  if (!event) return <div className="arc-container arc-section"><h2>Event not found (404)</h2></div>;

  return (
    <div className="arc-container arc-section">
      {/* Header Banner */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
          <Badge>{event.isPast ? `Past Edition ${event.editionYear}` : 'Upcoming Race'}</Badge>
          {event.distances.map((d) => (
            <Badge key={d} tone="gray">{d}</Badge>
          ))}
        </div>
        <h1 style={{ fontSize: '2.5rem' }}>{event.title}</h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '720px' }}>{event.subtitle || event.description}</p>
      </div>

      {/* 4-Stat Bar */}
      <div className="arc-grid-4" style={{ marginBottom: '2rem' }}>
        <Card style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DATE</div>
          <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem' }}>
            <Calendar size={15} /> {new Date(event.date).toLocaleDateString('en-PK', { dateStyle: 'medium' })}
          </div>
        </Card>
        <Card style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>LOCATION</div>
          <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem' }}>
            <MapPin size={15} /> {event.location}
          </div>
        </Card>
        <Card style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>RUNNERS</div>
          <div style={{ fontWeight: 700, marginTop: '0.25rem' }}>{event.participantsCount || 0}+ Registered</div>
        </Card>
        <Card style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ELEVATION / CUT-OFF</div>
          <div style={{ fontWeight: 700, marginTop: '0.25rem' }}>{event.elevationGainM}m • {event.cutOffHours}h</div>
        </Card>
      </div>

      {/* Past Event Results | Details Toggle */}
      {event.isPast && (
        <div style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1.5rem' }}>
            <Button variant={pastTab === 'results' ? 'primary' : 'outline'} onClick={() => setPastTab('results')}>
              Results &amp; Podiums
            </Button>
            <Button variant={pastTab === 'details' ? 'primary' : 'outline'} onClick={() => setPastTab('details')}>
              Course Details
            </Button>
          </div>

          {pastTab === 'results' && (
            <div>
              {/* Category Filter Pills & Autocomplete Search */}
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {['5 Km', '10 Km', '21.1 Km', '42.2 Km'].map((cat) => (
                    <Button
                      key={cat}
                      size="sm"
                      variant={resultCat === cat ? 'dark' : 'outline'}
                      onClick={() => setResultCat(cat)}
                    >
                      {cat}
                    </Button>
                  ))}
                </div>

                <div style={{ position: 'relative', minWidth: '280px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--arc-border)', borderRadius: '8px', padding: '0 0.7rem' }}>
                    <Search size={16} color="var(--text-muted)" />
                    <input
                      className="arc-input"
                      style={{ border: 'none', outline: 'none' }}
                      placeholder="Search BIB (e.g. 26-101) or Name..."
                      value={searchQ}
                      onChange={(e) => setSearchQ(e.target.value)}
                    />
                  </div>
                  {suggestions.length > 0 && (
                    <div
                      className="arc-card"
                      style={{ position: 'absolute', top: '105%', left: 0, right: 0, zIndex: 50, padding: '0.35rem' }}
                    >
                      {suggestions.map((s) => (
                        <button
                          key={s._id}
                          type="button"
                          onClick={() => {
                            setSearchQ(s.bib);
                            setResultCat(s.category);
                            setSuggestions([]);
                          }}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            background: 'none',
                            border: 'none',
                            padding: '0.45rem 0.6rem',
                            cursor: 'pointer',
                            fontSize: '0.84rem',
                          }}
                        >
                          <strong>{s.bib}</strong> — {s.runnerName} ({s.category} • {s.chipTime})
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Men & Women Podium Cards */}
              <div className="arc-grid-2" style={{ marginBottom: '2rem' }}>
                {[
                  { title: `Men’s Podium (${resultCat})`, list: podiums.men || [] },
                  { title: `Women’s Podium (${resultCat})`, list: podiums.women || [] },
                ].map((pod) => (
                  <Card key={pod.title} style={{ padding: '1.25rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.9rem' }}>
                      <Trophy size={18} color="var(--accent-primary)" /> {pod.title}
                    </h3>
                    {pod.list.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No finishers recorded in this category.</p>
                    ) : (
                      <div style={{ display: 'grid', gap: '0.6rem' }}>
                        {pod.list.map((r) => (
                          <div
                            key={r._id}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '0.55rem 0.75rem',
                              borderRadius: '8px',
                              background: 'var(--bg-surface)',
                            }}
                          >
                            <div>
                              <Badge tone={r.position === 1 ? 'yellow' : 'gray'}>#{r.position}</Badge>{' '}
                              <strong style={{ marginLeft: '0.35rem' }}>{r.runnerName}</strong>
                              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginLeft: '0.4rem' }}>
                                BIB {r.bib}
                              </span>
                            </div>
                            <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{r.chipTime}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                ))}
              </div>

              {/* Results Table (Week 7 x-api-key protected) */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h3>All Results ({resultsMeta.total})</h3>
                {resultsMeta.creditsRemaining !== null && (
                  <Badge tone="gray">
                    API Cap: {resultsMeta.limitApplied} rows • Credits Left: {resultsMeta.creditsRemaining}
                  </Badge>
                )}
              </div>

              {resultsError ? (
                <Card style={{ padding: '1.25rem', borderColor: 'var(--status-danger)' }}>
                  <strong style={{ color: 'var(--status-danger)' }}>{resultsError}</strong>
                </Card>
              ) : (
                <DataTable
                  columns={[
                    { key: 'position', label: 'Pos' },
                    { key: 'bib', label: 'BIB' },
                    { key: 'runnerName', label: 'Name' },
                    { key: 'chipTime', label: 'Time' },
                    { key: 'gap', label: 'Gap' },
                    { key: 'startTime', label: 'Start' },
                    { key: 'finishTime', label: 'Finish' },
                    {
                      key: 'status',
                      label: 'Status',
                      render: (r) => <Badge tone="green">{r.status}</Badge>,
                    },
                  ]}
                  rows={results}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* Main 2-column Event Details + Sticky Ticket Widget */}
      {(!event.isPast || pastTab === 'details') && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.55fr) minmax(300px, 1fr)', gap: '2rem', alignItems: 'start' }}>
          <div style={{ display: 'grid', gap: '2rem' }}>
            <img
              src={event.coverImage}
              alt={event.title}
              style={{ width: '100%', height: '320px', objectFit: 'cover', borderRadius: 'var(--radius-card)' }}
            />

            {/* Pricing Tiers */}
            {event.pricingTiers?.length > 0 && (
              <div>
                <h2 style={{ marginBottom: '1rem' }}>Registration &amp; ticket pricing</h2>
                <div className="arc-grid-2">
                  {event.pricingTiers.map((tier) => (
                    <Card key={tier.label} style={{ padding: '1.1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{tier.label}</strong>
                        <Badge
                          tone={
                            tier.status === 'open' ? 'green' : tier.status === 'sold_out' ? 'red' : 'gray'
                          }
                        >
                          {tier.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>
                      <div style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0.45rem 0', color: 'var(--accent-primary)' }}>
                        {formatPKR(tier.pricePKR)}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{tier.description}</div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* BIB Collection */}
            <Card style={{ padding: '1.25rem', background: 'var(--bg-surface)' }}>
              <h3>BIB &amp; Timing Chip Collection</h3>
              <p style={{ color: 'var(--text-secondary)', margin: '0.4rem 0 0' }}>{event.bibCollectionInfo}</p>
            </Card>

            {/* Route Map (Leaflet) */}
            <div>
              <h2 style={{ marginBottom: '0.75rem' }}>Course Route Map</h2>
              <LeafletMap
                lat={event.routeCoords?.lat || 33.7667}
                lng={event.routeCoords?.lng || 72.3609}
                waypoints={event.routeCoords?.waypoints || []}
                title={event.title}
              />
            </div>

            {/* Open-Meteo Weather Widget */}
            {weather && (
              <Card style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <CloudSun size={32} color="var(--accent-primary)" />
                  <div>
                    <div style={{ fontWeight: 700 }}>{weather.location}</div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>{weather.condition}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{weather.temperatureC}°C</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Wind: {weather.windSpeedKmh} km/h</div>
                </div>
              </Card>
            )}

            {/* Event FAQs */}
            {event.faqs?.length > 0 && (
              <div>
                <h2 style={{ marginBottom: '0.75rem' }}>Event FAQ</h2>
                <Accordion items={event.faqs} />
              </div>
            )}
          </div>

          {/* Sticky Ticket Widget */}
          {!event.isPast && (
            <Card style={{ padding: '1.5rem', position: 'sticky', top: '92px' }}>
              <h3 style={{ marginBottom: '0.35rem' }}>Register for {event.title}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                {openTier.label} tier is open now.
              </p>

              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Select Distance Category
              </label>
              <select
                className="arc-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{ marginBottom: '1rem' }}
              >
                {event.distances.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Tickets</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    style={{ width: 32, height: 32, borderRadius: '8px', border: '1px solid var(--arc-border)', background: 'none', cursor: 'pointer' }}
                  >
                    <Minus size={14} />
                  </button>
                  <strong style={{ minWidth: '20px', textAlign: 'center' }}>{qty}</strong>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(10, q + 1))}
                    style={{ width: 32, height: 32, borderRadius: '8px', border: '1px solid var(--arc-border)', background: 'none', cursor: 'pointer' }}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <form onSubmit={handleUnlockCode} style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Have an access code? (Try PHOTO40)
                </label>
                <div style={{ display: 'flex', gap: '0.45rem' }}>
                  <input
                    className="arc-input"
                    placeholder="Enter code..."
                    value={accessCodeInput}
                    onChange={(e) => setAccessCodeInput(e.target.value)}
                  />
                  <Button type="submit" variant="outline" size="sm">
                    Apply
                  </Button>
                </div>
              </form>

              <div style={{ borderTop: '1px solid var(--arc-border)', paddingTop: '0.9rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                  <span>Price per ticket</span>
                  <span>{formatPKR(unitPrice)}</span>
                </div>
                {discountPercent > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--status-success)' }}>
                    <span>Code {unlockedCode}</span>
                    <span>-{discountPercent}%</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.15rem', marginTop: '0.4rem' }}>
                  <span>Total</span>
                  <span style={{ color: 'var(--accent-primary)' }}>{formatPKR(unitPrice * qty)}</span>
                </div>
              </div>

              <Button style={{ width: '100%' }} onClick={proceedToCheckout}>
                Continue to Runner Details
              </Button>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
