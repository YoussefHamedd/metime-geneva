/**
 * Marque ME TIME : chapeau à large bord, fleur et profil de visage,
 * repris de l'enseigne de l'institut.
 */
export function LogoMark({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.82} viewBox="0 0 120 98" fill="none" aria-hidden="true">
      {/* Profil du visage, tracé fin, sous le bord du chapeau */}
      <path
        d="M48 56c-1 10 1 19 6 25 4 5 10 8 16 7"
        stroke="var(--gold-600)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M70 88c6-1 10-5 11-10"
        stroke="var(--gold-600)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Lèvres */}
      <path d="M71 76c3-2 7-2 9 0-2 3-7 3-9 0z" fill="var(--wine-500)" />
      {/* Œil suggéré */}
      <path d="M56 66c2-1.5 5-1.5 7 0" stroke="var(--ink-700)" strokeWidth="1.4" strokeLinecap="round" />

      {/* Coiffe du chapeau */}
      <path d="M33 54c-1-19 11-31 27-31s28 12 27 31z" fill="var(--wine-600)" />
      {/* Bord du chapeau */}
      <ellipse cx="60" cy="54" rx="52" ry="13.5" fill="var(--wine-500)" />
      <ellipse cx="60" cy="52" rx="52" ry="13.5" fill="var(--wine-400)" opacity="0.55" />

      {/* Fleur crème posée sur le bord */}
      <g transform="translate(30 40)">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-7"
            rx="5"
            ry="7.5"
            fill="var(--cream-100)"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle r="4" fill="var(--gold-400)" />
      </g>
    </svg>
  );
}

export function Wordmark({ size = 1, light = false }: { size?: number; light?: boolean }) {
  return (
    <div style={{ textAlign: 'center', lineHeight: 1 }}>
      <div
        style={{
          fontFamily: 'var(--serif)',
          fontSize: 30 * size,
          letterSpacing: `${0.2 * size}em`,
          textIndent: `${0.2 * size}em`,
          fontWeight: 400,
          color: light ? 'var(--cream-100)' : 'var(--ink-900)',
        }}
      >
        ME TIME
      </div>
      <div
        style={{
          fontSize: 9.5 * size,
          letterSpacing: `${0.55 * size}em`,
          textIndent: `${0.55 * size}em`,
          marginTop: 6 * size,
          fontWeight: 400,
          color: light ? 'var(--gold-300)' : 'var(--gold-600)',
        }}
      >
        GENEVA
      </div>
    </div>
  );
}

export function LogoLockup({ size = 1, light = false }: { size?: number; light?: boolean }) {
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 10 * size }}>
      <LogoMark size={62 * size} />
      <Wordmark size={size} light={light} />
    </div>
  );
}
