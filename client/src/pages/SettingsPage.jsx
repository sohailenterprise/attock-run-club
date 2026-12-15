import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Copy, RefreshCw, KeyRound } from 'lucide-react';
import api from '../services/api';
import { setApiKey } from '../store/apiKeySlice';
import { pushToast } from '../store/uiSlice';
import { useTheme } from '../hooks/useTheme';
import { THEMES } from '../theme/themes';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export function SettingsPage() {
  const user = useSelector((s) => s.auth.user);
  const currentKey = useSelector((s) => s.apiKey.keyValue);
  const [inputKey, setInputKey] = useState(currentKey || '');
  const [personalKey, setPersonalKey] = useState(null);
  const [loadingKey, setLoadingKey] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (!user) {
      setPersonalKey(null);
      return;
    }
    setLoadingKey(true);
    api
      .get('/auth/me/api-key')
      .then((r) => {
        setPersonalKey(r.data.apiKey);
        if (!currentKey && r.data.apiKey?.keyValue) {
          setInputKey(r.data.apiKey.keyValue);
          dispatch(setApiKey(r.data.apiKey.keyValue));
        }
      })
      .catch(() => {})
      .finally(() => setLoadingKey(false));
  }, [user]);

  const saveKey = (e) => {
    e.preventDefault();
    dispatch(setApiKey(inputKey));
    dispatch(pushToast({ type: 'info', message: 'API access key updated.' }));
  };

  const rotatePersonalKey = async () => {
    try {
      const { data } = await api.post('/auth/me/api-key/rotate');
      setPersonalKey(data.apiKey);
      setInputKey(data.apiKey.keyValue);
      dispatch(setApiKey(data.apiKey.keyValue));
      dispatch(pushToast({ type: 'info', message: 'New personal API key generated!' }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Could not rotate key' }));
    }
  };

  const copyKey = () => {
    if (!personalKey?.keyValue) return;
    navigator.clipboard?.writeText(personalKey.keyValue);
    dispatch(pushToast({ type: 'info', message: 'API key copied to clipboard.' }));
  };

  return (
    <div className="arc-container arc-section" style={{ maxWidth: '720px' }}>
      <span className="arc-eyebrow">ACCOUNT &amp; PREFERENCES</span>
      <h1 style={{ fontSize: '2.3rem', marginTop: '0.4rem', marginBottom: '1.5rem' }}>Settings &amp; API Access</h1>

      <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <KeyRound size={18} color="var(--accent-primary)" />
          <h3 style={{ margin: 0 }}>Personal API Access Key</h3>
        </div>

        {!user ? (
          <div style={{ marginTop: '0.75rem' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
              Sign in or create an Attock Run Club account to view, copy, or rotate your personal API access key.
            </p>
            <Button onClick={() => navigate('/login')}>Log In / Sign Up</Button>
          </div>
        ) : (
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Your personal key is linked to <strong>{user.email}</strong> and automatically attached to race timing and
              results requests.
            </p>

            {loadingKey ? (
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>Loading your key...</p>
            ) : (
              personalKey && (
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--arc-border)',
                    borderRadius: '10px',
                    padding: '0.85rem 1rem',
                    marginBottom: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <code style={{ fontWeight: 700, fontSize: '0.92rem' }}>{personalKey.keyValue}</code>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      Credits: {personalKey.creditsUsed} / {personalKey.creditsLimit} • Row Cap: {personalKey.maxRows}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Badge tone="green">{personalKey.status}</Badge>
                    <Button type="button" size="sm" variant="outline" onClick={copyKey}>
                      <Copy size={14} /> Copy
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={rotatePersonalKey}>
                      <RefreshCw size={14} /> Rotate
                    </Button>
                  </div>
                </div>
              )
            )}

            <form onSubmit={saveKey} style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              <input
                className="arc-input"
                style={{ flex: 1, minWidth: '220px' }}
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="Paste an authorized x-api-key..."
              />
              <Button type="submit">Save Key</Button>
            </form>
          </div>
        )}
      </Card>

      <Card style={{ padding: '1.5rem' }}>
        <h3>Theme Switcher</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1rem' }}>
          Choose your preferred Attock Run Club visual palette.
        </p>
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTheme(t.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.9rem 1rem',
                borderRadius: '10px',
                border: theme === t.id ? `2px solid ${t.swatch}` : '1px solid var(--arc-border)',
                background: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div>
                <strong>{t.name}</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t.description}</div>
              </div>
              <span style={{ width: 22, height: 22, borderRadius: '50%', background: t.swatch }} />
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
