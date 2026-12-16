import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles, Pin, Trophy } from 'lucide-react';
import api from '../services/api';
import { loginUser, registerUser, setUser } from '../store/authSlice';
import { pushToast } from '../store/uiSlice';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { DataTable } from '../components/ui/DataTable';
import { AlphanumericCaptcha } from '../components/ui/AlphanumericCaptcha';
import { validatePasswordStrength } from '../utils/validators';

export function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [summaries, setSummaries] = useState({});
  const dispatch = useDispatch();

  useEffect(() => {
    api.get('/community/blog').then((r) => setPosts(r.data.posts || [])).catch(() => {});
  }, []);

  const handleSummarize = async (id) => {
    try {
      const { data } = await api.post(`/community/blog/${id}/summarize`);
      setSummaries((s) => ({ ...s, [id]: data.summary }));
    } catch {
      dispatch(pushToast({ type: 'error', message: 'Failed to summarize post.' }));
    }
  };

  if (forgotMode) {
    return (
      <div className="arc-container arc-section" style={{ maxWidth: '480px' }}>
        <Card style={{ padding: '2rem' }}>
          <h2>Forgot Password</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Enter your email address to receive a 15-minute password reset link.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const { data } = await api.post('/auth/forgot-password', { email });
                dispatch(pushToast({ type: 'info', message: data.message }));
                setForgotMode(false);
              } catch (err) {
                dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Request failed' }));
              }
            }}
            style={{ display: 'grid', gap: '0.9rem' }}
          >
            <input className="arc-input" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button type="submit">Send Reset Link</Button>
            <Button type="button" variant="outline" onClick={() => setForgotMode(false)}>Back to Login</Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="arc-container arc-section">
      <span className="arc-eyebrow">COMMUNITY &amp; ANNOUNCEMENTS</span>
      <h1 style={{ fontSize: '2.4rem', marginTop: '0.4rem', marginBottom: '2rem' }}>Attock Run Club Journal</h1>
      <div className="arc-grid-2">
        {posts.map((p) => (
          <Card key={p._id} hoverable>
            {p.coverImage && <img src={p.coverImage} alt={p.title} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />}
            <div style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                {p.isPinned && <Badge tone="yellow"><Pin size={12} /> Pinned</Badge>}
                <Badge>{p.category}</Badge>
              </div>
              <h3>{p.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{p.content}</p>
              {summaries[p._id] && (
                <div style={{ background: 'var(--bg-surface)', padding: '0.75rem', borderRadius: '8px', fontSize: '0.84rem', marginBottom: '0.75rem' }}>
                  <strong><Sparkles size={13} /> AI Summary:</strong> {summaries[p._id]}
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>By {p.authorName}</span>
                <Button size="sm" variant="outline" onClick={() => handleSummarize(p._id)}>
                  <Sparkles size={14} /> AI Summarize
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function LeaderboardPage() {
  const [runners, setRunners] = useState([]);
  const [km, setKm] = useState('');
  const [day, setDay] = useState('Fri');
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();

  const load = () => {
    api.get('/auth/leaderboard').then((r) => setRunners(r.data.runners || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleLog = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/me/workout', { km: Number(km), day });
      setKm('');
      dispatch(pushToast({ type: 'info', message: 'Run logged to leaderboard!' }));
      load();
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Login to log runs' }));
    }
  };

  if (forgotMode) {
    return (
      <div className="arc-container arc-section" style={{ maxWidth: '480px' }}>
        <Card style={{ padding: '2rem' }}>
          <h2>Forgot Password</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Enter your email address to receive a 15-minute password reset link.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const { data } = await api.post('/auth/forgot-password', { email });
                dispatch(pushToast({ type: 'info', message: data.message }));
                setForgotMode(false);
              } catch (err) {
                dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Request failed' }));
              }
            }}
            style={{ display: 'grid', gap: '0.9rem' }}
          >
            <input className="arc-input" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button type="submit">Send Reset Link</Button>
            <Button type="button" variant="outline" onClick={() => setForgotMode(false)}>Back to Login</Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="arc-container arc-section">
      <span className="arc-eyebrow">CLUB DISTANCE TRACKER</span>
      <h1 style={{ fontSize: '2.4rem', marginTop: '0.4rem', marginBottom: '1.5rem' }}>Attock Run Club Leaderboard</h1>

      {user && (
        <Card style={{ padding: '1.25rem', marginBottom: '2rem' }}>
          <form onSubmit={handleLog} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <strong>Log Today’s Run:</strong>
            <input
              className="arc-input"
              style={{ width: '140px' }}
              type="number"
              step="0.1"
              min="0.5"
              placeholder="KM (e.g. 6.5)"
              value={km}
              onChange={(e) => setKm(e.target.value)}
              required
            />
            <select className="arc-select" style={{ width: 'auto' }} value={day} onChange={(e) => setDay(e.target.value)}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <Button type="submit" size="sm">Log KM</Button>
          </form>
        </Card>
      )}

      <DataTable
        columns={[
          { key: 'rank', label: 'Rank', render: (_r, idx) => <Badge tone={idx < 3 ? 'yellow' : 'gray'}><Trophy size={12} /> #{idx + 1}</Badge> },
          { key: 'name', label: 'Runner' },
          { key: 'city', label: 'Hub' },
          { key: 'level', label: 'Level' },
          { key: 'weeklyCurrentKm', label: 'This Week', render: (r) => `${r.weeklyCurrentKm || 0} km` },
          { key: 'totalKm', label: 'Total KM', render: (r) => <strong>{r.totalKm || 0} km</strong> },
        ]}
        rows={runners}
      />
    </div>
  );
}

export function AiCoachPage() {
  const [mode, setMode] = useState('plan');
  const [distance, setDistance] = useState('10K');
  const [fitness, setFitness] = useState('intermediate');
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState(null);

  const askCoach = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/public/ai-coach', { mode, distance, fitness, question });
    setResult(data);
  };

  if (forgotMode) {
    return (
      <div className="arc-container arc-section" style={{ maxWidth: '480px' }}>
        <Card style={{ padding: '2rem' }}>
          <h2>Forgot Password</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Enter your email address to receive a 15-minute password reset link.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const { data } = await api.post('/auth/forgot-password', { email });
                dispatch(pushToast({ type: 'info', message: data.message }));
                setForgotMode(false);
              } catch (err) {
                dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Request failed' }));
              }
            }}
            style={{ display: 'grid', gap: '0.9rem' }}
          >
            <input className="arc-input" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button type="submit">Send Reset Link</Button>
            <Button type="button" variant="outline" onClick={() => setForgotMode(false)}>Back to Login</Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="arc-container arc-section">
      <span className="arc-eyebrow">SMART TRAINING</span>
      <h1 style={{ fontSize: '2.4rem', marginTop: '0.4rem', marginBottom: '1.5rem' }}>ARC AI Run Coach</h1>

      <Card style={{ padding: '1.5rem', maxWidth: '720px' }}>
        <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          <Button size="sm" variant={mode === 'plan' ? 'primary' : 'outline'} onClick={() => setMode('plan')}>5K/10K/21K Plan</Button>
          <Button size="sm" variant={mode === 'recommender' ? 'primary' : 'outline'} onClick={() => setMode('recommender')}>Weekly Run Recommender</Button>
          <Button size="sm" variant={mode === 'faq' ? 'primary' : 'outline'} onClick={() => setMode('faq')}>Club FAQ Assistant</Button>
        </div>

        <form onSubmit={askCoach} style={{ display: 'grid', gap: '1rem' }}>
          {mode !== 'faq' ? (
            <div className="arc-grid-2">
              <select className="arc-select" value={distance} onChange={(e) => setDistance(e.target.value)}>
                <option value="5K">5K Fun Run</option>
                <option value="10K">10K Challenge</option>
                <option value="21.1K">21.1K Half Marathon</option>
              </select>
              <select className="arc-select" value={fitness} onChange={(e) => setFitness(e.target.value)}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          ) : (
            <input
              className="arc-input"
              placeholder="Ask about BIB collection, PHOTO40, or weekly runs..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
          )}
          <Button type="submit">Generate Coach Guidance</Button>
        </form>

        {result && (
          <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--bg-surface)', borderRadius: '8px' }}>
            {result.title && <h3>{result.title}</h3>}
            {result.plan && (
              <div style={{ display: 'grid', gap: '0.65rem', marginTop: '0.75rem' }}>
                {result.plan.map((w) => (
                  <div key={w.week}>
                    <strong>{w.week} — {w.focus}:</strong> {w.sessions}
                  </div>
                ))}
              </div>
            )}
            {result.recommendation && <p style={{ margin: 0 }}>{result.recommendation}</p>}
            {result.answer && <p style={{ margin: 0 }}>{result.answer}</p>}
          </div>
        )}
      </Card>
    </div>
  );
}

export function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('Attock');

  const [verifyStep, setVerifyStep] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaExpected, setCaptchaExpected] = useState('');

  const { loading, error } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (!verifyStep || secondsLeft <= 0) return undefined;
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    if (forgotMode) {
    return (
      <div className="arc-container arc-section" style={{ maxWidth: '480px' }}>
        <Card style={{ padding: '2rem' }}>
          <h2>Forgot Password</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Enter your email address to receive a 15-minute password reset link.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const { data } = await api.post('/auth/forgot-password', { email });
                dispatch(pushToast({ type: 'info', message: data.message }));
                setForgotMode(false);
              } catch (err) {
                dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Request failed' }));
              }
            }}
            style={{ display: 'grid', gap: '0.9rem' }}
          >
            <input className="arc-input" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button type="submit">Send Reset Link</Button>
            <Button type="button" variant="outline" onClick={() => setForgotMode(false)}>Back to Login</Button>
          </form>
        </Card>
      </div>
    );
  }

  return () => clearInterval(id);
  }, [verifyStep, secondsLeft]);

  const submit = async (e) => {
    e.preventDefault();
    if (!captchaInput || captchaInput.trim().toUpperCase() !== captchaExpected) {
      dispatch(pushToast({ type: 'error', message: 'CAPTCHA does not match. Please try again.' }));
      return;
    }
    if (isRegister) {
      const pwdErr = validatePasswordStrength(password);
      if (pwdErr) {
        dispatch(pushToast({ type: 'error', message: pwdErr }));
        return;
      }
      const res = await dispatch(registerUser({ name, email, password, city }));
      if (!res.error && res.payload?.requiresVerification) {
        setVerifyStep(true);
        setSecondsLeft(300);
        dispatch(pushToast({ type: 'info', message: 'Verification email sent! Enter the 6-digit code.' }));
      }
      return;
    }
    const res = await dispatch(loginUser({ email, password }));
    if (!res.error) {
      dispatch(pushToast({ type: 'info', message: 'Welcome to Attock Run Club!' }));
      navigate('/profile');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/verify-otp', { email, otpCode });
      localStorage.setItem('arc_token', data.token);
      if (data.apiKey) localStorage.setItem('arc_api_key', data.apiKey);
      dispatch(setUser(data.user));
      dispatch(pushToast({ type: 'info', message: 'Account verified! Welcome to Attock Run Club.' }));
      navigate('/profile');
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Invalid OTP' }));
    }
  };

  const handleResendOtp = async () => {
    try {
      const { data } = await api.post('/auth/resend-otp', { email });
      setSecondsLeft(300);
      dispatch(pushToast({ type: 'info', message: data.message }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Could not resend OTP' }));
    }
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  if (verifyStep) {
    if (forgotMode) {
    return (
      <div className="arc-container arc-section" style={{ maxWidth: '480px' }}>
        <Card style={{ padding: '2rem' }}>
          <h2>Forgot Password</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Enter your email address to receive a 15-minute password reset link.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const { data } = await api.post('/auth/forgot-password', { email });
                dispatch(pushToast({ type: 'info', message: data.message }));
                setForgotMode(false);
              } catch (err) {
                dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Request failed' }));
              }
            }}
            style={{ display: 'grid', gap: '0.9rem' }}
          >
            <input className="arc-input" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button type="submit">Send Reset Link</Button>
            <Button type="button" variant="outline" onClick={() => setForgotMode(false)}>Back to Login</Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
      <div className="arc-container arc-section" style={{ maxWidth: '480px' }}>
        <Card style={{ padding: '2rem' }}>
          <h2>Verify Account</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Enter the 6-digit confirmation code sent to <strong>{email}</strong>, or click the verification link in your email.
          </p>
          <form onSubmit={handleVerifyOtp} style={{ display: 'grid', gap: '0.9rem' }}>
            <input
              className="arc-input"
              required
              maxLength={6}
              placeholder="6-digit OTP (e.g. 123456)"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem' }}>
              <span>Expires in: <strong>{mm}:{ss}</strong></span>
              <button
                type="button"
                onClick={handleResendOtp}
                style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontWeight: 600, cursor: 'pointer' }}
              >
                Resend Code
              </button>
            </div>
            <Button type="submit">Verify &amp; Continue</Button>
          </form>
        </Card>
      </div>
    );
  }

  if (forgotMode) {
    return (
      <div className="arc-container arc-section" style={{ maxWidth: '480px' }}>
        <Card style={{ padding: '2rem' }}>
          <h2>Forgot Password</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Enter your email address to receive a 15-minute password reset link.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const { data } = await api.post('/auth/forgot-password', { email });
                dispatch(pushToast({ type: 'info', message: data.message }));
                setForgotMode(false);
              } catch (err) {
                dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Request failed' }));
              }
            }}
            style={{ display: 'grid', gap: '0.9rem' }}
          >
            <input className="arc-input" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button type="submit">Send Reset Link</Button>
            <Button type="button" variant="outline" onClick={() => setForgotMode(false)}>Back to Login</Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="arc-container arc-section" style={{ maxWidth: '480px' }}>
      <Card style={{ padding: '2rem' }}>
        <h2>{isRegister ? 'Join Attock Run Club' : 'Runner & Organizer Login'}</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', marginBottom: '1.25rem' }}>
          {isRegister
            ? 'Create your ARC account to register for races, track weekly runs, and manage your personal API key.'
            : 'Sign in with your Attock Run Club email and password.'}
        </p>

        {error && <div style={{ color: 'var(--status-danger)', fontSize: '0.86rem', marginBottom: '0.8rem' }}>{error}</div>}

        <form onSubmit={submit} style={{ display: 'grid', gap: '0.9rem' }}>
          {isRegister && (
            <>
              <input className="arc-input" required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
              <input className="arc-input" placeholder="City (Attock, Kamra, Hazro...)" value={city} onChange={(e) => setCity(e.target.value)} />
            </>
          )}
          <input className="arc-input" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="arc-input" type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <AlphanumericCaptcha
            value={captchaInput}
            onChange={setCaptchaInput}
            onCodeChange={setCaptchaExpected}
          />
          <Button type="submit" disabled={loading}>{isRegister ? 'Create Account' : 'Sign In'}</Button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => setIsRegister((r) => !r)}
            style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: 600 }}
          >
            {isRegister ? 'Already a member? Sign in' : 'New runner? Create an account'}
          </button>
          {!isRegister && (
            <button
              type="button"
              onClick={() => setForgotMode(true)}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.84rem' }}
            >
              Forgot password?
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [status, setStatus] = useState('Verifying your email...');

  useEffect(() => {
    const token = params.get('token');
    const email = params.get('email');
    if (!token || !email) {
      setStatus('Invalid verification link.');
      return;
    }
    api
      .get(`/auth/verify-link?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`)
      .then(({ data }) => {
        localStorage.setItem('arc_token', data.token);
        if (data.apiKey) localStorage.setItem('arc_api_key', data.apiKey);
        dispatch(setUser(data.user));
        dispatch(pushToast({ type: 'info', message: 'Email verified! Welcome to Attock Run Club.' }));
        navigate('/profile');
      })
      .catch((err) => {
        setStatus(err.response?.data?.error || 'Verification link expired or invalid.');
      });
  }, [params, dispatch, navigate]);

  if (forgotMode) {
    return (
      <div className="arc-container arc-section" style={{ maxWidth: '480px' }}>
        <Card style={{ padding: '2rem' }}>
          <h2>Forgot Password</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Enter your email address to receive a 15-minute password reset link.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const { data } = await api.post('/auth/forgot-password', { email });
                dispatch(pushToast({ type: 'info', message: data.message }));
                setForgotMode(false);
              } catch (err) {
                dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Request failed' }));
              }
            }}
            style={{ display: 'grid', gap: '0.9rem' }}
          >
            <input className="arc-input" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button type="submit">Send Reset Link</Button>
            <Button type="button" variant="outline" onClick={() => setForgotMode(false)}>Back to Login</Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="arc-container arc-section" style={{ maxWidth: '480px', textAlign: 'center' }}>
      <Card style={{ padding: '2rem' }}>
        <h2>Email Verification</h2>
        <p style={{ color: 'var(--text-muted)' }}>{status}</p>
        <Button onClick={() => navigate('/login')}>Go to Login</Button>
      </Card>
    </div>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [newPassword, setNewPassword] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    const pwdErr = validatePasswordStrength(newPassword);
    if (pwdErr) {
      dispatch(pushToast({ type: 'error', message: pwdErr }));
      return;
    }
    try {
      const { data } = await api.post('/auth/reset-password', {
        email: params.get('email'),
        token: params.get('token'),
        newPassword,
      });
      dispatch(pushToast({ type: 'info', message: data.message }));
      navigate('/login');
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Reset failed' }));
    }
  };

  return (
    <div className="arc-container arc-section" style={{ maxWidth: '480px' }}>
      <Card style={{ padding: '2rem' }}>
        <h2>Set New Password</h2>
        <form onSubmit={submit} style={{ display: 'grid', gap: '0.9rem', marginTop: '1rem' }}>
          <input
            className="arc-input"
            type="password"
            required
            placeholder="New Password (8-64 chars, upper, lower, number, special)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Button type="submit">Update Password</Button>
        </form>
      </Card>
    </div>
  );
}

