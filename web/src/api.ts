const TOKEN_KEY = 'metime.token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string | null) =>
  t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    // Jeton expiré ou compte disparu : on repart proprement de l'écran d'accueil
    // plutôt que de laisser l'écran bloqué sur un chargement infini.
    if (res.status === 401 && token) {
      setToken(null);
      window.location.replace('/bienvenue');
    }

    const body = await res.json().catch(() => ({}));
    // Nest renvoie parfois un tableau de messages de validation.
    const message = Array.isArray(body.message) ? body.message[0] : body.message;
    throw new ApiError(message ?? 'Une erreur est survenue', res.status);
  }

  return res.status === 204 ? (undefined as T) : res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body ?? {}) }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body ?? {}) }),
  del: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

// ─────────────────────────── Types ───────────────────────────

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'CLIENT' | 'STAFF' | 'ADMIN';
  avatarUrl?: string;
  loyaltyPoints: number;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  services: Service[];
};

export type Service = {
  id: string;
  name: string;
  description: string;
  durationMin: number;
  priceCents: number;
  imageUrl?: string;
  featured: boolean;
  category?: { id: string; name: string; slug: string; icon: string };
};

export type TeamMember = {
  id: string;
  firstName: string;
  lastName: string;
  title: string;
  bio: string;
  photoUrl?: string;
  services: { id: string; name: string }[];
};

export type Slot = { startAt: string; endAt: string; staffId: string; staffName: string };

export type Booking = {
  id: string;
  reference: string;
  startAt: string;
  endAt: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  priceCents: number;
  clientNote?: string;
  service: Service;
  staff: { id: string; photoUrl?: string; user: { firstName: string; lastName: string } };
  client?: { id: string; firstName: string; lastName: string; phone?: string; loyaltyPoints: number };
};

export type Post = {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  imageUrl?: string;
  publishedAt: string;
  author?: { firstName: string; avatarUrl?: string };
};

export type Offer = {
  id: string;
  title: string;
  description: string;
  code: string;
  discountPct?: number;
  pointsCost?: number;
  imageUrl?: string;
  validUntil: string;
};

export type GalleryImage = { id: string; url: string; caption?: string };
