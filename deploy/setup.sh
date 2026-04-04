#!/bin/bash
# setup.sh - Basis-Setup für den Ubuntu Server (10.10.5.210)

echo "Starte Basis-Setup für den Flipper-Server..."

# 1. Update system
sudo apt-get update
sudo apt-get upgrade -y

# 2. Install Docker & Docker Compose plugin (falls nicht vorhanden)
if ! command -v docker &> /dev/null
then
    echo "Installiere Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    rm get-docker.sh
fi

if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null
then
    echo "Installiere Docker Compose..."
    sudo apt-get install -y docker-compose-plugin
fi

# 3. Create shared docker network for the microservices
echo "Erstelle Docker Netzwerk 'flipper-net'..."
sudo docker network create flipper-net || true

# 4. Create directories
echo "Erstelle Service-Verzeichnisse..."
mkdir -p db backend frontend

echo "Basis-Setup abgeschlossen! Du kannst nun die docker-compose Dateien in die jeweiligen Ordner (db, backend, frontend) ziehen."
