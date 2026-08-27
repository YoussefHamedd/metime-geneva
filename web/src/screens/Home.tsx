import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, Booking, Offer, Post, Service } from '../api';
import { useAuth } from '../auth';
import { LogoMark } from '../components/Logo';
import { Img, Loader } from '../components/ui';
import { dayLong, duration, price, relative, time } from '../format';

const greeting = () => {
  const h = Number(new Intl.DateTimeFormat('fr-CH', { timeZone: 'Europe/Zurich', hour: 'numeric', hour12: false }).format(new Date()));
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bel après-midi';
  return 'Bonsoir';
};

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<{
    bookings: { upcoming: Booking[] };
    services: Service[];
    offers: Offer[];
    posts: Post[];
  } | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<{ upcoming: Booking[]; past: Booking[] }>('/bookings'),
      api.get<Service[]>('/services'),
      api.get<Offer[]>('/offers'),
      api.get<Post[]>('/posts'),
    ]).then(([bookings, services, offers, posts]) =>
      setData({ bookings, services: services.filter((s) => s.featured), offers, posts }),
    );
  }, []);

  if (!data) return <Loader />;

  const next = data.bookings.upcoming[0];

  return (
    <div className="screen with-nav">
      {/* ─── En-tête ─── */}
      <div
        style={{
          padding: '52px 22px 26px',
          background: 'linear-gradient(165deg, var(--cream-100), var(--cream-200))',
          borderBottom: '1px solid var(--cream-300)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div className="eyebrow">{greeting()}</div>
            <h1 className="title-serif" style={{ fontSize: 30, marginTop: 4 }}>
              {user?.firstName}
            </h1>
          </div>
          <LogoMark size={52} />
        </div>
      </div>

      {/* ─── Prochain rendez-vous ─── */}
      <div style={{ padding: '20px 18px 0' }}>
        {next ? (
          <Link to="/reservations" className="card rise" style={{ display: 'block', position: 'relative' }}>
            <div
              style={{
                background: 'linear-gradient(135deg, var(--wine-500), var(--wine-600))',
                color: 'var(--cream-100)',
                padding: '18px 20px 20px',
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  opacity: 0.82,
                  marginBottom: 10,
                }}
              >
                Votre prochain rendez-vous · {relative(next.startAt)}
              </div>
              <div className="title-serif" style={{ fontSize: 23, color: 'var(--cream-100)' }}>
                {next.service.name}
              </div>
              <div style={{ fontSize: 13, fontWeight: 300, marginTop: 8, opacity: 0.92 }}>
                {dayLong(next.startAt)} · {time(next.startAt)}
              </div>
              <div
                style={{
                  marginTop: 14,
                  paddingTop: 13,
                  borderTop: '1px solid rgba(249,240,228,0.22)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  fontSize: 12.5,
                  fontWeight: 300,
                }}
              >
                <Img
                  src={next.staff.photoUrl}
                  radius="50%"
                  style={{ width: 26, height: 26, flexShrink: 0 }}
                />
                Avec {next.staff.user.firstName} · {duration(next.service.durationMin)}
              </div>
            </div>
          </Link>
        ) : (
          <div className="card rise" style={{ padding: '26px 22px', textAlign: 'center' }}>
            <div className="title-serif" style={{ fontSize: 20 }}>
              Offrez-vous un moment
            </div>
            <p
              style={{
                fontSize: 13,
                color: 'var(--ink-500)',
                fontWeight: 300,
                margin: '8px 0 18px',
                lineHeight: 1.55,
              }}
            >
              Aucun rendez-vous à venir pour l'instant.
            </p>
            <button className="btn btn-primary btn-block" onClick={() => navigate('/prestations')}>
              Réserver
            </button>
          </div>
        )}
      </div>

      {/* ─── Accès rapides ─── */}
      <div style={{ display: 'flex', gap: 10, padding: '16px 18px 4px' }}>
        <button
          className="btn btn-gold"
          style={{ flex: 1, fontSize: 11.5, padding: '14px 10px' }}
          onClick={() => navigate('/prestations')}
        >
          Réserver
        </button>
        <button
          className="btn btn-ghost"
          style={{ flex: 1, fontSize: 11.5, padding: '14px 10px' }}
          onClick={() => navigate('/profil')}
        >
          {user?.loyaltyPoints ?? 0} points
        </button>
      </div>

      {/* ─── Offres exclusives ─── */}
      {data.offers.length > 0 && (
        <Section title="Offres exclusives" eyebrow="Rien que pour vous">
          <div
            style={{
              display: 'flex',
              gap: 12,
              overflowX: 'auto',
              padding: '0 18px 6px',
              scrollSnapType: 'x mandatory',
            }}
          >
            {data.offers.map((offer) => (
              <div
                key={offer.id}
                className="card"
                style={{ minWidth: 226, scrollSnapAlign: 'start', position: 'relative' }}
              >
                <Img src={offer.imageUrl} ratio="16/9" />
                {offer.discountPct && (
                  <div
                    className="chip chip-wine"
                    style={{ position: 'absolute', top: 10, right: 10 }}
                  >
                    −{offer.discountPct}%
                  </div>
                )}
                <div style={{ padding: '13px 15px 16px' }}>
                  <div className="title-serif" style={{ fontSize: 17, lineHeight: 1.25 }}>
                    {offer.title}
                  </div>
                  <p
                    style={{
                      fontSize: 12,
                      color: 'var(--ink-500)',
                      fontWeight: 300,
                      lineHeight: 1.5,
                      margin: '7px 0 0',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {offer.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* ─── Prestations phares ─── */}
      <Section title="Nos incontournables" eyebrow="Sélection" link="/prestations">
        <div style={{ display: 'grid', gap: 12, padding: '0 18px' }}>
          {data.services.slice(0, 4).map((s) => (
            <Link
              key={s.id}
              to={`/reserver/${s.id}`}
              className="card"
              style={{ display: 'flex', alignItems: 'stretch' }}
            >
              <Img src={s.imageUrl} style={{ width: 96, flexShrink: 0 }} />
              <div style={{ padding: '13px 15px', flex: 1, minWidth: 0 }}>
                <div className="eyebrow" style={{ fontSize: 9.5 }}>
                  {s.category?.name}
                </div>
                <div className="title-serif" style={{ fontSize: 17, margin: '3px 0 6px', lineHeight: 1.2 }}>
                  {s.name}
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 12,
                    color: 'var(--ink-500)',
                    fontWeight: 300,
                  }}
                >
                  <span>{duration(s.durationMin)}</span>
                  <span style={{ color: 'var(--cream-400)' }}>·</span>
                  <span style={{ color: 'var(--wine-500)', fontWeight: 500 }}>
                    CHF {price(s.priceCents)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      {/* ─── Actualités ─── */}
      <Section title="Actualités" eyebrow="Le journal de l'institut" link="/salon">
        <div style={{ padding: '0 18px' }}>
          {data.posts.slice(0, 2).map((post) => (
            <Link
              key={post.id}
              to={`/actualite/${post.id}`}
              className="card"
              style={{ display: 'block', marginBottom: 12 }}
            >
              <Img src={post.imageUrl} ratio="21/9" />
              <div style={{ padding: '14px 16px 16px' }}>
                <div className="title-serif" style={{ fontSize: 18, lineHeight: 1.25 }}>
                  {post.title}
                </div>
                <p
                  style={{
                    fontSize: 12.5,
                    color: 'var(--ink-500)',
                    fontWeight: 300,
                    lineHeight: 1.55,
                    margin: '7px 0 0',
                  }}
                >
                  {post.excerpt}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      <div style={{ height: 12 }} />
    </div>
  );
}

function Section({
  title,
  eyebrow,
  link,
  children,
}: {
  title: string;
  eyebrow?: string;
  link?: string;
  children: React.ReactNode;
}) {
  return (
    <section style={{ marginTop: 28 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          padding: '0 20px 14px',
        }}
      >
        <div>
          {eyebrow && <div className="eyebrow">{eyebrow}</div>}
          <h2 className="title-serif" style={{ fontSize: 22, marginTop: 3 }}>
            {title}
          </h2>
        </div>
        {link && (
          <Link
            to={link}
            style={{
              fontSize: 11,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--gold-600)',
              paddingBottom: 4,
            }}
          >
            Tout voir
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
