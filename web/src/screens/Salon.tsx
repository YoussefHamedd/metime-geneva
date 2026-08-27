import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { api, GalleryImage, Post, TeamMember } from '../api';
import { Img, Loader, TopBar } from '../components/ui';
import { LogoMark } from '../components/Logo';
import { dayLong } from '../format';

type Tab = 'lieu' | 'equipe' | 'actus';

export default function Salon() {
  const [tab, setTab] = useState<Tab>('lieu');
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<GalleryImage | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<GalleryImage[]>('/gallery'),
      api.get<TeamMember[]>('/team'),
      api.get<Post[]>('/posts'),
    ])
      .then(([g, t, p]) => {
        setGallery(g);
        setTeam(t);
        setPosts(p);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="screen with-nav">
      {/* ─── Bandeau ─── */}
      <div style={{ position: 'relative' }}>
        <Img src={gallery[0]?.url} ratio="16/10" />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(36,29,25,0.8), rgba(36,29,25,0.15) 60%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 22,
            left: 0,
            right: 0,
            display: 'grid',
            justifyItems: 'center',
            gap: 10,
          }}
        >
          <LogoMark size={46} />
          <div style={{ textAlign: 'center', color: '#fff' }}>
            <div
              style={{
                fontFamily: 'var(--serif)',
                fontSize: 25,
                letterSpacing: '0.2em',
                textIndent: '0.2em',
              }}
            >
              ME TIME
            </div>
            <div
              style={{
                fontSize: 9,
                letterSpacing: '0.5em',
                textIndent: '0.5em',
                marginTop: 6,
                color: 'var(--gold-300)',
              }}
            >
              GENEVA
            </div>
          </div>
        </div>
      </div>

      {/* ─── Adresse ─── */}
      <div
        style={{
          padding: '18px 22px',
          textAlign: 'center',
          borderBottom: '1px solid var(--cream-200)',
          background: 'var(--cream-100)',
        }}
      >
        <p
          style={{
            fontSize: 13,
            fontWeight: 300,
            lineHeight: 1.7,
            color: 'var(--ink-700)',
            margin: 0,
          }}
        >
          Rue du Rhône 42 · 1204 Genève
          <br />
          Mardi – Vendredi 9h–19h · Samedi 9h–17h
        </p>
        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <a href="tel:+41220000000" className="btn btn-ghost" style={{ flex: 1, fontSize: 11 }}>
            Appeler
          </a>
          <a
            href="https://maps.google.com/?q=Rue+du+Rhône+42+Genève"
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost"
            style={{ flex: 1, fontSize: 11 }}
          >
            Itinéraire
          </a>
        </div>
      </div>

      {/* ─── Onglets ─── */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          padding: '13px 18px',
          position: 'sticky',
          top: 0,
          zIndex: 30,
          background: 'rgba(253,248,242,0.94)',
          backdropFilter: 'saturate(180%) blur(14px)',
          borderBottom: '1px solid var(--cream-200)',
        }}
      >
        {([
          ['lieu', 'Le lieu'],
          ['equipe', "L'équipe"],
          ['actus', 'Actualités'],
        ] as [Tab, string][]).map(([key, label]) => (
          <button
            key={key}
            className={`chip ${tab === key ? 'chip-wine' : ''}`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ─── Galerie ─── */}
      {tab === 'lieu' && (
        <div className="fade-in" style={{ padding: '18px 18px 8px' }}>
          <p
            style={{
              fontFamily: 'var(--serif)',
              fontSize: 18,
              fontStyle: 'italic',
              fontWeight: 300,
              lineHeight: 1.6,
              color: 'var(--ink-700)',
              textAlign: 'center',
              margin: '0 0 20px',
            }}
          >
            « Un institut pensé comme une respiration,
            <br />à deux pas du lac. »
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {gallery.map((g, i) => (
              <button
                key={g.id}
                onClick={() => setLightbox(g)}
                style={{
                  gridColumn: i % 3 === 0 ? 'span 2' : undefined,
                  borderRadius: 'var(--r-md)',
                  overflow: 'hidden',
                  padding: 0,
                  display: 'block',
                }}
              >
                <Img src={g.url} ratio={i % 3 === 0 ? '16/9' : '1/1'} />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ─── Équipe ─── */}
      {tab === 'equipe' && (
        <div className="fade-in" style={{ padding: '18px 18px 8px', display: 'grid', gap: 14 }}>
          {team.map((m) => (
            <div key={m.id} className="card">
              <div style={{ display: 'flex', gap: 14, padding: 15 }}>
                <Img
                  src={m.photoUrl}
                  radius="var(--r-md)"
                  style={{ width: 84, height: 100, flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="title-serif" style={{ fontSize: 19 }}>
                    {m.firstName} {m.lastName}
                  </div>
                  <div
                    className="eyebrow"
                    style={{ fontSize: 9.5, marginTop: 3, lineHeight: 1.5 }}
                  >
                    {m.title}
                  </div>
                  <p
                    style={{
                      fontSize: 12,
                      color: 'var(--ink-500)',
                      fontWeight: 300,
                      lineHeight: 1.55,
                      margin: '8px 0 0',
                    }}
                  >
                    {m.bio}
                  </p>
                </div>
              </div>
              <hr className="rule" />
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', padding: '11px 15px 14px' }}>
                {m.services.slice(0, 3).map((s) => (
                  <Link
                    key={s.id}
                    to={`/reserver/${s.id}`}
                    className="chip"
                    style={{ fontSize: 9.5, padding: '5px 9px', textTransform: 'none', letterSpacing: 0 }}
                  >
                    {s.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── Actualités ─── */}
      {tab === 'actus' && (
        <div className="fade-in" style={{ padding: '18px 18px 8px', display: 'grid', gap: 14 }}>
          {posts.map((p) => (
            <Link key={p.id} to={`/actualite/${p.id}`} className="card" style={{ display: 'block' }}>
              <Img src={p.imageUrl} ratio="16/9" />
              <div style={{ padding: '15px 17px 17px' }}>
                <div className="eyebrow" style={{ fontSize: 9.5 }}>
                  {dayLong(p.publishedAt)}
                </div>
                <div className="title-serif" style={{ fontSize: 19, margin: '5px 0 7px', lineHeight: 1.25 }}>
                  {p.title}
                </div>
                <p
                  style={{
                    fontSize: 12.5,
                    color: 'var(--ink-500)',
                    fontWeight: 300,
                    lineHeight: 1.55,
                    margin: 0,
                  }}
                >
                  {p.excerpt}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* ─── Visionneuse ─── */}
      {lightbox && (
        <div
          className="fade-in"
          onClick={() => setLightbox(null)}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 95,
            background: 'rgba(24,19,16,0.94)',
            display: 'grid',
            placeItems: 'center',
            padding: 20,
          }}
        >
          <div>
            <img src={lightbox.url} alt={lightbox.caption} style={{ borderRadius: 'var(--r-md)' }} />
            {lightbox.caption && (
              <p
                style={{
                  color: 'var(--cream-200)',
                  fontSize: 12.5,
                  fontWeight: 300,
                  textAlign: 'center',
                  marginTop: 14,
                }}
              >
                {lightbox.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Article complet, ouvert depuis l'accueil ou l'onglet Actualités. */
export function PostDetail() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);

  useEffect(() => {
    api.get<Post>(`/posts/${postId}`).then(setPost);
  }, [postId]);

  if (!post) return <Loader />;

  return (
    <div className="screen">
      <div style={{ position: 'relative' }}>
        <Img src={post.imageUrl} ratio="4/3" />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(36,29,25,0.7), transparent 55%)',
          }}
        />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
          <TopBar transparent onBack={() => navigate(-1)} />
        </div>
        <div style={{ position: 'absolute', bottom: 20, left: 22, right: 22 }}>
          <div className="eyebrow" style={{ color: 'var(--gold-300)' }}>
            {dayLong(post.publishedAt)}
          </div>
          <h1
            className="title-serif"
            style={{ fontSize: 26, color: '#fff', marginTop: 6, lineHeight: 1.2 }}
          >
            {post.title}
          </h1>
        </div>
      </div>

      <div style={{ padding: '24px 24px 40px' }}>
        <p
          style={{
            fontFamily: 'var(--serif)',
            fontSize: 18,
            fontStyle: 'italic',
            fontWeight: 300,
            lineHeight: 1.6,
            color: 'var(--ink-700)',
            margin: '0 0 20px',
          }}
        >
          {post.excerpt}
        </p>
        <hr className="rule" style={{ marginBottom: 20 }} />
        {post.body.split('\n\n').map((para, i) => (
          <p
            key={i}
            style={{
              fontSize: 14.5,
              lineHeight: 1.75,
              fontWeight: 300,
              color: 'var(--ink-700)',
              margin: '0 0 16px',
              whiteSpace: 'pre-line',
            }}
          >
            {para}
          </p>
        ))}

        {post.author && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 11,
              marginTop: 24,
              paddingTop: 20,
              borderTop: '1px solid var(--cream-200)',
            }}
          >
            <Img src={post.author.avatarUrl} radius="50%" style={{ width: 38, height: 38 }} />
            <div>
              <div style={{ fontSize: 13 }}>{post.author.firstName}</div>
              <div style={{ fontSize: 11, color: 'var(--ink-400)' }}>ME TIME Genève</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
