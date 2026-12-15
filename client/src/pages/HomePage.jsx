import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Pause, Play, MapPin, Calendar, Clock } from 'lucide-react';
import api from '../services/api';
import { useCountdown } from '../hooks/useCountdown';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Accordion } from '../components/ui/Accordion';
import { HeroCarousel } from '../components/media/HeroCarousel';
import { CustomVideoPlayer } from '../components/media/CustomVideoPlayer';
import { LottieBadge } from '../components/media/LottieBadge';
import { LeafletMap } from '../components/media/LeafletMap';
import { MEDIA_CATALOG } from '../assets/images/mediaCatalog';
import { formatPKR } from '../utils/formatPKR';

const MARQUEE_IMAGES = MEDIA_CATALOG.marqueeImages;

const HOME_ROUTE_WAYPOINTS = [
  [33.7667, 72.3609],
  [33.7785, 72.345],
  [33.7712, 72.2405],
  [33.8615, 72.4012],
  [33.8932, 72.4975],
];

const HOME_FAQS = [
  {
    question: 'Do I need to be fast to join Attock Run Club?',
    answer:
      'Not at all! Our 5 free weekly runs in Attock, Kamra Cantt, Hazro, Hasan Abdal, and Ghazi Barotha include beginner walk-jog groups as well as sub-4:30/km pace buses.',
  },
  {
    question: 'How does the 40% Photo Buyer Reward work?',
    answer:
      'Whenever you buy an official race photo album on ARC Photos, you automatically receive a 40% access code (like PHOTO40) usable on your next race registration.',
  },
  {
    question: 'Where is BIB collection for Attock Marathon 2027?',
    answer:
      'BIB & timing chip pickup is held 1 day prior at Attock Stadium Gate 2 from 10:00 AM to 6:00 PM. You can also opt for courier delivery at checkout.',
  },
  {
    question: 'Are the weekly runs really free?',
    answer:
      'Yes, 100% free every week! Just show up 10 minutes early at the meeting point or join our WhatsApp run group from the Weekly Runs page.',
  },
];

