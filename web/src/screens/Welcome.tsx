import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { LogoLockup } from '../components/Logo';
import { ApiError } from '../api';

type Mode = 'intro' | 'login' | 'register';

/* Icônes filaires, dans l'esprit des pictogrammes de l'affiche de l'institut. */
const line = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

const BENEFITS = [
  {
    title: 'Réservez',
    text: 'vos rendez-vous en quelques secondes',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24">
        <rect x="3.5" y="5.5" width="17" height="15" rx="2" {...line} />
        <path d="M3.5 10h17M8 3.5v4M16 3.5v4" {...line} />
        <circle cx="8.5" cy="14" r="1" fill="currentColor" />
        <circle cx="12" cy="14" r="1" fill="currentColor" />
        <circle cx="15.5" cy="14" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    title: 'Suivez',
    text: 'vos réservations et vos rappels',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="8.5" {...line} />
        <path d="M12 7v5.2l3.4 2" {...line} />
      </svg>
    ),
  },
  {
    title: 'Profitez',
    text: "d'offres exclusives et de points fidélité",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24">
        <path d="M3.8 11.5h16.4v8.2a1 1 0 01-1 1H4.8a1 1 0 01-1-1z" {...line} />
        <rect x="2.8" y="7.6" width="18.4" height="3.9" rx="1" {...line} />
        <path d="M12 7.6v13.1" {...line} />
        <path d="M12 7.6S10.6 3.4 8.4 3.4a2.1 2.1 0 000 4.2zM12 7.6s1.4-4.2 3.6-4.2a2.1 2.1 0 010 4.2z" {...line} />
      </svg>
    ),
  },
];

const field: React.CSSProperties = {
  width: '100%',
  padding: '14px 16px',
  borderRadius: 'var(--r-md)',
  border: '1px solid var(--cream-300)',
  background: 'rgba(255,255,255,0.75)',
  outline: 'none',
  fontSize: 15,
  fontWeight: 300,
};

const labelStyle: React.CSSProperties = {
  fontSize: 10.5,
  letterSpacing: '0.16em',
  textTransform: 'uppercase',
  color: 'var(--ink-400)',
  marginBottom: 7,
  display: 'block',
};

