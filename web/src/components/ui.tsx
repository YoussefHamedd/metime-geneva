import { ReactNode, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

/** Image avec fondu au chargement et repli discret si l'URL échoue. */
export function Img({
  src,
  alt = '',
  ratio,
  radius,
  className = '',
  style,
}: {
  src?: string;
  alt?: string;
  ratio?: string;
  radius?: number | string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [state, setState] = useState<'loading' | 'ok' | 'fail'>('loading');

  return (
    <div
      className={`img-wrap ${className}`}
      style={{ aspectRatio: ratio, borderRadius: radius, ...style }}
    >
      {src && state !== 'fail' && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={state === 'ok' ? 'loaded' : ''}
          onLoad={() => setState('ok')}
          onError={() => setState('fail')}
        />
      )}
    </div>
  );
}

export function Loader({ label = 'Un instant…' }: { label?: string }) {
  return (
    <div
      style={{
        display: 'grid',
        placeItems: 'center',
        gap: 14,
        padding: '80px 0',
        color: 'var(--ink-400)',
      }}
    >
      <div
        style={{
          width: 26,
          height: 26,
          border: '2px solid var(--cream-300)',
          borderTopColor: 'var(--gold-500)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{ fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase' }}>{label}</div>
    </div>
  );
}

export function EmptyState({ icon, title, text }: { icon: string; title: string; text?: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '56px 32px', color: 'var(--ink-400)' }}>
      <div style={{ fontSize: 34, marginBottom: 12, opacity: 0.5 }}>{icon}</div>
      <div
        className="title-serif"
        style={{ fontSize: 20, marginBottom: 6, color: 'var(--ink-700)' }}
      >
        {title}
      </div>
      {text && <div style={{ fontSize: 13.5, fontWeight: 300, lineHeight: 1.6 }}>{text}</div>}
    </div>
  );
}

/** En-tête d'écran interne, avec retour. */
export function TopBar({
  title,
  subtitle,
  onBack,
  right,
  transparent,
}: {
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
  transparent?: boolean;
}) {
  const navigate = useNavigate();
  return (
    <div
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '46px 20px 14px',
        background: transparent ? 'transparent' : 'rgba(253,248,242,0.92)',
        backdropFilter: transparent ? undefined : 'saturate(180%) blur(14px)',
        borderBottom: transparent ? 'none' : '1px solid var(--cream-200)',
      }}
    >
      <button
        onClick={onBack ?? (() => navigate(-1))}
        aria-label="Retour"
        style={{
          width: 38,
          height: 38,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          background: transparent ? 'rgba(255,255,255,0.9)' : 'var(--cream-100)',
          border: '1px solid var(--cream-300)',
          flexShrink: 0,
          boxShadow: transparent ? 'var(--shadow-sm)' : undefined,
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path
            d="M15 19l-7-7 7-7"
            stroke="var(--ink-700)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {title && (
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            className="title-serif"
            style={{ fontSize: 19, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
          >
            {title}
          </div>
          {subtitle && (
            <div style={{ fontSize: 11.5, color: 'var(--ink-400)', marginTop: 1 }}>{subtitle}</div>
          )}
        </div>
      )}
      <div style={{ marginLeft: 'auto' }}>{right}</div>
    </div>
  );
}

/** Message éphémère en bas d'écran. */
export function Toast({ message, tone = 'ok' }: { message: string; tone?: 'ok' | 'error' }) {
  return (
    <div
      className="rise"
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: 104,
        zIndex: 80,
        padding: '14px 18px',
        borderRadius: 'var(--r-md)',
        background: tone === 'ok' ? 'var(--ink-900)' : 'var(--wine-500)',
        color: 'var(--cream-100)',
        fontSize: 13.5,
        fontWeight: 300,
        lineHeight: 1.5,
        boxShadow: 'var(--shadow-md)',
      }}
    >
      {message}
    </div>
  );
}

/** Panneau glissant depuis le bas. */
export function Sheet({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fade-in"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 90,
        background: 'rgba(36,29,25,0.42)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'flex-end',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="rise"
        style={{
          width: '100%',
          background: 'var(--cream-50)',
          borderRadius: '26px 26px 0 0',
          padding: '10px 20px 28px',
          maxHeight: '82%',
          overflowY: 'auto',
        }}
      >
        <div
          style={{
            width: 38,
            height: 4,
            borderRadius: 2,
            background: 'var(--cream-400)',
            margin: '0 auto 18px',
          }}
        />
        {children}
      </div>
    </div>
  );
}
