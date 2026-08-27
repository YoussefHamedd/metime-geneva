import { useEffect, useState } from 'react';
import { api, Post } from '../../api';
import { Img, Loader, Sheet, Toast } from '../../components/ui';
import { AdminHeader } from './AdminHeader';
import { dayLong } from '../../format';

const field: React.CSSProperties = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: 'var(--r-sm)',
  border: '1px solid var(--cream-300)',
  background: 'var(--cream-50)',
  outline: 'none',
  fontSize: 14,
  fontWeight: 300,
  lineHeight: 1.55,
};

const label: React.CSSProperties = {
  fontSize: 10,
  letterSpacing: '0.16em',
  textTransform: 'uppercase',
  color: 'var(--ink-400)',
  display: 'block',
  marginBottom: 6,
};

/** Quelques visuels prêts à l'emploi, pour composer une publication sans téléverser. */
const STOCK = [
  '/img/1540555700478.jpg',
  '/img/1515377905703.jpg',
  '/img/1600334089648.jpg',
  '/img/1631730486572.jpg',
  '/img/1633681926022.jpg',
  '/img/1519014816548.jpg',
];

export default function Publications() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [composing, setComposing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Post | null>(null);
  const [form, setForm] = useState({ title: '', excerpt: '', body: '', imageUrl: STOCK[0] });
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');

  const load = () => api.get<Post[]>('/posts').then(setPosts);
  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const publish = async () => {
    setBusy(true);
    try {
      await api.post('/admin/posts', form);
      setComposing(false);
      setForm({ title: '', excerpt: '', body: '', imageUrl: STOCK[0] });
      setToast('Publication mise en ligne.');
      load();
    } finally {
      setBusy(false);
    }
  };

  const remove = async (post: Post) => {
    await api.del(`/admin/posts/${post.id}`);
    setConfirmDelete(null);
    setToast('Publication supprimée.');
    load();
  };

  const valid = form.title.trim() && form.excerpt.trim() && form.body.trim();

  return (
    <div className="screen with-nav">
      <AdminHeader eyebrow="Communication" title="Publications">
        <p style={{ fontSize: 12.5, fontWeight: 300, opacity: 0.75, margin: '8px 0 0', lineHeight: 1.55 }}>
          Vos actualités apparaissent immédiatement dans l'application de vos clientes.
        </p>
      </AdminHeader>

      <div style={{ padding: '16px 18px 8px' }}>
        <button className="btn btn-gold btn-block" onClick={() => setComposing(true)}>
          Nouvelle publication
        </button>

        {!posts ? (
          <Loader />
        ) : (
          <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
            {posts.map((p) => (
              <div key={p.id} className="card">
                <div style={{ display: 'flex' }}>
                  <Img src={p.imageUrl} style={{ width: 92, flexShrink: 0 }} />
                  <div style={{ padding: '13px 15px', flex: 1, minWidth: 0 }}>
                    <div className="title-serif" style={{ fontSize: 16.5, lineHeight: 1.25 }}>
                      {p.title}
                    </div>
                    <p
                      style={{
                        fontSize: 11.5,
                        color: 'var(--ink-500)',
                        fontWeight: 300,
                        lineHeight: 1.5,
                        margin: '6px 0 0',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {p.excerpt}
                    </p>
                    <div
                      style={{
                        fontSize: 10,
                        color: 'var(--ink-300)',
                        marginTop: 8,
                      }}
                    >
                      {dayLong(p.publishedAt)}
                    </div>
                  </div>
                </div>
                <hr className="rule" />
                <button
                  onClick={() => setConfirmDelete(p)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    fontSize: 11,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'var(--ink-400)',
                  }}
                >
                  Supprimer
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rédaction */}
      <Sheet open={composing} onClose={() => setComposing(false)}>
        <div className="title-serif" style={{ fontSize: 22, marginBottom: 16 }}>
          Nouvelle publication
        </div>

        <div style={{ display: 'grid', gap: 14 }}>
          <div>
            <label style={label}>Visuel</label>
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
              {STOCK.map((url) => (
                <button
                  key={url}
                  onClick={() => setForm({ ...form, imageUrl: url })}
                  style={{
                    flexShrink: 0,
                    width: 74,
                    height: 54,
                    borderRadius: 'var(--r-sm)',
                    overflow: 'hidden',
                    padding: 0,
                    border: `2px solid ${form.imageUrl === url ? 'var(--wine-500)' : 'transparent'}`,
                  }}
                >
                  <Img src={url} style={{ width: '100%', height: '100%' }} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={label}>Titre</label>
            <input
              style={field}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Nos nouveautés du printemps"
            />
          </div>

          <div>
            <label style={label}>Accroche</label>
            <input
              style={field}
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              placeholder="Une phrase qui donne envie de lire la suite."
            />
          </div>

          <div>
            <label style={label}>Texte</label>
            <textarea
              style={{ ...field, resize: 'none' }}
              rows={6}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              placeholder="Rédigez votre actualité…"
            />
          </div>
        </div>

        <button
          className="btn btn-primary btn-block"
          style={{ marginTop: 18 }}
          disabled={!valid || busy}
          onClick={publish}
        >
          {busy ? 'Publication…' : 'Publier maintenant'}
        </button>
      </Sheet>

      {/* Confirmation de suppression */}
      <Sheet open={!!confirmDelete} onClose={() => setConfirmDelete(null)}>
        {confirmDelete && (
          <div style={{ textAlign: 'center' }}>
            <div className="title-serif" style={{ fontSize: 21 }}>
              Supprimer cette publication ?
            </div>
            <p
              style={{
                fontSize: 13,
                color: 'var(--ink-500)',
                fontWeight: 300,
                lineHeight: 1.6,
                margin: '10px 0 20px',
              }}
            >
              « {confirmDelete.title} » disparaîtra de l'application. Cette action est définitive.
            </p>
            <button className="btn btn-primary btn-block" onClick={() => remove(confirmDelete)}>
              Supprimer
            </button>
            <button
              className="btn btn-ghost btn-block"
              style={{ marginTop: 10 }}
              onClick={() => setConfirmDelete(null)}
            >
              Conserver
            </button>
          </div>
        )}
      </Sheet>

      {toast && <Toast message={toast} />}
    </div>
  );
}
