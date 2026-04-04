// src/pages/MatchPage.jsx

import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Text } from '@react-three/drei';
import Modal from '../components/Modal';
import CharacterCreator from '../components/CharacterCreator';
import RetroCharacter from '../components/RetroCharacter';
import appStyles from '../App.module.css';
import styles from './MatchPage.module.css';

// Hilfsfunktion: Berechnet Dauer in MM:SS
const formatDuration = (start, end) => {
  if (!start || !end) return "00:00";
  const diff = Math.floor((new Date(end) - new Date(start)) / 1000);
  const m = String(Math.floor(diff / 60)).padStart(2, '0');
  const s = String(diff % 60).padStart(2, '0');
  return `${m}:${s}`;
};

export default function MatchPage() {
  const [match, setMatch] = useState(null);
  const [players, setPlayers] = useState([]);
  const [selectedPlayerIds, setSelectedPlayerIds] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Debug & Stats
  const [isDebugMode, setIsDebugMode] = useState(false);
  const [rounds, setRounds] = useState([]);

  const loadPlayers = () => api.getPlayers().then(setPlayers).catch(console.error);

  const fetchCurrentMatch = () => {
    api.getCurrentMatch()
      .then(data => {
        setMatch(data);
        if (data && data.id) {
          // Runden für Debug & Summary laden
          api.getMatchRounds(data.id).then(setRounds).catch(console.error);
        }
      }).catch(() => {});
  };

  useEffect(() => { loadPlayers(); }, []);

  useEffect(() => {
    fetchCurrentMatch();
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/api/ws/match-updates`;
    
    let ws = new WebSocket(wsUrl);
    ws.onmessage = (event) => { if (event.data === 'UPDATE') fetchCurrentMatch(); };
    return () => { if(ws) ws.close(); };
  }, []);

  const togglePlayerSelection = (id) => {
    if (selectedPlayerIds.includes(id)) setSelectedPlayerIds(selectedPlayerIds.filter(pid => pid !== id));
    else if (selectedPlayerIds.length < 4) setSelectedPlayerIds([...selectedPlayerIds, id]);
  };

  const handleStartSetup = () => {
    if (selectedPlayerIds.length === 0) return;
    api.setupMatch(selectedPlayerIds).then(fetchCurrentMatch).catch(console.error);
  };

  const handleResolveConflict = () => {
    if (!match) return;
    api.resolveConflict(match.id).then(fetchCurrentMatch).catch(console.error);
  };

  const handleCancelMatch = () => {
    if (window.confirm("Bist du sicher, dass du das Match sofort abbrechen willst?")) {
      api.cancelMatch(match.id).then(() => {
        setMatch(null); // Reset UI
      }).catch(console.error);
    }
  };

  const handleScoreEdit = (roundId, newScore) => {
    if (newScore === '') return;
    api.updateRoundScore(match.id, roundId, parseInt(newScore, 10)).then(fetchCurrentMatch).catch(console.error);
  };

  // --- RENDERING FINISHED MATCH (SIEGEREHRUNG) ---
  if (match?.status === 'FINISHED') {
    // Ranking berechnen
    const rankedPlayers = [...match.players].sort((a, b) => b.finalScore - a.finalScore);
    const totalPlayers = rankedPlayers.length;

    // Bestimmt die Emotion anhand der Platzierung und Spieleranzahl
    const getEmotion = (rankIndex) => {
      const rank = rankIndex + 1;
      if (rank === 1) return 'happy';
      if (totalPlayers === 2 && rank === 2) return 'sad';
      if (totalPlayers >= 3) {
        if (rank === 2) return 'happy';
        if (rank === totalPlayers) return 'sad';
        return 'neutral';
      }
      return 'neutral';
    };

    return (
      <div className={styles.mainGrid}>
        <div className={`${appStyles.panel} ${styles.fullWidthPanel}`}>
          <h2 className={appStyles.panelTitle} style={{ textAlign: 'center', fontSize: '2.5rem' }}>Match Beendet!</h2>
          
          <div className={styles.podiumCanvas}>
            <Canvas camera={{ position: [0, 2, 8], fov: 45 }}>
              <ambientLight intensity={0.6} />
              <directionalLight position={[5, 10, 5]} intensity={1.5} />
              
              {rankedPlayers.map((mp, index) => {
                // Verteilt die Spieler auf der X-Achse: z.B. -3, -1, 1, 3
                const xPos = (index - (totalPlayers - 1) / 2) * 2;
                const isWinner = index === 0;

                return (
                  <group key={mp.id}>
                    <RetroCharacter 
                      position={[xPos, isWinner ? 0.5 : 0, 0]} // Sieger steht minimal höher
                      config={mp.player.avatarConfig} 
                      color={mp.player.avatarColor} 
                      emotion={getEmotion(index)}
                      isCheering={isWinner}
                    />
                    <Text position={[xPos, isWinner ? 2.8 : 2.3, 0]} fontSize={0.3} color={mp.player.avatarColor} anchorX="center" outlineWidth={0.02} outlineColor="#000">
                      {index + 1}. Platz
                    </Text>
                    <Text position={[xPos, isWinner ? -0.5 : -1, 0]} fontSize={0.25} color="#fff" anchorX="center">
                      {mp.finalScore.toLocaleString()}
                    </Text>
                  </group>
                );
              })}
              <ContactShadows position={[0, -1.2, 0]} opacity={0.5} scale={15} blur={2} />
              <OrbitControls enableZoom={false} />
            </Canvas>
          </div>

          <div style={{ display: 'flex', gap: '2rem' }}>
            {/* Runden-Zusammenfassung */}
            <div style={{ flex: 1 }}>
              <h3 style={{ color: 'var(--color-neon-blue)' }}>Runden Analyse</h3>
              {rounds.map(r => (
                <div key={r.id} className={styles.summaryRow}>
                  <span>Runde {r.roundIndex} - {r.player?.name}</span>
                  <span>{formatDuration(r.startTime, r.endTime)} Min | +{r.currentScore} Pkt.</span>
                </div>
              ))}
            </div>
            {/* Neue Runde starten */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
              <button className={appStyles.button} onClick={() => setMatch(null)} style={{ padding: '2rem', fontSize: '1.5rem' }}>
                Neues Match spielen
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDERING SETUP / LIVE MATCH ---
  return (
    <div className={styles.mainGrid}>
      
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <CharacterCreator onSuccess={() => { setIsModalOpen(false); loadPlayers(); }} />
      </Modal>

      {(!match || match.status === 'SETUP') && (
        <div className={`${appStyles.panel} ${styles.fullWidthPanel}`}>
          <div className={styles.setupHeader}>
            <h2 className={`${appStyles.panelTitle} ${styles.setupTitle}`}>Setup Match</h2>
            <button className={appStyles.button} style={{ width: 'auto' }} onClick={() => setIsModalOpen(true)}>
              + Neuer Charakter
            </button>
          </div>
          <p>Wähle Charaktere durch Klicken (1-4 Spieler). Reihenfolge ist relevant!</p>
          
          <div className={styles.playerCardList}>
            {players.map(p => {
              const isSelected = selectedPlayerIds.includes(p.id);
              const orderIndex = selectedPlayerIds.indexOf(p.id) + 1;
              return (
                <div 
                  key={p.id} 
                  className={`${styles.playerCard} ${isSelected ? styles.playerCardSelected : ''}`}
                  onClick={() => togglePlayerSelection(p.id)}
                >
                  <span className={styles.colorIndicator} style={{backgroundColor: p.avatarColor}}></span>
                  {p.name} {isSelected && <strong style={{color: p.avatarColor}}>(P{orderIndex})</strong>}
                </div>
              )
            })}
          </div>

          <button className={appStyles.button} onClick={handleStartSetup} disabled={selectedPlayerIds.length === 0}>
            Setup bestätigen
          </button>
        </div>
      )}

      {/* Laufende Status Ansichten (WAITING, CONFLICT, RUNNING) */}
      {(match && match.status !== 'SETUP') && (
        <div className={`${appStyles.panel} ${styles.fullWidthPanel}`}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className={appStyles.panelTitle} style={{ margin: 0 }}>
              {match.status === 'WAITING_FOR_HARDWARE' && 'Warte auf Hardware...'}
              {match.status === 'CONFLICT' && '⚠️ Spieler-Konflikt'}
              {match.status === 'RUNNING' && 'Live Match!'}
            </h2>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className={appStyles.button} style={{ borderColor: '#555', color: '#aaa', padding: '0.4rem 1rem' }} onClick={() => setIsDebugMode(!isDebugMode)}>
                {isDebugMode ? 'Debug OFF' : 'Debug ON'}
              </button>
              <button className={appStyles.button} style={{ borderColor: 'var(--color-neon-red)', color: 'var(--color-neon-red)', padding: '0.4rem 1rem' }} onClick={handleCancelMatch}>
                ❌ Abbrechen
              </button>
            </div>
          </div>

          {match.status === 'WAITING_FOR_HARDWARE' && (
            <div className={styles.activeMatch} style={{ marginTop: '1rem' }}>Drücke START am Flipper! (Erwartet: {match.expectedPlayers})</div>
          )}
          {match.status === 'CONFLICT' && (
            <div style={{ marginTop: '1rem' }}>
              <p>Hardware erkannte: <strong>{match.detectedHardwarePlayers}</strong> | UI gewählt: <strong>{match.expectedPlayers}</strong></p>
              <button className={appStyles.button} onClick={handleResolveConflict}>Überschreiben & Force Start</button>
            </div>
          )}
          {match.status === 'RUNNING' && (
            <div className={styles.activeMatch} style={{ marginTop: '1rem', color: 'var(--color-neon-blue)' }}>Go Go Go! Flippere was das Zeug hält!</div>
          )}

          {/* Der mächtige Debug Mode */}
          {isDebugMode && (
            <div className={styles.debugContainer}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#fff' }}>Debug Mode: Runden & Scores</h3>
              <table className={styles.debugTable}>
                <thead>
                  <tr>
                    <th>Runde</th>
                    <th>Spieler</th>
                    <th>Dauer</th>
                    <th>Punktekorrektur</th>
                  </tr>
                </thead>
                <tbody>
                  {rounds.length === 0 ? <tr><td colSpan="4">Noch keine Runden gestartet.</td></tr> : null}
                  {rounds.map(r => (
                    <tr key={r.id}>
                      <td>{r.roundIndex}</td>
                      <td>{r.player?.name}</td>
                      <td>{formatDuration(r.startTime, r.endTime)}</td>
                      <td>
                        <input 
                          type="number" 
                          className={styles.scoreInput}
                          defaultValue={r.currentScore}
                          onBlur={(e) => handleScoreEdit(r.id, e.target.value)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p style={{ fontSize: '0.8rem', color: '#aaa', marginTop: '0.5rem' }}>Ändere den Wert im Input-Feld und klicke außerhalb, um den Score zu speichern. Das Backend berechnet die Gesamtpunkte automatisch neu.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}