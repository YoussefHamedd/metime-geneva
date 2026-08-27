import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth';

/**
 * En-tête commun aux écrans de l'institut.
 * Porte le bouton de déconnexion : l'espace professionnel n'a pas d'onglet
 * « Profil », il serait sinon impossible de quitter la session.
 */
export function AdminHeader({
  eyebrow,
  title,
  badge,
  children,
}: {
  eyebrow: string;
  title: string;
  badge?: string;
  children?: ReactNode;
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div
      style={{
        padding: '52px 20px 18px',
        background: 'linear-gradient(160deg, var(--ink-900), #3d2e28)',
        color: 'var(--cream-100)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="eyebrow" style={{ color: 'var(--gold-300)' }}>
            {eyebrow}
          </div>
          <h1
            className="title-serif"
            style={{ fontSize: 27, marginTop: 4, color: 'var(--cream-100)' }}
          >
            {title}
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, paddingTop: 2 }}>
          {badge && (
            <span
              style={{
                fontSize: 10,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: 'var(--gold-300)',
                border: '1px solid rgba(216,189,138,0.4)',
                borderRadius: 999,
                padding: '6px 12px',
                whiteSpace: 'nowrap',
              }}
            >
              {badge}
            </span>
          )}

          <button
            onClick={() => {
              logout();
              navigate('/bienvenue', { replace: true });
            }}
            title="Se déconnecter"
            aria-label="Se déconnecter"
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              border: '1px solid rgba(216,189,138,0.4)',
              color: 'var(--gold-300)',
              flexShrink: 0,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M14.5 4.5H18a1.5 1.5 0 011.5 1.5v12a1.5 1.5 0 01-1.5 1.5h-3.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10 8l-4 4 4 4M6 12h9"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {children}
    </div>
  );
}
