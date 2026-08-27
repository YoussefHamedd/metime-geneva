import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, Offer } from '../api';
import { useAuth } from '../auth';
import { Img, Loader, Toast } from '../components/ui';
import { dateWithYear } from '../format';

const line = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

const icon = (path: JSX.Element) => (
  <svg width="17" height="17" viewBox="0 0 24 24">
    {path}
  </svg>
);

const SETTINGS = [
  {
    label: 'Mes informations',
    icon: icon(
      <>
        <circle cx="12" cy="8" r="3.6" {...line} />
        <path d="M5 20c1.3-3.8 3.8-5.7 7-5.7s5.7 1.9 7 5.7" {...line} />
      </>,
    ),
  },
  {
    label: 'Notifications et rappels',
    icon: icon(
      <>
        <path d="M6.5 10a5.5 5.5 0 0111 0c0 4 1.5 5.5 1.5 5.5H5S6.5 14 6.5 10z" {...line} />
        <path d="M10.4 18.5a1.8 1.8 0 003.2 0" {...line} />
      </>,
    ),
  },
  {
    label: 'Moyens de paiement',
    icon: icon(
      <>
        <rect x="2.8" y="5.5" width="18.4" height="13" rx="2.2" {...line} />
        <path d="M2.8 9.8h18.4M6.5 14.6h3.5" {...line} />
      </>,
    ),
  },
  {
    label: 'Confidentialité',
    icon: icon(
      <>
        <rect x="4.8" y="10.3" width="14.4" height="9.4" rx="2.2" {...line} />
        <path d="M8.2 10.3V7.6a3.8 3.8 0 017.6 0v2.7" {...line} />
      </>,
    ),
  },
  {
    label: 'Nous contacter',
    icon: icon(
      <>
        <rect x="2.8" y="5" width="18.4" height="14" rx="2.2" {...line} />
        <path d="M3.4 6.6L12 12.7l8.6-6.1" {...line} />
      </>,
    ),
  },
];

