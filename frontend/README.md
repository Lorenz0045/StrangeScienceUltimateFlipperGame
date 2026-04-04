# Strange Science Flipper - Frontend

Dies ist die React/Vite-basierte Benutzeroberfläche für das Strange Science Flipper System. Es bietet Neon-Retro-Visuals und eine interaktive 3D-Umgebung für die Charakterverwaltung.

## 🚀 Technologien

- **React 19 & Vite**: Für blitzschnelles HMR und modernes Component-Rendering.
- **React Router**: Für clientseitiges Routing (`/`, `/plaza`, `/stats`).
- **React Three Fiber & Drei**: Für das Rendern der prozeduralen 3D-Low-Poly-Avatare.
- **WebSockets**: Für Echtzeit-Updates vom Backend (Zero Latency Polling).

## 📂 Projektstruktur

- `/src/components/`: Wiederverwendbare UI-Bausteine (Modal, Layout, 3D-RetroCharacter).
- `/src/pages/`: Die Hauptansichten der Anwendung.
  - `MatchPage.jsx`: Live-Match-Setup und Hardware-Synchronisation.
  - `CharactersPage.jsx`: Die interaktive "Mii Plaza" (3D-Raum mit Kollisionserkennung und Drag&Drop).
  - `StatsPage.jsx`: Globale Spielstatistiken.
- `/src/services/api.js`: Zentraler Service-Layer für alle REST-API-Aufrufe.

## 🎲 Das 3D-Avatar System

Charaktere werden prozedural generiert. Anstelle von großen `.glb`-Modellen speichern wir nur einen winzigen `seed` (String) in der Datenbank. Die `RetroCharacter.jsx`-Komponente berechnet aus diesem Seed deterministisch das Aussehen des Roboters (Kopfform, Augenabstand, Antenne). 

In der `CharactersPage` (Plaza) navigieren die Avatare autonom über eine einfache Frame-Loop-KI und stoßen sich bei Kollisionen gegenseitig ab.