import { useEffect, useState } from 'react';
import { api } from '../../api';
import { Loader } from '../../components/ui';
import { AdminHeader } from './AdminHeader';
import { price } from '../../format';

type Dashboard = {
  upcomingBookings: number;
  monthRevenueCents: number;
  monthBookings: number;
  totalClients: number;
  topServices: { name: string; count: number }[];
};

export default function Stats() {
  const [data, setData] = useState<Dashboard | null>(null);

  useEffect(() => {
    api.get<Dashboard>('/admin/dashboard').then(setData);
  }, []);

  const monthName = new Intl.DateTimeFormat('fr-CH', {
    timeZone: 'Europe/Zurich',
    month: 'long',
  }).format(new Date());

  return (
    <div className="screen with-nav">
      <AdminHeader eyebrow="Vue d'ensemble" title="Vos chiffres" />

      {!data ? (
        <Loader />
      ) : (
        <div style={{ padding: '18px 18px 8px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 11 }}>
            <Tile
              label={`Chiffre d'affaires · ${monthName}`}
              value={`CHF ${price(data.monthRevenueCents)}`}
              accent
            />
            <Tile label={`Prestations · ${monthName}`} value={String(data.monthBookings)} />
            <Tile label="Rendez-vous à venir" value={String(data.upcomingBookings)} />
            <Tile label="Clientes inscrites" value={String(data.totalClients)} />
          </div>

          <div className="card" style={{ marginTop: 16, padding: '17px 19px' }}>
            <div className="eyebrow" style={{ marginBottom: 14 }}>
              Prestations les plus demandées
            </div>
            <div style={{ display: 'grid', gap: 13 }}>
              {data.topServices.map((s, i) => {
                const max = data.topServices[0]?.count || 1;
                return (
                  <div key={s.name}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 12.5,
                        marginBottom: 6,
                        gap: 12,
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 300,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {s.name}
                      </span>
                      <span style={{ color: 'var(--ink-400)', flexShrink: 0 }}>{s.count}</span>
                    </div>
                    <div
                      style={{
                        height: 5,
                        borderRadius: 3,
                        background: 'var(--cream-200)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${(s.count / max) * 100}%`,
                          height: '100%',
                          borderRadius: 3,
                          background:
                            i === 0
                              ? 'linear-gradient(90deg, var(--wine-400), var(--wine-500))'
                              : 'linear-gradient(90deg, var(--gold-300), var(--gold-500))',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p
            style={{
              fontSize: 11,
              color: 'var(--ink-300)',
              lineHeight: 1.6,
              margin: '18px 4px 0',
              fontWeight: 300,
            }}
          >
            Les montants incluent les prestations honorées et les rendez-vous confirmés du mois en
            cours. Les absences signalées sont exclues du chiffre d'affaires du jour.
          </p>
        </div>
      )}
    </div>
  );
}

function Tile({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div
      className="card"
      style={{
        padding: '16px 17px',
        background: accent ? 'linear-gradient(140deg, var(--wine-500), var(--wine-600))' : '#fff',
        color: accent ? 'var(--cream-100)' : undefined,
      }}
    >
      <div
        style={{
          fontSize: 9,
          letterSpacing: '0.13em',
          textTransform: 'uppercase',
          color: accent ? 'var(--gold-300)' : 'var(--gold-600)',
          lineHeight: 1.4,
        }}
      >
        {label}
      </div>
      <div style={{ fontFamily: 'var(--serif)', fontSize: 24, marginTop: 7 }}>{value}</div>
    </div>
  );
}