export function LegalPage({ title, summary }) {
  if (forgotMode) {
    return (
      <div className="arc-container arc-section" style={{ maxWidth: '480px' }}>
        <Card style={{ padding: '2rem' }}>
          <h2>Forgot Password</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Enter your email address to receive a 15-minute password reset link.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const { data } = await api.post('/auth/forgot-password', { email });
                dispatch(pushToast({ type: 'info', message: data.message }));
                setForgotMode(false);
              } catch (err) {
                dispatch(pushToast({ type: 'error', message: err.response?.data?.error || 'Request failed' }));
              }
            }}
            style={{ display: 'grid', gap: '0.9rem' }}
          >
            <input className="arc-input" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button type="submit">Send Reset Link</Button>
            <Button type="button" variant="outline" onClick={() => setForgotMode(false)}>Back to Login</Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="arc-container arc-section" style={{ maxWidth: '820px' }}>
      <span className="arc-eyebrow">ATTOCK RUN CLUB</span>
      <h1 style={{ fontSize: '2.4rem', marginTop: '0.4rem', marginBottom: '1rem' }}>{title}</h1>
      <Card style={{ padding: '1.75rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
        <p>{summary}</p>
        <p>
          Attock Run Club operates across Attock Stadium, Kamra Cantt, Hazro, Hasan Abdal, Attock Khurd, and Ghazi
          Barotha. For support, reach out at <strong>hello@attockrunclub.pk</strong>.
        </p>
      </Card>
    </div>
  );
}
