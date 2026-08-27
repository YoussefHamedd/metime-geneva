#!/bin/sh
set -e

# `?schema=public` est compris par Prisma mais rejeté par libpq :
# on retire la chaîne de requête pour les outils PostgreSQL natifs.
PG_URL=$(printf '%s' "$DATABASE_URL" | sed 's/?.*$//')

echo "→ Attente de la base de données…"
for i in $(seq 1 60); do
  pg_isready -d "$PG_URL" -q && break
  if [ "$i" -eq 60 ]; then
    echo "✗ Base de données injoignable après 60 s." >&2
    exit 1
  fi
  sleep 1
done

echo "→ Application du schéma…"
npx prisma db push --skip-generate --accept-data-loss

# Le jeu de démonstration est daté par rapport au jour où il est généré :
# l'agenda, les statistiques et l'historique suivent la date du serveur.
#
#   SEED_ON_BOOT=always → régénère à chaque redémarrage (agenda toujours actuel)
#   SEED_ON_BOOT=empty  → amorce uniquement si la base est vide (défaut)
#   SEED_ON_BOOT=never  → ne touche jamais aux données
MODE="${SEED_ON_BOOT:-empty}"

case "$MODE" in
  always)
    echo "→ Régénération du jeu de démonstration…"
    node dist-seed/seed.js
    ;;
  empty)
    USERS=$(psql "$PG_URL" -tAc 'SELECT COUNT(*) FROM "User";' 2>/dev/null | tr -d '[:space:]' || echo 0)
    if [ "${USERS:-0}" -eq 0 ]; then
      echo "→ Base vide : amorçage du jeu de démonstration…"
      node dist-seed/seed.js
    else
      echo "→ $USERS comptes déjà présents, amorçage ignoré."
    fi
    ;;
  *)
    echo "→ Amorçage désactivé."
    ;;
esac

echo "→ Démarrage de l'API."
exec "$@"
