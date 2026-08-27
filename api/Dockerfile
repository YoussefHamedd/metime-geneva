# syntax=docker/dockerfile:1
FROM node:20-alpine AS build
WORKDIR /app

# Les moteurs Prisma sont liés à OpenSSL : absents, ils échouent au démarrage.
RUN apk add --no-cache openssl libc6-compat

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

COPY tsconfig.json nest-cli.json ./
COPY src ./src
RUN npm run build

# Le script d'amorçage est compilé ici : l'image d'exécution n'embarque
# donc pas ts-node ni les dépendances de développement.
RUN npm run build:seed

# ─────────────────────────────────────────────────────────────
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

RUN apk add --no-cache openssl libc6-compat postgresql-client

# `ts-node` et `prisma` restent nécessaires : l'amorçage du jeu de
# démonstration s'exécute au démarrage du conteneur.
COPY package*.json ./
RUN npm ci

# Le client est régénéré ici pour que le moteur corresponde exactement
# à l'image d'exécution, plutôt que d'être copié depuis l'étape de build.
COPY prisma ./prisma
RUN npx prisma generate

COPY --from=build /app/dist ./dist
COPY --from=build /app/dist-seed ./dist-seed
COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

EXPOSE 4000
ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["node", "dist/main"]
