import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, ApiError, Booking as TBooking, Service, Slot } from '../api';
import { useAuth } from '../auth';
import { Img, Loader, TopBar } from '../components/ui';
import { dayLong, dayNumber, duration, price, time, todayInGeneva, weekdayLetter } from '../format';

type Detail = Service & {
  staff: { id: string; title: string; photoUrl?: string; firstName: string; lastName: string }[];
};

type Step = 'service' | 'date' | 'confirm' | 'done';

const CALENDAR_DAYS = 21;

export default function Booking() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const { refresh } = useAuth();

  const [service, setService] = useState<Detail | null>(null);
  const [step, setStep] = useState<Step>('service');
  const [staffId, setStaffId] = useState<string | undefined>();
  const [days, setDays] = useState<{ date: string; available: boolean }[]>([]);
  const [date, setDate] = useState<string>('');
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState<TBooking | null>(null);

  useEffect(() => {
    api.get<Detail>(`/services/${serviceId}`).then(setService);
  }, [serviceId]);

  // Recharge le calendrier quand la praticienne change : ses disponibilités diffèrent.
  useEffect(() => {
    if (step !== 'date' || !serviceId) return;
    setDays([]);
    const from = todayInGeneva();
    const query = new URLSearchParams({ serviceId, from, days: String(CALENDAR_DAYS) });
    if (staffId) query.set('staffId', staffId);
    api.get<{ date: string; available: boolean }[]>(`/availability/calendar?${query}`).then((d) => {
      setDays(d);
      // Présélectionne le premier jour réellement disponible.
      const first = d.find((x) => x.available);
      setDate((current) => (current && d.some((x) => x.date === current && x.available) ? current : first?.date ?? ''));
    });
  }, [step, serviceId, staffId]);

  useEffect(() => {
    if (!date || !serviceId) return;
    setSlots(null);
    setSlot(null);
    const query = new URLSearchParams({ serviceId, date });
    if (staffId) query.set('staffId', staffId);
    api.get<Slot[]>(`/availability/slots?${query}`).then(setSlots);
  }, [date, serviceId, staffId]);

  const confirm = async () => {
    if (!slot || !service) return;
    setBusy(true);
    setError('');
    try {
      const booking = await api.post<TBooking>('/bookings', {
        serviceId: service.id,
        staffId: slot.staffId,
        startAt: slot.startAt,
        clientNote: note || undefined,
      });
      setConfirmed(booking);
      setStep('done');
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Réservation impossible');
      // Un conflit signifie que le créneau vient d'être pris : on rafraîchit la liste.
      if (err instanceof ApiError && err.status === 409) setStep('date');
    } finally {
      setBusy(false);
    }
  };

  if (!service) return <Loader />;

  // ─────────────────────── Confirmation finale ───────────────────────
  if (step === 'done' && confirmed) {
    return (
      <div
        className="screen"
        style={{
          background: 'linear-gradient(170deg, var(--cream-100), var(--cream-300))',
          display: 'grid',
          placeItems: 'center',
          padding: 34,
        }}
      >
        <div className="rise" style={{ textAlign: 'center', width: '100%' }}>
          <div
            style={{
              width: 74,
              height: 74,
              borderRadius: '50%',
              margin: '0 auto 22px',
              display: 'grid',
              placeItems: 'center',
              background: 'linear-gradient(135deg, var(--gold-400), var(--gold-600))',
              boxShadow: '0 10px 26px rgba(176,141,79,0.34)',
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 12.5l4.5 4.5L19 7.5"
                stroke="#fff"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="eyebrow">C'est confirmé</div>
          <h1 className="title-serif" style={{ fontSize: 29, margin: '8px 0 6px' }}>
            À très bientôt !
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--ink-500)', fontWeight: 300, lineHeight: 1.6 }}>
            Un rappel vous sera envoyé la veille.
          </p>

          <div className="card" style={{ marginTop: 24, padding: '20px 22px', textAlign: 'left' }}>
            <div className="title-serif" style={{ fontSize: 19 }}>
              {confirmed.service.name}
            </div>
            <hr className="rule" style={{ margin: '13px 0' }} />
            <Row label="Date" value={dayLong(confirmed.startAt)} />
            <Row label="Heure" value={`${time(confirmed.startAt)} – ${time(confirmed.endAt)}`} />
            <Row label="Praticienne" value={confirmed.staff.user.firstName} />
            <Row label="Référence" value={confirmed.reference} />
            <hr className="rule" style={{ margin: '13px 0' }} />
            <Row label="Total" value={`CHF ${price(confirmed.priceCents)}`} strong />
          </div>

          <button
            className="btn btn-primary btn-block"
            style={{ marginTop: 22 }}
            onClick={() => navigate('/reservations')}
          >
            Voir mes rendez-vous
          </button>
          <button
            className="btn btn-ghost btn-block"
            style={{ marginTop: 10 }}
            onClick={() => navigate('/')}
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  const chosenStaff = service.staff.find((s) => s.id === (slot?.staffId ?? staffId));

  return (
    <div className="screen" style={{ paddingBottom: 110 }}>
      {/* ─── Visuel de la prestation ─── */}
      {step === 'service' && (
        <div style={{ position: 'relative' }}>
          <Img src={service.imageUrl} ratio="4/3" />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(36,29,25,0.72), transparent 55%)',
            }}
          />
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
            <TopBar transparent onBack={() => navigate(-1)} />
          </div>
          <div style={{ position: 'absolute', bottom: 20, left: 22, right: 22, color: '#fff' }}>
            <div
              className="eyebrow"
              style={{ color: 'var(--gold-300)' }}
            >
              {service.category?.name}
            </div>
            <h1
              className="title-serif"
              style={{ fontSize: 27, color: '#fff', marginTop: 5, lineHeight: 1.15 }}
            >
              {service.name}
            </h1>
          </div>
        </div>
      )}

      {step !== 'service' && (
        <TopBar
          title={service.name}
          subtitle={step === 'date' ? 'Choisissez votre créneau' : 'Confirmation'}
          onBack={() => setStep(step === 'confirm' ? 'date' : 'service')}
        />
      )}

      {/* ─── Étape 1 : prestation + praticienne ─── */}
      {step === 'service' && (
        <div style={{ padding: '20px 20px 0' }} className="fade-in">
          <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
            <span className="chip">{duration(service.durationMin)}</span>
            <span className="chip chip-gold">CHF {price(service.priceCents)}</span>
          </div>

          <p style={{ fontSize: 14, lineHeight: 1.68, color: 'var(--ink-700)', fontWeight: 300 }}>
            {service.description}
          </p>

          <hr className="rule" style={{ margin: '24px 0 20px' }} />

          <div className="eyebrow" style={{ marginBottom: 12 }}>
            Avec qui ?
          </div>

          <div style={{ display: 'grid', gap: 9 }}>
            <StaffOption
              selected={staffId === undefined}
              onSelect={() => setStaffId(undefined)}
              name="Peu importe"
              title="Le premier créneau disponible"
            />
            {service.staff.map((s) => (
              <StaffOption
                key={s.id}
                selected={staffId === s.id}
                onSelect={() => setStaffId(s.id)}
                name={s.firstName}
                title={s.title}
                photoUrl={s.photoUrl}
              />
            ))}
          </div>
        </div>
      )}

      {/* ─── Étape 2 : date et heure ─── */}
      {step === 'date' && (
        <div className="fade-in">
          {days.length === 0 ? (
            <Loader label="Recherche des disponibilités" />
          ) : (
            <>
              <div style={{ padding: '4px 0 0' }}>
                <div
                  style={{
                    display: 'flex',
                    gap: 8,
                    overflowX: 'auto',
                    padding: '10px 18px 16px',
                    scrollSnapType: 'x mandatory',
                  }}
                >
                  {days.map((d) => {
                    const selected = d.date === date;
                    return (
                      <button
                        key={d.date}
                        disabled={!d.available}
                        onClick={() => setDate(d.date)}
                        style={{
                          flexShrink: 0,
                          width: 54,
                          padding: '11px 0 12px',
                          borderRadius: 16,
                          scrollSnapAlign: 'start',
                          border: `1px solid ${selected ? 'var(--wine-500)' : 'var(--cream-300)'}`,
                          background: selected ? 'var(--wine-500)' : d.available ? '#fff' : 'var(--cream-100)',
                          color: selected ? 'var(--cream-100)' : d.available ? 'var(--ink-900)' : 'var(--ink-300)',
                          opacity: d.available ? 1 : 0.55,
                          cursor: d.available ? 'pointer' : 'not-allowed',
                          transition: 'all 0.18s ease',
                        }}
                      >
                        <div
                          style={{
                            fontSize: 9.5,
                            letterSpacing: '0.1em',
                            textTransform: 'uppercase',
                            opacity: 0.72,
                          }}
                        >
                          {weekdayLetter(d.date)}
                        </div>
                        <div style={{ fontFamily: 'var(--serif)', fontSize: 21, marginTop: 3 }}>
                          {dayNumber(d.date)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <hr className="rule" />

              <div style={{ padding: '20px 20px 0' }}>
                {date && (
                  <div className="title-serif" style={{ fontSize: 19, marginBottom: 14, }}>
                    {dayLong(`${date}T12:00:00Z`)}
                  </div>
                )}

                {slots === null ? (
                  <Loader label="Chargement" />
                ) : slots.length === 0 ? (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: '40px 20px',
                      color: 'var(--ink-400)',
                      fontSize: 13.5,
                      fontWeight: 300,
                    }}
                  >
                    Plus de créneau ce jour-là.
                    <br />
                    Choisissez une autre date.
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: 8,
                    }}
                  >
                    {slots.map((s) => {
                      const selected = slot?.startAt === s.startAt && slot?.staffId === s.staffId;
                      return (
                        <button
                          key={`${s.startAt}-${s.staffId}`}
                          onClick={() => setSlot(s)}
                          style={{
                            padding: '12px 0',
                            borderRadius: 12,
                            fontSize: 13.5,
                            border: `1px solid ${selected ? 'var(--wine-500)' : 'var(--cream-300)'}`,
                            background: selected ? 'var(--wine-500)' : '#fff',
                            color: selected ? 'var(--cream-100)' : 'var(--ink-900)',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          {time(s.startAt)}
                          {!staffId && (
                            <div
                              style={{
                                fontSize: 9,
                                marginTop: 2,
                                opacity: 0.65,
                                letterSpacing: '0.04em',
                              }}
                            >
                              {s.staffName}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* ─── Étape 3 : récapitulatif ─── */}
      {step === 'confirm' && slot && (
        <div style={{ padding: '20px 20px 0' }} className="fade-in">
          <div className="card" style={{ padding: '20px 22px' }}>
            <div className="eyebrow">Votre rendez-vous</div>
            <div className="title-serif" style={{ fontSize: 21, margin: '7px 0 0' }}>
              {service.name}
            </div>
            <hr className="rule" style={{ margin: '14px 0' }} />
            <Row label="Date" value={dayLong(slot.startAt)} />
            <Row label="Heure" value={`${time(slot.startAt)} – ${time(slot.endAt)}`} />
            <Row label="Durée" value={duration(service.durationMin)} />
            <Row label="Praticienne" value={chosenStaff?.firstName ?? slot.staffName} />
            <hr className="rule" style={{ margin: '14px 0' }} />
            <Row label="Total" value={`CHF ${price(service.priceCents)}`} strong />
          </div>

          <div style={{ marginTop: 20 }}>
            <label
              style={{
                fontSize: 10.5,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: 'var(--ink-400)',
                display: 'block',
                marginBottom: 8,
              }}
            >
              Un mot pour l'institut ? (facultatif)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Une allergie, une préférence, une occasion particulière…"
              style={{
                width: '100%',
                padding: '13px 15px',
                borderRadius: 'var(--r-md)',
                border: '1px solid var(--cream-300)',
                background: '#fff',
                outline: 'none',
                resize: 'none',
                fontSize: 14,
                fontWeight: 300,
                lineHeight: 1.55,
              }}
            />
          </div>

          <div
            style={{
              marginTop: 16,
              padding: '13px 15px',
              borderRadius: 'var(--r-md)',
              background: 'var(--cream-100)',
              border: '1px solid var(--cream-300)',
              fontSize: 11.5,
              color: 'var(--ink-500)',
              fontWeight: 300,
              lineHeight: 1.6,
            }}
          >
            Annulation gratuite jusqu'à 24 h avant le rendez-vous. Le règlement s'effectue sur place.
          </div>
        </div>
      )}

      {error && (
        <div
          style={{
            margin: '16px 20px 0',
            padding: '12px 15px',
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

      {/* ─── Barre d'action ─── */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '14px 20px 24px',
          background: 'rgba(253,248,242,0.95)',
          backdropFilter: 'saturate(180%) blur(14px)',
          borderTop: '1px solid var(--cream-200)',
          zIndex: 50,
        }}
      >
        {step === 'service' && (
          <button className="btn btn-primary btn-block" onClick={() => setStep('date')}>
            Choisir un créneau
          </button>
        )}
        {step === 'date' && (
          <button
            className="btn btn-primary btn-block"
            disabled={!slot}
            onClick={() => setStep('confirm')}
          >
            {slot ? `Continuer · ${time(slot.startAt)}` : 'Sélectionnez une heure'}
          </button>
        )}
        {step === 'confirm' && (
          <button className="btn btn-primary btn-block" disabled={busy} onClick={confirm}>
            {busy ? 'Confirmation…' : 'Confirmer ma réservation'}
          </button>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        gap: 12,
        padding: '5px 0',
      }}
    >
      <span style={{ fontSize: 12.5, color: 'var(--ink-400)', fontWeight: 300 }}>{label}</span>
      <span
        style={{
          fontSize: strong ? 17 : 13.5,
          fontWeight: strong ? 500 : 400,
          color: strong ? 'var(--wine-500)' : 'var(--ink-900)',
          fontFamily: strong ? 'var(--serif)' : undefined,
          textAlign: 'right',        }}
      >
        {value}
      </span>
    </div>
  );
}

function StaffOption({
  selected,
  onSelect,
  name,
  title,
  photoUrl,
}: {
  selected: boolean;
  onSelect: () => void;
  name: string;
  title: string;
  photoUrl?: string;
}) {
  return (
    <button
      onClick={onSelect}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 13,
        width: '100%',
        padding: '11px 14px',
        borderRadius: 'var(--r-md)',
        textAlign: 'left',
        border: `1px solid ${selected ? 'var(--wine-500)' : 'var(--cream-300)'}`,
        background: selected ? 'rgba(142,31,47,0.045)' : '#fff',
        transition: 'all 0.16s ease',
      }}
    >
      {photoUrl ? (
        <Img src={photoUrl} radius="50%" style={{ width: 44, height: 44, flexShrink: 0 }} />
      ) : (
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            background: 'var(--cream-200)',
            color: 'var(--gold-600)',
            flexShrink: 0,
            fontSize: 17,
          }}
        >
          ✦
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14.5, fontWeight: 400 }}>{name}</div>
        <div
          style={{
            fontSize: 11.5,
            color: 'var(--ink-400)',
            fontWeight: 300,
            marginTop: 1,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {title}
        </div>
      </div>
      <div
        style={{
          width: 19,
          height: 19,
          borderRadius: '50%',
          flexShrink: 0,
          border: `1.5px solid ${selected ? 'var(--wine-500)' : 'var(--cream-400)'}`,
          background: selected ? 'var(--wine-500)' : 'transparent',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        {selected && (
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
            <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </button>
  );
}
