// src/pages/MatchPage.jsx

import { useState, useEffect } from 'react';
import { api } from '../services/api';
import Modal from '../components/Modal';
import CharacterCreator from '../components/CharacterCreator';
import styles from '../App.module.css';

export default function MatchPage() {
  const [match, setMatch] = useState(null);
  const [players, setPlayers] = useState([]);
  const [selectedPlayerIds, setSelectedPlayerIds] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadPlayers = () => {
    api.getPlayers()
      .then(data => setPlayers(data))
      .catch(err => console.error("Konnte Spieler nicht laden:", err));
  };

  const fetchCurrentMatch = () => {
    api.getCurrentMatch()
      .then(data => {
        if (data && data.id) setMatch(data);
        else setMatch(null);
      }).catch(() => {});
  };

  useEffect(() => {
    loadPlayers();
  }, []);

  useEffect(() => {
    fetchCurrentMatch();
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/api/ws/match-updates`;
    
    let ws = new WebSocket(wsUrl);
    ws.onmessage = (event) => {
      if (event.data === 'UPDATE') fetchCurrentMatch();
    };
    return () => { if(ws) ws.close(); };
  }, []);

  const togglePlayerSelection = (id) => {
    if (selectedPlayerIds.includes(id)) {
      setSelectedPlayerIds(selectedPlayerIds.filter(pid => pid !== id));
    } else {
      if (selectedPlayerIds.length < 4) {
        setSelectedPlayerIds([...selectedPlayerIds, id]);
      }
    }
  };

  const handleStartSetup = () => {
    if (selectedPlayerIds.length === 0) return;
    api.setupMatch(selectedPlayerIds).then(setMatch).catch(console.error);
  };

  const handleResolveConflict = () => {
    if (!match) return;
    api.resolveConflict(match.id).then(setMatch).catch(console.error);
  };

  return (
    <div className={styles.mainGrid}>
      
      {/* Modal für schnelles Anlegen eines Charakters */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <CharacterCreator onSuccess={() => {
          setIsModalOpen(false);
          loadPlayers();
        }} />
      </Modal>

      {(!match || match.status === 'SETUP') && (
        <div className={styles.panel} style={{ gridColumn: '1 / -1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 className={styles.panelTitle} style={{ margin: 0 }}>Setup Match</h2>
            <button className={styles.button} style={{ width: 'auto' }} onClick={() => setIsModalOpen(true)}>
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

          <button className={styles.button} onClick={handleStartSetup} disabled={selectedPlayerIds.length === 0}>
            Setup bestätigen
          </button>
        </div>
      )}

      {match?.status === 'WAITING_FOR_HARDWARE' && (
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Warte auf Hardware...</h2>
          <div className={styles.activeMatch}>
            Drücke START am Flipper! <br />
            Erwartete Spieler: {match.expectedPlayers}
          </div>
        </div>
      )}

      {match?.status === 'CONFLICT' && (
        <div className={styles.panel} style={{ borderColor: 'var(--color-neon-red)' }}>
          <h2 className={styles.panelTitle}>⚠️ Spieler-Konflikt</h2>
          <p>Hardware erkannte: <strong>{match.detectedHardwarePlayers}</strong></p>
          <p>UI gewählt: <strong>{match.expectedPlayers}</strong></p>
          <button className={styles.button} onClick={handleResolveConflict}>
            Überschreiben & Force Start
          </button>
        </div>
      )}

      {match?.status === 'RUNNING' && (
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Live Match</h2>
          <div className={styles.activeMatch}>
            Go Go Go!
          </div>
        </div>
      )}
    </div>
  );
}