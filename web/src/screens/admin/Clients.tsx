import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, Booking } from '../../api';
import { EmptyState, Loader, TopBar, Toast } from '../../components/ui';
import { AdminHeader } from './AdminHeader';
import { dayLong, price, relative, time } from '../../format';

type ClientRow = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  loyaltyPoints: number;
  notes?: string;
  createdAt: string;
  _count: { bookings: number };
};

export default function Clients() {
  const [clients, setClients] = useState<ClientRow[] | null>(null);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    // Petit délai pour ne pas interroger l'API à chaque frappe.
    const t = setTimeout(() => {
      const q = search ? `?search=${encodeURIComponent(search)}` : '';
      api.get<ClientRow[]>(`/admin/clients${q}`).then(setClients);
    }, 220);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <div className="screen with-nav">
      <AdminHeader eyebrow="Fichier clientèle" title="Nos clientes">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un nom, un e-mail…"
          style={{
            width: '100%',
            marginTop: 16,
            padding: '12px 16px',
            borderRadius: 999,
            border: '1px solid rgba(216,189,138,0.3)',
            background: 'rgba(249,240,228,0.1)',
            color: 'var(--cream-100)',
            outline: 'none',
            fontSize: 14,
            fontWeight: 300,
          }}
        />
      </AdminHeader>

      {!clients ? (
        <Loader />
      ) : clients.length === 0 ? (
        <EmptyState icon="🔍" title="Aucun résultat" text="Essayez un autre nom." />
      ) : (
        <div style={{ padding: '16px 18px 8px', display: 'grid', gap: 9 }}>
          {clients.map((c) => (
            <button
              key={c.id}
              onClick={() => navigate(`/pro/clientes/${c.id}`)}
              className="card"
              style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '13px 15px', width: '100%', textAlign: 'left' }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  background: 'var(--cream-200)',
                  color: 'var(--gold-600)',
                  fontFamily: 'var(--serif)',
                  fontSize: 16,
                  flexShrink: 0,
                }}
              >
                {c.firstName[0]}
                {c.lastName[0]}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14.5 }}>
                  {c.firstName} {c.lastName}
                </div>
                <div
                  style={{
                    fontSize: 11.5,
                    color: 'var(--ink-400)',
                    fontWeight: 300,
                    marginTop: 2,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {c._count.bookings} visite{c._count.bookings > 1 ? 's' : ''} · {c.loyaltyPoints} points
                </div>
              </div>

              {c.notes && (
                <span title="Note interne" style={{ fontSize: 13, color: 'var(--warn)', flexShrink: 0 }}>
                  ✎
                </span>
              )}
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                <path d="M9 5l7 7-7 7" stroke="var(--ink-300)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type ClientDetailData = ClientRow & {
  birthday?: string;
  bookings: Booking[];
  stats: { totalSpentCents: number; visits: number; lastVisit: string | null };
};

export function ClientDetail() {
  const { clientId } = useParams();
  const [client, setClient] = useState<ClientDetailData | null>(null);
  const [notes, setNotes] = useState('');
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    api.get<ClientDetailData>(`/admin/clients/${clientId}`).then((c) => {
      setClient(c);
      setNotes(c.notes ?? '');
    });
  }, [clientId]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const saveNotes = async () => {
    await api.patch(`/admin/clients/${clientId}/notes`, { notes });
    setDirty(false);
    setToast('Note enregistrée.');
  };

  if (!client) return <Loader />;

  return (
    <div className="screen">
      <TopBar title={`${client.firstName} ${client.lastName}`} subtitle={client.email} />

      <div style={{ padding: '18px 18px 40px' }}>
        {/* Chiffres clés */}
        <div style={{ display: 'flex', gap: 9 }}>
          {[
            ['Visites', String(client.stats.visits)],
            ['Total dépensé', `CHF ${price(client.stats.totalSpentCents)}`],
            ['Fidélité', `${client.loyaltyPoints} pts`],
          ].map(([label, value]) => (
            <div
              key={label}
              className="card"
              style={{ flex: 1, padding: '13px 12px', textAlign: 'center' }}
            >
              <div
                style={{
                  fontSize: 8.5,
                  letterSpacing: '0.13em',
                  textTransform: 'uppercase',
                  color: 'var(--gold-600)',
                }}
              >
                {label}
              </div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 18, marginTop: 5 }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Coordonnées */}
        <div className="card" style={{ marginTop: 14, padding: '15px 17px' }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>
            Coordonnées
          </div>
          <div style={{ display: 'grid', gap: 8, fontSize: 13, fontWeight: 300 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-400)' }}>Téléphone</span>
              <a href={`tel:${client.phone}`} style={{ color: 'var(--wine-500)' }}>
                {client.phone ?? '—'}
              </a>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--ink-400)' }}>E-mail</span>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{client.email}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-400)' }}>Anniversaire</span>
              <span>
                {client.birthday ? dayLong(client.birthday) : '—'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-400)' }}>Cliente depuis</span>
              <span>{dayLong(client.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Note interne */}
        <div className="card" style={{ marginTop: 14, padding: '15px 17px' }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>
            Note interne
          </div>
          <textarea
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setDirty(true);
            }}
            rows={3}
            placeholder="Allergies, préférences, produits utilisés…"
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: 'var(--r-sm)',
              border: '1px solid var(--cream-300)',
              background: 'var(--cream-50)',
              outline: 'none',
              resize: 'none',
              fontSize: 13.5,
              fontWeight: 300,
              lineHeight: 1.55,
            }}
          />
          {dirty && (
            <button
              className="btn btn-gold btn-block"
              style={{ marginTop: 10, padding: '11px' }}
              onClick={saveNotes}
            >
              Enregistrer
            </button>
          )}
          <p style={{ fontSize: 10.5, color: 'var(--ink-300)', margin: '9px 0 0', lineHeight: 1.5 }}>
            Visible uniquement par l'équipe de l'institut.
          </p>
        </div>

        {/* Historique */}
        <div className="eyebrow" style={{ margin: '24px 0 12px' }}>
          Historique ({client.bookings.length})
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          {client.bookings.slice(0, 12).map((b) => (
            <div
              key={b.id}
              className="card"
              style={{ padding: '12px 15px', display: 'flex', alignItems: 'center', gap: 12 }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5 }}>{b.service.name}</div>
                <div
                  style={{
                    fontSize: 11,
                    color: 'var(--ink-400)',
                    fontWeight: 300,
                    marginTop: 2,
                  }}
                >
                  {dayLong(b.startAt)} · {time(b.startAt)} · {b.staff.user.firstName}
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 12.5 }}>CHF {price(b.priceCents)}</div>
                <div style={{ fontSize: 10, color: 'var(--ink-300)', marginTop: 2 }}>
                  {relative(b.startAt)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {toast && <Toast message={toast} />}
    </div>
  );
}
