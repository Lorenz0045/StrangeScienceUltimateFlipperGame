# Flipper Backend (Quarkus)

This backend serves as the brain of the Strange Science pinball machine, synchronizing state between the web UI and the Raspberry Pi hardware tracker.

## ⚙️ Logic & State Machine

A Match transitions through multiple states defined in `MatchState`:
1.  `SETUP`: Exists while the Gamemaster uses the Web UI to define participating players.
2.  `WAITING_FOR_HARDWARE`: The system waits for the Rasperry PI to detect the start of a match.
3.  `CONFLICT`: Occurs if the Raspberry Pi detects a different number of players than configured in the UI.
4.  `RUNNING`: Game is actively being played.
5.  `FINISHED`: The match has concluded.

---

## 📡 REST API Documentation

Base URL: `http://<server-ip>:8080/api` (or proxied via `http://<server-ip>/api`)

### Hardware Endpoints (For Raspberry Pi)

These endpoints are specifically designed to be called by the Raspberry Pi components.

#### 1. Hardware Match Start
Signifies that the manual start button was pressed on the pinball machine.
- **Endpoint**: `POST /matches/{id}/hardware/start`
- **Payload**:
  ```json
  {
    "detectedPlayers": 2
  }
  ```
- **Behavior**: Compares `detectedPlayers` against the `expectedPlayers` (configured via UI). If they mismatch, it returns `409 Conflict` and the API forces the Match into the `CONFLICT` state. If they match, the state becomes `RUNNING`.

#### 2. Hardware Round Start
Signifies that a ball has been launched into the playfield.
- **Endpoint**: `POST /matches/{id}/hardware/round/start`
- **Payload**: *None*
- **Behavior**: Automatically calculates whose turn it is currently (Round Robin based on existing rounds) and tracks the round start timestamp.

#### 3. Hardware Round End
Signifies that the ball has drained.
- **Endpoint**: `POST /matches/{id}/hardware/round/end`
- **Payload**:
  ```json
  {
    "score": 150000 
  }
  ```
- **Behavior**: Expects the **absolute, accumulated score** of the player (read from the 7-segment displays). The backend will automatically calculate the net difference to the previous round to accurately derive the score gained *during this specific ball*, avoiding duplicate aggregations.

---

### Frontend UI Endpoints (Web UI Lifecycle)

#### Players
- `GET /players`: Returns a list of all created players.
- `POST /players`: Creates a new player character.
  ```json
  {
      "name": "Doc",
      "avatarColor": "#00ff00"
  }
  ```

#### Match Setup & Polling
- `GET /matches/current`: Returns the currently active match. Used by the UI to poll state changes every 2 seconds.
- `POST /matches/setup`: Creates a new Match.
  ```json
  {
      "playerIds": [4, 1] 
  }
  ```
  *(The order in the array defines the `playOrder` 1 and 2).*

- `POST /matches/{id}/ui/resolve-conflict`: Force-resolves a hardware mismatch, setting the state back to `WAITING_FOR_HARDWARE`.

#### Statistics
- `GET /stats/global`: Returns system-wide statistics (e.g., all-time highscore, total matches played).
- `GET /stats/players`: Returns a leaderboard summary (to be expanded).
