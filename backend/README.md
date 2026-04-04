# Flipper Backend (Quarkus)

Dieses Java Quarkus Backend ist das Gehirn des Strange Science Flipperautomaten. Es synchronisiert den Status zwischen der Web-UI und der Raspberry Pi Hardware.

## 📡 Echtzeit-Kommunikation (WebSocket)

Um nerviges und netzwerklastiges HTTP-Polling zu vermeiden, sendet das Backend über einen Broadcast-Kanal Push-Benachrichtigungen an alle verbundenen Web-Clients.
- **WebSocket Endpoint**: `ws://<server-ip>:8080/api/ws/match-updates`
- **Verhalten**: Sobald sich in der Datenbank der Zustand eines Matches ändert (durch Hardware oder UI), sendet der Server ein `"UPDATE"`-Signal. Das Frontend lädt daraufhin gezielt die neuen Daten.

---

## 🛠️ REST API Dokumentation

Base URL: `http://<server-ip>:8080/api`

### 1. Hardware Endpoints (`/matches/{id}/hardware/...`)
Diese Endpunkte werden ausschließlich vom Raspberry Pi aufgerufen.

- `POST /start`: Meldet den physischen Start am Automaten. Vergleicht `detectedPlayers` mit dem UI-Setup. Setzt State auf `RUNNING` oder `CONFLICT`.
- `POST /round/start`: Ball wurde eingeworfen. Startet die Zeiterfassung für den aktuellen Spieler.
- `POST /round/end`: Ball ist im Aus. Erwartet den **absoluten** Punktestand der 7-Segment-Anzeige.

### 2. Match UI Endpoints (`/matches/...`)
Diese Endpunkte nutzt das React-Frontend zur Spielsteuerung.

- `GET /current`: Liefert das aktuell laufende (oder wartende) Match.
- `POST /setup`: Startet ein neues Match basierend auf ausgewählten Player-IDs.
- `POST /{id}/ui/resolve-conflict`: Überschreibt einen Hardware-Konflikt, falls der Pi die Spieleranzahl falsch erkannt hat.

### 3. Player Endpoints (`/players/...`)
Verwaltung der 3D-Charaktere.

- `GET /`: Liste aller Spieler.
- `POST /`: Legt einen neuen Spieler an (`name`, `avatarColor`, `avatarConfig` für den 3D-Seed).
- `PUT /{id}`: Aktualisiert Name, Farbe oder 3D-Modell eines bestehenden Spielers.

### 4. Stats Endpoints (`/stats/...`)
- `GET /global`: Globale Flipper-Statistiken und All-Time-Highscore.