/** Paliers de fidélité — repris du programme « offres exclusives » de l'institut. */
const TIERS = [
  { name: 'Découverte', min: 0 },
  { name: 'Complice', min: 200 },
  { name: 'Privilège', min: 500 },
  { name: 'Prestige', min: 1000 },
];

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [offers, setOffers] = useState<Offer[] | null>(null);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    api.get<Offer[]>('/offers').then(setOffers);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(''), 2600);
    return () => clearTimeout(t);
  }, [copied]);

  if (!user || !offers) return <Loader />;

  const points = user.loyaltyPoints;
  const tierIndex = TIERS.reduce((acc, t, i) => (points >= t.min ? i : acc), 0);
  const tier = TIERS[tierIndex];
  const nextTier = TIERS[tierIndex + 1];
  const progress = nextTier
    ? Math.min(100, ((points - tier.min) / (nextTier.min - tier.min)) * 100)
    : 100;

  return (
    <div className="screen with-nav">
      {/* ─── Carte de fidélité ─── */}
      <div
        style={{
          padding: '52px 20px 26px',
          background: 'linear-gradient(160deg, var(--ink-900) 0%, #3a2b26 55%, var(--wine-600) 100%)',
          color: 'var(--cream-100)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              background: 'linear-gradient(135deg, var(--gold-400), var(--gold-600))',
              fontFamily: 'var(--serif)',
              fontSize: 23,
              color: '#fff',
              flexShrink: 0,
            }}
          >
            {user.firstName[0]}
            {user.lastName[0]}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="title-serif" style={{ fontSize: 23, color: 'var(--cream-100)' }}>
              {user.firstName} {user.lastName}
            </div>
            <div style={{ fontSize: 12, opacity: 0.72, fontWeight: 300, marginTop: 2 }}>
              {user.email}
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 22,
            padding: '17px 19px',
            borderRadius: 'var(--r-md)',
            background: 'rgba(249,240,228,0.09)',
            border: '1px solid rgba(216,189,138,0.3)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div>
              <div
                style={{
                  fontSize: 9.5,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: 'var(--gold-300)',
                }}
              >
                Statut {tier.name}
              </div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 29, marginTop: 4 }}>
                {points} <span style={{ fontSize: 14 }}>points</span>
              </div>
            </div>
            <div style={{ fontSize: 24 }}>✦</div>
          </div>

          <div
            style={{
              height: 4,
              borderRadius: 2,
              background: 'rgba(249,240,228,0.16)',
              marginTop: 14,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                borderRadius: 2,
                background: 'linear-gradient(90deg, var(--gold-300), var(--gold-500))',
                transition: 'width 0.6s ease',
              }}
            />
          </div>
          <div style={{ fontSize: 11, opacity: 0.72, fontWeight: 300, marginTop: 9 }}>
            {nextTier
              ? `Encore ${nextTier.min - points} points pour le statut ${nextTier.name}`
              : 'Vous profitez du statut le plus élevé. Merci de votre fidélité !'}
          </div>
        </div>
      </div>

      {/* ─── Offres ─── */}
      <div style={{ padding: '24px 18px 0' }}>
        <div className="eyebrow">Vos avantages</div>
        <h2 className="title-serif" style={{ fontSize: 22, margin: '3px 0 14px' }}>
          Offres exclusives
        </h2>

        <div style={{ display: 'grid', gap: 12 }}>
          {offers.map((o) => {
            const locked = o.pointsCost != null && points < o.pointsCost;
            return (
              <div key={o.id} className="card" style={{ display: 'flex', opacity: locked ? 0.6 : 1 }}>
                <Img src={o.imageUrl} style={{ width: 88, flexShrink: 0 }} />
                <div style={{ padding: '13px 15px', flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 8,
                      alignItems: 'flex-start',
                    }}
                  >
                    <div className="title-serif" style={{ fontSize: 16.5, lineHeight: 1.22 }}>
                      {o.title}
                    </div>
                    {o.discountPct && (
                      <span className="chip chip-gold" style={{ fontSize: 9.5, padding: '4px 8px' }}>
                        −{o.discountPct}%
                      </span>
                    )}
                  </div>
                  <p
                    style={{
                      fontSize: 11.5,
                      color: 'var(--ink-500)',
                      fontWeight: 300,
                      lineHeight: 1.5,
                      margin: '6px 0 9px',
                    }}
                  >
                    {o.description}
                  </p>

                  {locked ? (
                    <div style={{ fontSize: 10.5, color: 'var(--ink-400)', letterSpacing: '0.06em' }}>
                      🔒 Dès {o.pointsCost} points
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(o.code);
                        setCopied(o.code);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 7,
                        padding: '6px 12px',
                        borderRadius: 999,
                        border: '1px dashed var(--gold-400)',
                        background: 'rgba(197,163,103,0.09)',
                        fontSize: 11,
                        letterSpacing: '0.1em',
                        color: 'var(--gold-600)',
                        fontWeight: 500,
                      }}
                    >
                      {o.code}
                    </button>
                  )}

                  <div style={{ fontSize: 10, color: 'var(--ink-300)', marginTop: 8 }}>
                    Valable jusqu'au {dateWithYear(o.validUntil)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── Réglages ─── */}
      <div style={{ padding: '28px 18px 0' }}>
        <div className="eyebrow" style={{ marginBottom: 12 }}>
          Mon compte
        </div>
        <div className="card">
          {SETTINGS.map(({ label, icon }, i, arr) => (
            <div key={label}>
              <button
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 13,
                  width: '100%',
                  padding: '15px 17px',
                  textAlign: 'left',
                  fontSize: 14,
                  fontWeight: 300,
                }}
              >
                <span style={{ color: 'var(--gold-600)', display: 'flex' }}>{icon}</span>
                <span style={{ flex: 1 }}>{label}</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M9 5l7 7-7 7"
                    stroke="var(--ink-300)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              {i < arr.length - 1 && <hr className="rule" />}
            </div>
          ))}
        </div>

        {(user.role === 'ADMIN' || user.role === 'STAFF') && (
          <button
            className="btn btn-gold btn-block"
            style={{ marginTop: 16 }}
            onClick={() => navigate('/pro')}
          >
            Espace institut
          </button>
        )}

        <button
          className="btn btn-ghost btn-block"
          style={{ marginTop: 12, marginBottom: 8 }}
          onClick={() => {
            logout();
            navigate('/bienvenue', { replace: true });
          }}
        >
          Se déconnecter
        </button>

        <p
          style={{
            textAlign: 'center',
            fontSize: 10.5,
            color: 'var(--ink-300)',
            letterSpacing: '0.14em',
            margin: '18px 0 4px',
          }}
        >
          ME TIME GENEVA · VERSION DE DÉMONSTRATION
        </p>
      </div>

      {copied && <Toast message={`Code ${copied} copié.`} />}
    </div>
  );
}
