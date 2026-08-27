import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError, Booking } from '../api';
import { EmptyState, Img, Loader, Sheet, Toast } from '../components/ui';
import { dayLong, duration, price, relative, time } from '../format';

const STATUS: Record<Booking['status'], { label: string; cls: string }> = {
  PENDING: { label: 'En attente', cls: 'chip' },
  CONFIRMED: { label: 'Confirmé', cls: 'chip chip-ok' },
  COMPLETED: { label: 'Honoré', cls: 'chip chip-muted' },
  CANCELLED: { label: 'Annulé', cls: 'chip chip-muted' },
  NO_SHOW: { label: 'Absence', cls: 'chip chip-muted' },
};

export default function MyBookings() {
  const [data, setData] = useState<{ upcoming: Booking[]; past: Booking[] } | null>(null);
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [target, setTarget] = useState<Booking | null>(null);
  const [toast, setToast] = useState<{ msg: string; tone: 'ok' | 'error' } | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const load = () => api.get<{ upcoming: Booking[]; past: Booking[] }>('/bookings').then(setData);
  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [toast]);

  const cancel = async () => {
    if (!target) return;
    setBusy(true);
    try {
      await api.del(`/bookings/${target.id}`);
      setTarget(null);
      setToast({ msg: 'Votre rendez-vous a bien été annulé.', tone: 'ok' });
      load();
    } catch (err) {
      setTarget(null);
      setToast({
        msg: err instanceof ApiError ? err.message : 'Annulation impossible',
        tone: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  if (!data) return <Loader />;

  const list = data[tab];

  return (
    <div className="screen with-nav">
      <div
        style={{
          padding: '52px 22px 16px',
          background: 'linear-gradient(165deg, var(--cream-100), var(--cream-200))',
        }}
      >
        <div className="eyebrow">Votre agenda</div>
        <h1 className="title-serif" style={{ fontSize: 30, marginTop: 4 }}>
          Mes rendez-vous
        </h1>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 8,
          padding: '13px 18px',
          borderBottom: '1px solid var(--cream-200)',
          position: 'sticky',
          top: 0,
          zIndex: 30,
          background: 'rgba(253,248,242,0.94)',
          backdropFilter: 'saturate(180%) blur(14px)',
        }}
      >
        <button
          className={`chip ${tab === 'upcoming' ? 'chip-wine' : ''}`}
          onClick={() => setTab('upcoming')}
        >
          À venir ({data.upcoming.length})
        </button>
        <button className={`chip ${tab === 'past' ? 'chip-wine' : ''}`} onClick={() => setTab('past')}>
          Historique ({data.past.length})
        </button>
      </div>

      <div style={{ padding: '18px 18px 8px' }}>
        {list.length === 0 ? (
          <EmptyState
            icon="🕯️"
            title={tab === 'upcoming' ? 'Aucun rendez-vous à venir' : 'Pas encore d’historique'}
            text={
              tab === 'upcoming'
                ? 'Prenez un moment pour vous : nos praticiennes vous attendent.'
                : 'Vos prestations passées apparaîtront ici.'
            }
          />
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {list.map((b) => {
              const cancelled = b.status === 'CANCELLED';
              return (
                <div key={b.id} className="card" style={{ opacity: cancelled ? 0.62 : 1 }}>
                  <div style={{ display: 'flex', gap: 13, padding: '15px 16px' }}>
                    <div style={{ textAlign: 'center', flexShrink: 0, width: 52 }}>
                      <div
                        style={{
                          fontFamily: 'var(--serif)',
                          fontSize: 25,
                          lineHeight: 1,
                          color: cancelled ? 'var(--ink-400)' : 'var(--wine-500)',
                        }}
                      >
                        {time(b.startAt).split(':')[0]}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: 'var(--ink-400)',
                          marginTop: 2,
                        }}
                      >
                        h{time(b.startAt).split(':')[1]}
                      </div>
                    </div>

                    <div style={{ width: 1, background: 'var(--cream-200)' }} />

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 8,
                          alignItems: 'flex-start',
                        }}
                      >
                        <div
                          className="title-serif"
                          style={{
                            fontSize: 17,
                            lineHeight: 1.22,
                            textDecoration: cancelled ? 'line-through' : undefined,
                          }}
                        >
                          {b.service.name}
                        </div>
                        <span className={STATUS[b.status].cls} style={{ fontSize: 9, padding: '4px 8px' }}>
                          {STATUS[b.status].label}
                        </span>
                      </div>

                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--ink-500)',
                          fontWeight: 300,
                          marginTop: 5,
                        }}
                      >
                        {dayLong(b.startAt)}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 7,
                          marginTop: 9,
                          fontSize: 12,
                          color: 'var(--ink-500)',
                          fontWeight: 300,
                        }}
                      >
                        <Img
                          src={b.staff.photoUrl}
                          radius="50%"
                          style={{ width: 22, height: 22, flexShrink: 0 }}
                        />
                        {b.staff.user.firstName}
                        <span style={{ color: 'var(--cream-400)' }}>·</span>
                        {duration(b.service.durationMin)}
                        <span style={{ marginLeft: 'auto', color: 'var(--ink-900)', fontWeight: 400 }}>
                          CHF {price(b.priceCents)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {tab === 'upcoming' && !cancelled && (
                    <>
                      <hr className="rule" />
                      <div style={{ display: 'flex', gap: 8, padding: '11px 16px 13px' }}>
                        <div
                          style={{
                            flex: 1,
                            fontSize: 11.5,
                            color: 'var(--gold-600)',
                            alignSelf: 'center',
                            letterSpacing: '0.04em',
                          }}
                        >
                          {relative(b.startAt)} · réf. {b.reference}
                        </div>
                        <button
                          onClick={() => setTarget(b)}
                          style={{
                            fontSize: 11.5,
                            color: 'var(--ink-400)',
                            padding: '5px 10px',
                            letterSpacing: '0.05em',
                          }}
                        >
                          Annuler
                        </button>
                      </div>
                    </>
                  )}

                  {tab === 'past' && b.status === 'COMPLETED' && (
                    <>
                      <hr className="rule" />
                      <button
                        onClick={() => navigate(`/reserver/${b.service.id}`)}
                        style={{
                          width: '100%',
                          padding: '12px',
                          fontSize: 11.5,
                          letterSpacing: '0.12em',
                          textTransform: 'uppercase',
                          color: 'var(--wine-500)',
                        }}
                      >
                        Réserver à nouveau
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Sheet open={!!target} onClose={() => setTarget(null)}>
        <div style={{ textAlign: 'center', padding: '4px 6px 0' }}>
          <div className="title-serif" style={{ fontSize: 22 }}>
            Annuler ce rendez-vous ?
          </div>
          {target && (
            <p
              style={{
                fontSize: 13.5,
                color: 'var(--ink-500)',
                fontWeight: 300,
                lineHeight: 1.6,
                margin: '10px 0 22px',
              }}
            >
              {target.service.name}
              <br />
              <span>{dayLong(target.startAt)}</span> à{' '}
              {time(target.startAt)}
            </p>
          )}
          <button className="btn btn-primary btn-block" disabled={busy} onClick={cancel}>
            {busy ? 'Annulation…' : 'Confirmer l’annulation'}
          </button>
          <button
            className="btn btn-ghost btn-block"
            style={{ marginTop: 10 }}
            onClick={() => setTarget(null)}
          >
            Conserver mon rendez-vous
          </button>
        </div>
      </Sheet>

      {toast && <Toast message={toast.msg} tone={toast.tone} />}
    </div>
  );
}
