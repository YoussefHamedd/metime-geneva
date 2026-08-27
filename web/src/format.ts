/** Tout est affiché à l'heure de Genève, quel que soit le fuseau de l'appareil. */
export const TZ = 'Europe/Zurich';

const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('fr-CH', { timeZone: TZ, ...opts });

export const time = (iso: string) => fmt({ hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

/**
 * « Samedi 22 août » — en français seule l'initiale se capitalise :
 * le jour et le mois restent en minuscules, contrairement à `text-transform: capitalize`.
 */
export const dayLong = (iso: string) => {
  const s = fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso));
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export const dayShort = (iso: string) =>
  fmt({ weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(iso));

export const monthYear = (iso: string) => fmt({ month: 'long', year: 'numeric' }).format(new Date(iso));

/**
 * « 16 août 2027 » — sans jour de la semaine et *avec* l'année.
 * Utilisé pour les échéances : sans l'année, une validité lointaine
 * se lit comme une date déjà passée.
 */
export const dateWithYear = (iso: string) =>
  fmt({ day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));

export const weekdayLetter = (iso: string) =>
  fmt({ weekday: 'narrow' }).format(new Date(`${iso}T12:00:00Z`));

export const dayNumber = (iso: string) => fmt({ day: 'numeric' }).format(new Date(`${iso}T12:00:00Z`));

export const price = (cents: number) =>
  new Intl.NumberFormat('fr-CH', { minimumFractionDigits: 0 }).format(cents / 100);

export const duration = (min: number) =>
  min >= 60 ? `${Math.floor(min / 60)}h${min % 60 ? String(min % 60).padStart(2, '0') : ''}` : `${min} min`;

/** Date civile genevoise du jour, au format `YYYY-MM-DD`. */
export const todayInGeneva = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  return parts; // en-CA produit déjà YYYY-MM-DD
};

export const addDaysIso = (iso: string, n: number) => {
  const [y, m, d] = iso.split('-').map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + n));
  return next.toISOString().slice(0, 10);
};

/** « dans 3 jours », « demain », « il y a 2 mois »… */
export const relative = (iso: string) => {
  const diffMs = new Date(iso).getTime() - Date.now();
  const days = Math.round(diffMs / 86_400_000);
  const rtf = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });
  if (Math.abs(days) < 31) return rtf.format(days, 'day');
  return rtf.format(Math.round(days / 30), 'month');
};