export default function Welcome() {
  const [mode, setMode] = useState<Mode>('intro');
  const [form, setForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user =
        mode === 'login'
          ? await login(form.email, form.password)
          : await register({
              email: form.email,
              password: form.password,
              firstName: form.firstName,
              lastName: form.lastName,
              phone: form.phone || undefined,
            });
      navigate(user.role === 'CLIENT' ? '/' : '/pro', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Connexion impossible');
    } finally {
      setBusy(false);
    }
  };

  const quickLogin = async (email: string) => {
    setBusy(true);
    setError('');
    try {
      const user = await login(email, 'demo1234');
      navigate(user.role === 'CLIENT' ? '/' : '/pro', { replace: true });
    } catch {
      setError('Connexion impossible');
      setBusy(false);
    }
  };

  return (
    <div
      className="screen"
      style={{
        background:
          'linear-gradient(170deg, var(--cream-100) 0%, var(--cream-200) 45%, var(--cream-300) 100%)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Filet doré décoratif, comme le cadre de l'affiche */}
      <div
        style={{
          position: 'absolute',
          inset: 16,
          border: '1px solid var(--gold-300)',
          borderRadius: 30,
          opacity: 0.5,
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '48px 38px',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div className="rise" style={{ marginBottom: 34 }}>
          <LogoLockup size={1.05} />
        </div>

        {mode === 'intro' && (
          <div className="fade-in">
            <p
              style={{
                textAlign: 'center',
                fontFamily: 'var(--serif)',
                fontSize: 21,
                fontStyle: 'italic',
                fontWeight: 300,
                lineHeight: 1.5,
                color: 'var(--ink-700)',
                margin: '0 0 8px',
              }}
            >
              Votre parenthèse beauté,
              <br />
              au cœur de Genève.
            </p>
            <hr className="rule" style={{ margin: '24px 40px 26px' }} />

            <div style={{ display: 'grid', gap: 18, marginBottom: 34 }}>
              {BENEFITS.map(({ icon, title, text }) => (
                <div key={title} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      background: 'rgba(255,255,255,0.6)',
                      border: '1px solid var(--gold-300)',
                      flexShrink: 0,
                      color: 'var(--gold-600)',
                    }}
                  >
                    {icon}
                  </div>
                  <div style={{ fontSize: 13.5, lineHeight: 1.45 }}>
                    <b style={{ fontWeight: 500 }}>{title}</b>{' '}
                    <span style={{ color: 'var(--ink-500)', fontWeight: 300 }}>{text}</span>
                  </div>
                </div>
              ))}
            </div>

            <button className="btn btn-primary btn-block" onClick={() => setMode('register')}>
              Créer mon compte
            </button>
            <button
              className="btn btn-ghost btn-block"
              style={{ marginTop: 10 }}
              onClick={() => setMode('login')}
            >
              J'ai déjà un compte
            </button>
          </div>
        )}

        {mode !== 'intro' && (
          <form className="fade-in" onSubmit={submit}>
            <div style={{ textAlign: 'center', marginBottom: 22 }}>
              <div className="eyebrow">{mode === 'login' ? 'Bon retour' : 'Bienvenue'}</div>
              <h2 className="title-serif" style={{ fontSize: 25, marginTop: 6 }}>
                {mode === 'login' ? 'Connexion' : 'Créer mon compte'}
              </h2>
            </div>

            <div style={{ display: 'grid', gap: 14 }}>
              {mode === 'register' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label style={labelStyle}>Prénom</label>
                    <input style={field} value={form.firstName} onChange={set('firstName')} required />
                  </div>
                  <div>
                    <label style={labelStyle}>Nom</label>
                    <input style={field} value={form.lastName} onChange={set('lastName')} required />
                  </div>
                </div>
              )}

              <div>
                <label style={labelStyle}>Adresse e-mail</label>
                <input
                  style={field}
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={set('email')}
                  required
                />
              </div>

              {mode === 'register' && (
                <div>
                  <label style={labelStyle}>Téléphone (facultatif)</label>
                  <input
                    style={field}
                    type="tel"
                    placeholder="+41 79 000 00 00"
                    value={form.phone}
                    onChange={set('phone')}
                  />
                </div>
              )}

              <div>
                <label style={labelStyle}>Mot de passe</label>
                <input
                  style={field}
                  type="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={form.password}
                  onChange={set('password')}
                  required
                />
              </div>
            </div>

            {error && (
              <div
                style={{
                  marginTop: 14,
                  padding: '11px 14px',
                  borderRadius: 'var(--r-sm)',
                  background: 'rgba(142,31,47,0.08)',
                  color: 'var(--wine-500)',
                  fontSize: 12.5,
                  fontWeight: 300,
                }}
              >
                {error}
              </div>
            )}

            <button
              className="btn btn-primary btn-block"
              style={{ marginTop: 20 }}
              disabled={busy}
              type="submit"
            >
              {busy ? 'Un instant…' : mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
              }}
              style={{
                display: 'block',
                margin: '16px auto 0',
                fontSize: 12.5,
                color: 'var(--ink-500)',
                fontWeight: 300,
              }}
            >
              {mode === 'login' ? "Pas encore de compte ? S'inscrire" : 'Déjà cliente ? Se connecter'}
            </button>
          </form>
        )}
      </div>

      {/* Raccourcis de démonstration — à retirer avant la mise en production. */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          padding: '0 38px 34px',
          textAlign: 'center',
        }}
      >
        <div className="eyebrow" style={{ marginBottom: 10, opacity: 0.75 }}>
          Accès démonstration
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn btn-ghost"
            style={{ flex: 1, padding: '12px 8px', fontSize: 11 }}
            disabled={busy}
            onClick={() => quickLogin('sophie@demo.ch')}
          >
            Côté cliente
          </button>
          <button
            className="btn btn-ghost"
            style={{ flex: 1, padding: '12px 8px', fontSize: 11 }}
            disabled={busy}
            onClick={() => quickLogin('nathalie@metime.ch')}
          >
            Côté institut
          </button>
        </div>
      </div>
    </div>
  );
}
