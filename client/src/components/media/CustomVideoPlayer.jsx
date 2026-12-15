import React, { useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { formatTime } from '../../utils/formatTime';
import { RACE_VIDEO_FALLBACK_URL } from '../../assets/videos/videoSources';
import { MEDIA_CATALOG } from '../../assets/images/mediaCatalog';

export function CustomVideoPlayer({ src = RACE_VIDEO_FALLBACK_URL, poster }) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [playbackRate, setPlaybackRate] = useState(1);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play();
      setPlaying(true);
    } else {
      vid.pause();
      setPlaying(false);
    }
  };

  const handleSeek = (e) => {
    const val = Number(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const handleVolume = (e) => {
    const val = Number(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setMuted(val === 0);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMuted = !muted;
    videoRef.current.muted = nextMuted;
    setMuted(nextMuted);
  };

  const handleSpeed = (e) => {
    const rate = Number(e.target.value);
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  return (
    <div
      style={{
        background: '#111827',
        borderRadius: 'var(--radius-card)',
        overflow: 'hidden',
        border: '1px solid var(--arc-border)',
        color: '#FFFFFF',
      }}
    >
      <div style={{ position: 'relative' }}>
        <video
          ref={videoRef}
          src={src}
          poster={poster || MEDIA_CATALOG.videoPoster}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
          onEnded={() => setPlaying(false)}
          onClick={togglePlay}
          style={{ width: '100%', maxHeight: '380px', objectFit: 'cover', display: 'block', cursor: 'pointer' }}
        />
      </div>
      <div
        style={{
          padding: '0.85rem 1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.85rem',
          flexWrap: 'wrap',
          background: '#0F172A',
        }}
      >
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Pause video' : 'Play video'}
          style={{
            background: 'var(--accent-primary)',
            color: '#fff',
            border: 'none',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
          }}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>

        <span style={{ fontSize: '0.82rem', fontVariantNumeric: 'tabular-nums', minWidth: '88px' }}>
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        <input
          type="range"
          min={0}
          max={duration || 100}
          step="0.1"
          value={currentTime}
          onChange={handleSeek}
          aria-label="Seek video"
          style={{ flex: 1, accentColor: 'var(--accent-primary)', minWidth: '120px' }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={handleVolume}
            aria-label="Volume"
            style={{ width: '70px', accentColor: 'var(--accent-primary)' }}
          />
        </div>

        <select
          value={playbackRate}
          onChange={handleSpeed}
          aria-label="Playback speed"
          style={{
            background: '#1E293B',
            color: '#fff',
            border: '1px solid #334155',
            borderRadius: '6px',
            padding: '0.25rem 0.45rem',
            fontSize: '0.8rem',
          }}
        >
          {[0.5, 1, 1.25, 1.5, 2].map((r) => (
            <option key={r} value={r}>
              {r}x
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