export function HomePage() {
  const [events, setEvents] = useState([]);
  const [weeklyRuns, setWeeklyRuns] = useState([]);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/events?isPast=false').then((r) => setEvents(r.data.events || [])).catch(() => {});
    api.get('/community/runs').then((r) => setWeeklyRuns(r.data.runs || [])).catch(() => {});
  }, []);

  const flagship = events.find((e) => e.isFlagship) || events[0];
  const countdown = useCountdown(flagship?.date || '2027-02-14T06:30:00+05:00');

  return (
    <div>
      {/* Hero */}
      <section className="arc-section" style={{ paddingTop: '2.5rem', paddingBottom: '2rem' }}>
        <div className="arc-container">
          <div style={{ maxWidth: '820px', marginBottom: '2rem' }}>
            <span className="arc-eyebrow">ATTOCK • KAMRA CANTT • HAZRO • HASAN ABDAL • GHAZI BAROTHA</span>
            <h1 style={{ fontSize: 'clamp(2.3rem, 5vw, 3.8rem)', marginTop: '0.6rem', marginBottom: '1rem' }}>
              Every pace, every stride. Find your start line in Attock.
            </h1>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', maxWidth: '640px', marginBottom: '1.5rem' }}>
              Pakistan’s most welcoming community running club. Train free five days a week, conquer Attock Khurd
              Bridge, and race the Attock Marathon.
            </p>
            <div style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <Button onClick={() => navigate('/event/attock-marathon-2027')}>
                Register for Attock Marathon 2027 <ArrowRight size={17} />
              </Button>
              <Link
                to="/races"
                style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-primary)' }}
              >
                See all races &gt;
              </Link>
            </div>
          </div>

          <HeroCarousel />

          {/* Dark NEXT RACE Countdown Bar */}
          <div
            style={{
              marginTop: '1rem',
              background: 'var(--bg-dark-bar)',
              color: '#FFFFFF',
              borderRadius: 'var(--radius-card)',
              padding: '1.1rem 1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-primary)', letterSpacing: '0.1em' }}>
                NEXT RACE
              </span>
              <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                {flagship?.title || 'Attock Marathon 2027'}
              </div>
              <div style={{ fontSize: '0.82rem', color: '#9CA3AF' }}>
                {flagship?.location || 'Attock Stadium & Attock Khurd Bridge'}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1.1rem', alignItems: 'center' }}>
              {[
                { label: 'days', val: countdown.days },
                { label: 'hrs', val: countdown.hours },
                { label: 'min', val: countdown.minutes },
                { label: 'sec', val: countdown.seconds },
              ].map((u) => (
                <div key={u.label} style={{ textAlign: 'center', minWidth: '48px' }}>
                  <div style={{ fontSize: '1.45rem', fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>
                    {String(u.val).padStart(2, '0')}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#9CA3AF', textTransform: 'uppercase' }}>{u.label}</div>
                </div>
              ))}
            </div>

            <Button onClick={() => navigate(`/event/${flagship?.slug || 'attock-marathon-2027'}`)}>
              Register &gt;
            </Button>
          </div>
        </div>
      </section>

      {/* Upcoming Races */}
      <section className="arc-section" style={{ background: 'var(--bg-surface)' }}>
        <div className="arc-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <span className="arc-eyebrow">CALENDAR 2027</span>
              <h2 style={{ fontSize: '2.1rem', marginTop: '0.4rem' }}>Upcoming races. Find your start line.</h2>
            </div>
            <Link to="/races" style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
              View full calendar &gt;
            </Link>
          </div>

          <div className="arc-grid-2">
            {(events.length > 0 ? events.slice(0, 2) : []).map((ev) => (
              <Card key={ev._id} hoverable>
                <img
                  src={ev.coverImage}
                  alt={ev.title}
                  style={{ width: '100%', height: '220px', objectFit: 'cover' }}
                />
                <div style={{ padding: '1.35rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                    <Badge>{ev.isFlagship ? 'Flagship Race' : 'Road Race'}</Badge>
                    <span style={{ fontWeight: 800, color: 'var(--accent-primary)' }}>
                      From {formatPKR(ev.startingPricePKR)}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.35rem', marginBottom: '0.4rem' }}>{ev.title}</h3>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '0.9rem', flexWrap: 'wrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Calendar size={14} /> {new Date(ev.date).toLocaleDateString('en-PK', { dateStyle: 'medium' })}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <MapPin size={14} /> {ev.location}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1.15rem' }}>
                    {ev.distances.map((d) => (
                      <Badge key={d} tone="gray">{d}</Badge>
                    ))}
                  </div>
                  <Button style={{ width: '100%' }} onClick={() => navigate(`/event/${ev.slug}`)}>
                    View Event &amp; Tickets
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="arc-section">
        <div className="arc-container">
          <div className="arc-grid-4">
            {[
              { num: '10 years', label: 'Running strong across Attock District' },
              { num: '20,000+', label: 'Official race & weekly run registrations' },
              { num: '1,000+', label: 'Community runs, trails & races hosted' },
              { num: '5 free', label: 'Weekly paced sessions every single week' },
            ].map((s) => (
              <Card key={s.num} style={{ padding: '1.5rem', background: 'var(--bg-surface)' }}>
                <div style={{ fontSize: '2.1rem', fontWeight: 900, color: 'var(--accent-primary)', fontFamily: 'var(--font-display)' }}>
                  {s.num}
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '0.35rem' }}>{s.label}</div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Weekly Runs */}
      <section className="arc-section" style={{ background: 'var(--bg-surface)' }}>
        <div className="arc-container">
          <div style={{ marginBottom: '2rem' }}>
            <span className="arc-eyebrow">5 FREE WEEKLY SESSIONS</span>
            <h2 style={{ fontSize: '2.1rem', marginTop: '0.4rem' }}>Weekly runs. Run together. Free, every week.</h2>
          </div>

          <div className="arc-grid-2" style={{ alignItems: 'start' }}>
            <div>
              <Card style={{ marginBottom: '1.25rem' }}>
                <img
                  src={MEDIA_CATALOG.weeklyGroupPhoto}
                  alt="Attock Run Club weekly group"
                  style={{ width: '100%', height: '300px', objectFit: 'cover' }}
                />
                <div style={{ padding: '1.35rem' }}>
                  <h3>New here? Start with a free run.</h3>
                  <ol style={{ paddingLeft: '1.15rem', color: 'var(--text-secondary)', display: 'grid', gap: '0.45rem', margin: '0.75rem 0 1.1rem' }}>
                    <li>Pick any of our 5 Attock, Kamra, or Ghazi Barotha sessions.</li>
                    <li>Show up 10 minutes early—no registration fee or gear required.</li>
                    <li>Join your pace group and grab post-run chai with the crew.</li>
                  </ol>
                  <Button variant="dark" onClick={() => navigate('/weekly-runs')}>
                    Explore All Weekly Runs
                  </Button>
                </div>
              </Card>
            </div>

            <div style={{ display: 'grid', gap: '0.85rem' }}>
              {weeklyRuns.map((run) => (
                <Card key={run._id} hoverable style={{ padding: '1rem 1.2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                    <div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.25rem' }}>
                        <Badge>{run.day}</Badge>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Clock size={13} /> {run.time}
                        </span>
                      </div>
                      <h4 style={{ margin: '0.2rem 0' }}>{run.title}</h4>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                        {run.location} • {run.distanceKm} Km • {run.pace}
                      </div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => navigate(`/weekly-runs/${run.slug}`)}>
                      Details
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Beyond the Road */}
      <section className="arc-section">
        <div className="arc-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <span className="arc-eyebrow">TRAILS &amp; EXPEDITIONS</span>
              <h2 style={{ fontSize: '2.1rem', marginTop: '0.4rem' }}>Beyond the road.</h2>
            </div>
            <Link to="/adventures" style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
              Explore Adventures &gt;
            </Link>
          </div>
          <div className="arc-grid-3">
            {[
              {
                title: 'ARC Adventures',
                desc: 'Guided endurance weekends with full support crew & recovery camps.',
                img: MEDIA_CATALOG.adventuresCards.arcAdventures,
              },
              {
                title: 'Attock Khurd Trails',
                desc: 'Single-track ridge climbs overlooking the Indus & Kabul rivers.',
                img: MEDIA_CATALOG.adventuresCards.attockKhurdTrails,
              },
              {
                title: 'Backpacking Trips',
                desc: 'Two-day Ghazi Barotha & Margalla trail treks with the ARC pack.',
                img: MEDIA_CATALOG.adventuresCards.backpackingTrips,
              },
            ].map((item) => (
              <Card key={item.title} hoverable>
                <img src={item.img} alt={item.title} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
                <div style={{ padding: '1.25rem' }}>
                  <h3>{item.title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>{item.desc}</p>
                  <Link to="/adventures" style={{ fontWeight: 700, color: 'var(--accent-primary)', fontSize: '0.9rem' }}>
                    See trips &gt;
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Finish Line Marquee + Video Player */}
      <section className="arc-section" style={{ background: 'var(--bg-surface)', overflow: 'hidden' }}>
        <div className="arc-container" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="arc-eyebrow">RACE MOMENTS</span>
            <h2 style={{ fontSize: '2.1rem', marginTop: '0.4rem' }}>Find yourself at the finish line.</h2>
          </div>
          <Button variant="outline" size="sm" onClick={() => setMarqueePaused((p) => !p)}>
            {marqueePaused ? <Play size={15} /> : <Pause size={15} />}
            {marqueePaused ? 'Play Gallery' : 'Pause Gallery'}
          </Button>
        </div>

        <div style={{ overflow: 'hidden', marginBottom: '2.5rem' }}>
          <div className={`arc-marquee-track ${marqueePaused ? 'paused' : ''}`}>
            {[...MARQUEE_IMAGES, ...MARQUEE_IMAGES].map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`Finish line ${i}`}
                style={{ width: '280px', height: '190px', objectFit: 'cover', borderRadius: 'var(--radius-card)' }}
              />
            ))}
          </div>
        </div>

        <div className="arc-container">
          <div className="arc-grid-2" style={{ alignItems: 'center' }}>
            <div>
              <Badge tone="yellow">HTML5 MEDIA API HIGHLIGHTS</Badge>
              <h3 style={{ fontSize: '1.7rem', marginTop: '0.75rem' }}>Attock Marathon Official Recap</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Watch our race highlights with custom speed controls (0.5x–2x), interactive seek bar, and instant
                volume controls.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <LottieBadge path="/lottie/medal-unlock.json" size={64} label="Finisher Medal" />
                <LottieBadge path="/lottie/finish-confetti.json" size={64} label="Finish Line" />
              </div>
            </div>
            <CustomVideoPlayer />
          </div>
        </div>
      </section>

      {/* Marathon Promo + FAQ */}
      <section className="arc-section">
        <div className="arc-container">
          <Card style={{ padding: '2rem', marginBottom: '3.5rem', background: 'var(--bg-surface)' }}>
            <div className="arc-grid-2" style={{ alignItems: 'center' }}>
              <div>
                <Badge>ATTOCK MARATHON SERIES</Badge>
                <h2 style={{ fontSize: '2rem', marginTop: '0.6rem' }}>Get ready for race day.</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                  Explore past editions from 2020–2026, inspect official chip-timed results, and claim your 2027 BIB.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <Button onClick={() => navigate('/attock-marathon')}>Explore Marathon Series</Button>
                  <Button variant="outline" onClick={() => navigate('/ai-coach')}>
                    Build 10K/21K Plan
                  </Button>
                </div>
              </div>
              <img
                src={MEDIA_CATALOG.marathonPromoPhoto}
                alt="Marathon prep"
                style={{ width: '100%', height: '240px', objectFit: 'cover', borderRadius: 'var(--radius-card)' }}
              />
            </div>
          </Card>

          <div style={{ maxWidth: '820px', margin: '0 auto 3.5rem' }}>
            <span className="arc-eyebrow">FAQ</span>
            <h2 style={{ fontSize: '2rem', margin: '0.4rem 0 1.25rem' }}>Good to know.</h2>
            <Accordion items={HOME_FAQS} />
          </div>

          {/* Square Running Map on Home Page Only */}
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <span className="arc-eyebrow">ATTOCK &amp; KAMRA CORRIDORS</span>
            <h2 style={{ fontSize: '2rem', margin: '0.4rem 0 1.25rem' }}>Explore our running routes.</h2>
            <div
              style={{
                width: '100%',
                maxWidth: '440px',
                aspectRatio: '1 / 1',
                margin: '0 auto',
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-md)',
              }}
            >
              <LeafletMap
                lat={33.81}
                lng={72.36}
                waypoints={HOME_ROUTE_WAYPOINTS}
                title="Attock & Kamra Running Routes"
                height="100%"
              />
            </div>
          </div>

          <div
            style={{
              background: 'var(--accent-primary)',
              color: '#FFFFFF',
              borderRadius: 'var(--radius-card)',
              padding: '2.5rem 2rem',
              textAlign: 'center',
            }}
          >
            <h2 style={{ fontSize: '2.1rem', color: '#FFFFFF' }}>Your start line is waiting.</h2>
            <p style={{ opacity: 0.92, maxWidth: '520px', margin: '0.5rem auto 1.5rem' }}>
              Join 2,000+ runners across Attock, Kamra Cantt, and Hazro this season.
            </p>
            <Button variant="dark" onClick={() => navigate('/event/attock-marathon-2027')}>
              Register for Attock Marathon 2027
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
