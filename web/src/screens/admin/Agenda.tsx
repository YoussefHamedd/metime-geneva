import { useEffect, useRef, useState } from 'react';
import { api, Booking } from '../../api';
import { useAuth } from '../../auth';
import { EmptyState, Img, Loader, Sheet, Toast } from '../../components/ui';
import { AdminHeader } from './AdminHeader';
import { addDaysIso, dayLong, dayNumber, duration, price, time, todayInGeneva, weekdayLetter } from '../../format';

type AgendaData = {
  date: string;
  bookings: Booking[];
  /// Renseigné uniquement lorsque la journée demandée est vide.
  nextBusyDate: string | null;
  stats: { total: number; revenueCents: number; occupiedMin: number };
};

const STATUS_ACTIONS: { status: Booking['status']; label: string }[] = [
  { status: 'COMPLETED', label: 'Marquer comme honoré' },
  { status: 'NO_SHOW', label: 'Signaler une absence' },
  { status: 'CANCELLED', label: 'Annuler le rendez-vous' },
];

export default function Agenda() {
  const { user } = useAuth();
  const [date, setDate] = useState(todayInGeneva());
  const [data, setData] = useState<AgendaData | null>(null);
  const [selected, setSelected] = useState<Booking | null>(null);
  const [toast, setToast] = useState('');

  const load = (d: string) => api.get<AgendaData>(`/admin/agenda?date=${d}`).then(setData);

  // Au premier affichage seulement : si l'institut est fermé aujourd'hui,
  // on bascule sur la prochaine journée occupée. Un choix manuel n'est jamais écrasé.
  const autoJumped = useRef(false);

  useEffect(() => {
    setData(null);
    api.get<AgendaData>(`/admin/agenda?date=${date}`).then((d) => {
      if (!autoJumped.current && d.bookings.length === 0 && d.nextBusyDate) {
        autoJumped.current = true;
        setDate(d.nextBusyDate);
        return;
      }
      autoJumped.current = true;
      setData(d);
    });
  }, [date]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const setStatus = async (booking: Booking, status: Booking['status']) => {
    await api.patch(`/admin/bookings/${booking.id}/status`, { status });
    setSelected(null);
    setToast('Rendez-vous mis à jour.');
    load(date);
  };

  // Bandeau de 14 jours glissant à partir d'aujourd'hui.
  const strip = Array.from({ length: 14 }, (_, i) => addDaysIso(todayInGeneva(), i));

  return (
    <div className="screen with-nav">
      <AdminHeader
        eyebrow="Espace institut"
        title={`Bonjour ${user?.firstName ?? ''}`}
        badge={user?.role === 'ADMIN' ? 'Gérante' : 'Équipe'}
      >
        {data && (
          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <Stat label="Rendez-vous" value={String(data.stats.total)} />
            <Stat label="Chiffre du jour" value={`CHF ${price(data.stats.revenueCents)}`} />
            <Stat label="Occupation" value={duration(data.stats.occupiedMin)} />
          </div>
        )}
      </AdminHeader>

      {/* Bandeau de dates */}
      <div
        style={{
          display: 'flex',
          gap: 7,
          overflowX: 'auto',
          padding: '13px 18px',
          borderBottom: '1px solid var(--cream-200)',
          background: 'rgba(253,248,242,0.95)',
          position: 'sticky',
          top: 0,
          zIndex: 30,
          backdropFilter: 'saturate(180%) blur(14px)',
        }}
      >
        {strip.map((d) => {
          const selectedDay = d === date;
          const isToday = d === todayInGeneva();
          return (
            <button
              key={d}
              onClick={() => setDate(d)}
              style={{
                flexShrink: 0,
                width: 48,
                padding: '9px 0 10px',
                borderRadius: 14,
                border: `1px solid ${selectedDay ? 'var(--ink-900)' : 'var(--cream-300)'}`,
                background: selectedDay ? 'var(--ink-900)' : '#fff',
                color: selectedDay ? 'var(--cream-100)' : 'var(--ink-900)',
              }}
            >
              <div style={{ fontSize: 9, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.7 }}>
                {weekdayLetter(d)}
              </div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 19, marginTop: 2 }}>{dayNumber(d)}</div>
              {isToday && (
                <div
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: '50%',
                    background: selectedDay ? 'var(--gold-300)' : 'var(--wine-500)',
                    margin: '3px auto 0',
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {!data ? (
        <Loader />
      ) : (
        <div style={{ padding: '18px 18px 8px' }}>
          <div
            className="title-serif"
            style={{ fontSize: 19, marginBottom: 14, }}
          >
            {dayLong(`${date}T12:00:00Z`)}
          </div>

          {data.bookings.length === 0 ? (
            <EmptyState
              icon="☕"
              title="Journée libre"
              text="Aucun rendez-vous programmé — l'institut est fermé ou l'agenda est encore vide."
            />
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {data.bookings.map((b) => (
                <button
                  key={b.id}
                  onClick={() => setSelected(b)}
                  className="card"
                  style={{ display: 'block', textAlign: 'left', padding: 0, width: '100%' }}
                >
                  <div style={{ display: 'flex', gap: 12, padding: '13px 15px', alignItems: 'center' }}>
                    <div
                      style={{
                        textAlign: 'center',
                        flexShrink: 0,
                        paddingRight: 12,
                        borderRight: '1px solid var(--cream-200)',
                        minWidth: 54,
                      }}
                    >
                      <div style={{ fontFamily: 'var(--serif)', fontSize: 19, color: 'var(--wine-500)' }}>
                        {time(b.startAt)}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--ink-400)', marginTop: 2 }}>
                        {duration(b.service.durationMin)}
                      </div>
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14.5, fontWeight: 400 }}>
                        {b.client?.firstName} {b.client?.lastName}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--ink-500)',
                          fontWeight: 300,
                          marginTop: 2,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {b.service.name}
                      </div>
                      {b.clientNote && (
                        <div
                          style={{
                            fontSize: 10.5,
                            color: 'var(--warn)',
                            marginTop: 4,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          ✎ {b.clientNote}
                        </div>
                      )}
                    </div>

                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <Img
                        src={b.staff.photoUrl}
                        radius="50%"
                        style={{ width: 30, height: 30, marginLeft: 'auto' }}
                      />
                      <div style={{ fontSize: 10, color: 'var(--ink-400)', marginTop: 4 }}>
                        {b.staff.user.firstName}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Fiche rendez-vous */}
      <Sheet open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <div className="eyebrow">{time(selected.startAt)} – {time(selected.endAt)}</div>
            <div className="title-serif" style={{ fontSize: 23, margin: '6px 0 3px' }}>
              {selected.client?.firstName} {selected.client?.lastName}
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink-500)', fontWeight: 300 }}>
              {selected.service.name} · CHF {price(selected.priceCents)}
            </div>

            <hr className="rule" style={{ margin: '16px 0' }} />

            <div style={{ display: 'grid', gap: 9, fontSize: 13, fontWeight: 300 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-400)' }}>Praticienne</span>
                <span>{selected.staff.user.firstName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-400)' }}>Téléphone</span>
                <a href={`tel:${selected.client?.phone}`} style={{ color: 'var(--wine-500)' }}>
                  {selected.client?.phone ?? '—'}
                </a>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-400)' }}>Fidélité</span>
                <span>{selected.client?.loyaltyPoints} points</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-400)' }}>Référence</span>
                <span>{selected.reference}</span>
              </div>
            </div>

            {selected.clientNote && (
              <div
                style={{
                  marginTop: 14,
                  padding: '12px 14px',
                  borderRadius: 'var(--r-sm)',
                  background: 'rgba(166,112,42,0.09)',
                  fontSize: 12.5,
                  fontWeight: 300,
                  lineHeight: 1.55,
                  color: 'var(--ink-700)',
                }}
              >
                <b style={{ fontWeight: 500 }}>Note de la cliente :</b> {selected.clientNote}
              </div>
            )}

            <hr className="rule" style={{ margin: '18px 0 14px' }} />

            <div style={{ display: 'grid', gap: 8 }}>
              {STATUS_ACTIONS.filter((a) => a.status !== selected.status).map((a) => (
                <button
                  key={a.status}
                  className="btn btn-ghost btn-block"
                  style={{
                    fontSize: 11.5,
                    color: a.status === 'CANCELLED' ? 'var(--wine-500)' : undefined,
                  }}
                  onClick={() => setStatus(selected, a.status)}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </Sheet>

      {toast && <Toast message={toast} />}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        flex: 1,
        padding: '12px 13px',
        borderRadius: 'var(--r-md)',
        background: 'rgba(249,240,228,0.09)',
        border: '1px solid rgba(216,189,138,0.22)',
      }}
    >
      <div
        style={{
          fontSize: 8.5,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: 'var(--gold-300)',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </div>
      <div style={{ fontFamily: 'var(--serif)', fontSize: 19, marginTop: 5 }}>{value}</div>
    </div>
  );
}
