# ME TIME Genève — application de réservation

Demo app for the ME TIME beauty institute in Geneva. Two sides in one product:

- **Client side** — browse treatments, book an appointment, track bookings, loyalty points and offers, browse the salon and its news.
- **Institute side** — day agenda, client records with internal notes, publishing, and business figures.

Interface, content and data are entirely in French. Prices in CHF, times in `Europe/Zurich`.

---

## Stack

| | |
|---|---|
| API | NestJS 10 · Prisma 5 · PostgreSQL 16 · JWT |
| Web | React 18 · Vite 5 · React Router · plain CSS |
| Infra | Docker Compose · nginx |

The web app is mobile-first. On a desktop screen it renders inside a phone frame so the client sees *an app*, not a website.

---

## Running locally

```bash
docker compose up -d
```

```bash
cd api && npm install && npm run db:reset && npm run dev
```

```bash
cd web && npm install && npm run dev
```

The Vite dev server proxies `/api` to `localhost:4000`. Open http://localhost:5173.

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Cliente | `sophie@demo.ch` | `demo1234` |
| Institut (gérante) | `nathalie@metime.ch` | `demo1234` |

The welcome screen also has two one-tap demo buttons. **Remove that block before any real launch** — see `web/src/screens/Welcome.tsx`, section *Accès démonstration*.

---

## Deploying to a server

Requires Docker and Docker Compose on the host. Tested end to end with this exact configuration.

```bash
git clone <your-repo> metime && cd metime
```

```bash
cp .env.example .env
```

Fill in `.env` — generate the secrets, don't invent them:

```bash
echo "POSTGRES_PASSWORD=$(openssl rand -hex 24)"; echo "JWT_SECRET=$(openssl rand -hex 48)"
```

Hex rather than base64 on purpose: the database password is interpolated into a
connection URL, and `+`, `/` or `=` in it break authentication in ways that look
like a wrong password.

Then bring it up:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

The API applies the database schema and seeds the demo data on first boot. The web container listens on `127.0.0.1:8080` only — put the server's reverse proxy (Caddy, nginx, Traefik) in front of it to terminate HTTPS.

Example Caddy config, which obtains a certificate automatically:

```
metime.votre-domaine.ch {
    reverse_proxy 127.0.0.1:8080
}
```

### Keeping the demo fresh

The seed dates everything relative to the day it runs — today's agenda, the 90-day history, the monthly figures. Left alone for weeks, a demo drifts into showing an empty agenda.

`SEED_ON_BOOT` in `.env` controls this:

| Value | Behaviour |
|---|---|
| `empty` | Seed only if the database is empty. **Default.** |
| `always` | Regenerate on every restart, so the agenda is always current. Best for a pure demo server. |
| `never` | Never touch the data. Use this once real bookings exist. |

To refresh on demand:

```bash
docker compose -f docker-compose.prod.yml restart api
```

with `SEED_ON_BOOT=always` set. **`always` deletes everything and rebuilds it** — never leave it on once the institute has real bookings.

### Useful commands

```bash
docker compose -f docker-compose.prod.yml logs -f api
```

```bash
docker compose -f docker-compose.prod.yml exec db pg_dump -U metime metime > backup.sql
```

---

## What the demo covers

**Working, backed by the API**

- Registration, login, session via JWT (30 days)
- Catalogue: 5 categories, 17 treatments, 6 practitioners
- Availability engine: working hours, lunch break, days off, treatment duration, existing bookings — computed in Geneva time
- Booking with server-side double-booking protection
- Cancellation with the 24-hour policy enforced on the server
- Loyalty points accrued automatically (1 point per 10 CHF)
- Institute agenda by day, appointment status changes
- Client records, history, spend, editable internal notes
- Publishing news from the app, visible instantly to clients
- Business figures: revenue, volume, most-requested treatments

**Presentational only — deliberately not built for a demo**

- The account settings rows (payment methods, notifications…) are inert
- No real payment, no email or SMS reminders
- No photo upload: the publishing composer picks from a fixed set of visuals

---

## Notes before a real launch

1. **Photography.** The images in `web/public/img` are Unsplash placeholders, fine for a demo but not licensed as the institute's own brand imagery. Replace them with real photos of the salon and team.
2. **Identity.** Team members, biographies, address, phone number and prices are plausible inventions. Everything needs confirming with the client.
3. **The demo login block** on the welcome screen must be removed.
4. **Swiss data protection (nLPD/GDPR).** Client records hold health-adjacent notes (allergies, skin sensitivities). A real deployment needs a privacy notice, a retention policy, and hosting the client would accept — Swiss or EU.
5. **Native apps.** The signage promises "Téléchargez notre application" with a QR code. This web app can be installed to the home screen, but it is not in the App Store or Play Store. Going native means Expo/React Native over this same API, plus developer accounts and store review.
