import { NavLink } from 'react-router-dom';

type Item = { to: string; label: string; icon: JSX.Element };

const stroke = { strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const clientItems: Item[] = [
  {
    to: '/',
    label: 'Accueil',
    icon: (
      <path d="M3 10.5L12 3l9 7.5M5.5 9.5V20h13V9.5" fill="none" stroke="currentColor" {...stroke} />
    ),
  },
  {
    to: '/prestations',
    label: 'Prestations',
    icon: (
      <>
        <path d="M4 6h16M4 12h16M4 18h10" fill="none" stroke="currentColor" {...stroke} />
      </>
    ),
  },
  {
    to: '/reservations',
    label: 'Mes RDV',
    icon: (
      <>
        <rect x="3.5" y="5" width="17" height="16" rx="3" fill="none" stroke="currentColor" {...stroke} />
        <path d="M8 3v4M16 3v4M3.5 10h17" fill="none" stroke="currentColor" {...stroke} />
      </>
    ),
  },
  {
    to: '/salon',
    label: 'Le Salon',
    icon: (
      <>
        <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" {...stroke} />
        <path d="M3.5 15l4.5-4 4 3.5L16 10l4.5 4.5" fill="none" stroke="currentColor" {...stroke} />
        <circle cx="9" cy="9" r="1.4" fill="currentColor" />
      </>
    ),
  },
  {
    to: '/profil',
    label: 'Profil',
    icon: (
      <>
        <circle cx="12" cy="8.5" r="3.8" fill="none" stroke="currentColor" {...stroke} />
        <path d="M4.5 20c1.4-4 4-6 7.5-6s6.1 2 7.5 6" fill="none" stroke="currentColor" {...stroke} />
      </>
    ),
  },
];

const adminItems: Item[] = [
  {
    to: '/pro',
    label: 'Agenda',
    icon: (
      <>
        <rect x="3.5" y="5" width="17" height="16" rx="3" fill="none" stroke="currentColor" {...stroke} />
        <path d="M8 3v4M16 3v4M3.5 10h17" fill="none" stroke="currentColor" {...stroke} />
      </>
    ),
  },
  {
    to: '/pro/clientes',
    label: 'Clientes',
    icon: (
      <>
        <circle cx="9" cy="8.5" r="3.4" fill="none" stroke="currentColor" {...stroke} />
        <path d="M2.5 19.5c1.2-3.4 3.5-5.2 6.5-5.2s5.3 1.8 6.5 5.2" fill="none" stroke="currentColor" {...stroke} />
        <path d="M16 5.5a3.4 3.4 0 010 6.6M17.5 14.8c2.2.6 3.6 2.3 4.3 4.7" fill="none" stroke="currentColor" {...stroke} />
      </>
    ),
  },
  {
    to: '/pro/publications',
    label: 'Publications',
    icon: (
      <>
        <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" {...stroke} />
        <path d="M7 9h10M7 13h7" fill="none" stroke="currentColor" {...stroke} />
      </>
    ),
  },
  {
    to: '/pro/statistiques',
    label: 'Chiffres',
    icon: (
      <path d="M5 19V11M12 19V5M19 19v-6" fill="none" stroke="currentColor" {...stroke} />
    ),
  },
];

export function BottomNav({ variant = 'client' }: { variant?: 'client' | 'admin' }) {
  const items = variant === 'admin' ? adminItems : clientItems;

  return (
    <nav
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        display: 'grid',
        gridTemplateColumns: `repeat(${items.length}, 1fr)`,
        padding: '10px 6px 22px',
        background: 'rgba(253,248,242,0.94)',
        backdropFilter: 'saturate(180%) blur(16px)',
        borderTop: '1px solid var(--cream-200)',
      }}
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          // `end` sur les racines, sinon l'onglet reste actif sur toutes les sous-pages.
          end={item.to === '/' || item.to === '/pro'}
          style={({ isActive }) => ({
            display: 'grid',
            justifyItems: 'center',
            gap: 5,
            padding: '4px 0',
            color: isActive ? 'var(--wine-500)' : 'var(--ink-400)',
            transition: 'color 0.2s ease',
          })}
        >
          {({ isActive }) => (
            <>
              <svg width="22" height="22" viewBox="0 0 24 24">
                {item.icon}
              </svg>
              <span
                style={{
                  fontSize: 9.5,
                  letterSpacing: '0.07em',
                  fontWeight: isActive ? 500 : 400,
                  textTransform: 'uppercase',
                }}
              >
                {item.label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
