#!/bin/bash
# update.sh - Skript zum manuellen Redeployen der Container mit aktuellsten Images

echo "Starte Update Prozess für Flipper Game Services..."
echo "Stelle sicher, dass du mit docker login ghcr.io eingeloggt bist (falls das Repo private ist)."

# 1. Pull the absolute latest images from GitHub Container Registry
docker pull ghcr.io/lorenz0045/flipper-backend:latest
docker pull ghcr.io/lorenz0045/flipper-frontend:latest

# 2. Update Database (falls sich in der Compose was geändert haben sollte, meist nicht nötig aber schadet nicht)
cd db || exit
docker compose up -d
cd ..

# 3. Update Backend
cd backend || exit
docker compose up -d
cd ..

# 4. Update Frontend
cd frontend || exit
docker compose up -d
cd ..

# 5. Aufräumen (wirft alte ungenutzte Images weg um Platz auf dem Server zu sparen)
docker image prune -a -f

echo "Update & Deployment erfolgreich abgeschlossen!"
