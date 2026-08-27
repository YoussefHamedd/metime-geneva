import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, Category } from '../api';
import { Img, Loader } from '../components/ui';
import { duration, price } from '../format';

export default function Services() {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [active, setActive] = useState<string>('all');

  useEffect(() => {
    api.get<Category[]>('/categories').then(setCategories);
  }, []);

  if (!categories) return <Loader />;

  const shown = active === 'all' ? categories : categories.filter((c) => c.slug === active);

  return (
    <div className="screen with-nav">
      <div
        style={{
          padding: '52px 22px 18px',
          background: 'linear-gradient(165deg, var(--cream-100), var(--cream-200))',
        }}
      >
        <div className="eyebrow">La carte</div>
        <h1 className="title-serif" style={{ fontSize: 30, marginTop: 4 }}>
          Nos prestations
        </h1>
      </div>

      {/* Filtres par catégorie */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          display: 'flex',
          gap: 8,
          overflowX: 'auto',
          padding: '13px 18px',
          background: 'rgba(253,248,242,0.94)',
          backdropFilter: 'saturate(180%) blur(14px)',
          borderBottom: '1px solid var(--cream-200)',
        }}
      >
        {[{ slug: 'all', name: 'Tout', icon: '✦' }, ...categories].map((c) => (
          <button
            key={c.slug}
            onClick={() => setActive(c.slug)}
            className={`chip ${active === c.slug ? 'chip-wine' : ''}`}
            style={{ flexShrink: 0 }}
          >
            <span style={{ fontSize: 12 }}>{c.icon}</span>
            {c.name}
          </button>
        ))}
      </div>

      <div style={{ padding: '22px 18px 8px' }}>
        {shown.map((cat) => (
          <section key={cat.id} style={{ marginBottom: 30 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <span style={{ fontSize: 17 }}>{cat.icon}</span>
              <h2 className="title-serif" style={{ fontSize: 21 }}>
                {cat.name}
              </h2>
              <hr className="rule" style={{ flex: 1, marginLeft: 4 }} />
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              {cat.services.map((s) => (
                <Link key={s.id} to={`/reserver/${s.id}`} className="card" style={{ display: 'block' }}>
                  <div style={{ display: 'flex' }}>
                    <Img src={s.imageUrl} style={{ width: 104, flexShrink: 0 }} />
                    <div style={{ padding: '14px 15px', flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: 8,
                        }}
                      >
                        <div className="title-serif" style={{ fontSize: 17.5, lineHeight: 1.22 }}>
                          {s.name}
                        </div>
                        {s.featured && (
                          <span className="chip chip-gold" style={{ fontSize: 9, padding: '4px 8px' }}>
                            Phare
                          </span>
                        )}
                      </div>
                      <p
                        style={{
                          fontSize: 12,
                          color: 'var(--ink-500)',
                          fontWeight: 300,
                          lineHeight: 1.5,
                          margin: '6px 0 9px',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {s.description}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                        <span className="chip" style={{ fontSize: 10, padding: '4px 9px' }}>
                          {duration(s.durationMin)}
                        </span>
                        <span style={{ color: 'var(--wine-500)', fontWeight: 500, marginLeft: 'auto' }}>
                          CHF {price(s.priceCents)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
