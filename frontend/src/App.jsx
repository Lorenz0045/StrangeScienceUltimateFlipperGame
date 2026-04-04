import { useState, useEffect } from 'react'
import styles from './App.module.css'

function App() {
  const [activeTab, setActiveTab] = useState('match'); // 'match' or 'stats'
  
  const [match, setMatch] = useState(null);
  const [players, setPlayers] = useState([]);
  const [selectedPlayerIds, setSelectedPlayerIds] = useState([]);

  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerColor, setNewPlayerColor] = useState('#00d2ff');

  const [stats, setStats] = useState(null);

  // Load players
  const loadPlayers = () => {
    fetch('/api/players')
      .then(res => res.json())
      .then(data => setPlayers(data))
      .catch(() => {});
  };

  useEffect(() => {
    loadPlayers();
  }, []);

  // Poll Match
  useEffect(() => {
    if (activeTab !== 'match') return;
    const interval = setInterval(() => {
      fetch('/api/matches/current')
        .then(res => res.json())
        .then(data => {
          if (data && data.id) setMatch(data);
          else setMatch(null);
        }).catch(() => { });
    }, 2000);
    return () => clearInterval(interval);
  }, [activeTab]);

  // Load Stats
  useEffect(() => {
    if (activeTab === 'stats') {
      fetch('/api/stats/global')
        .then(res => res.json())
        .then(data => setStats(data));
    }
  }, [activeTab]);

  const handleCreatePlayer = () => {
    if (!newPlayerName.trim()) return;
    fetch('/api/players', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newPlayerName, avatarColor: newPlayerColor })
    }).then(() => {
      setNewPlayerName('');
      loadPlayers();
    });
  };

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
    fetch('/api/matches/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerIds: selectedPlayerIds })
    }).then(res => res.json()).then(data => setMatch(data));
  };

  const handleResolveConflict = () => {
    if (!match) return;
    fetch(`/api/matches/${match.id}/ui/resolve-conflict`, { method: 'POST' })
      .then(res => res.json())
      .then(data => setMatch(data));
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Strange Science</h1>
        <div className={styles.subtitle}>Ultimate Flipper System</div>
      </header>

      <div className={styles.tabs}>
        <button 
          className={`${styles.tab} ${activeTab === 'match' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('match')}
        >Play Match</button>
        <button 
          className={`${styles.tab} ${activeTab === 'stats' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('stats')}
        >History & Stats</button>
      </div>

      {activeTab === 'stats' && (
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Global Statistics</h2>
          {stats ? (
            <div>
              <div className={styles.statRow}>
                <span>Matches Played:</span>
                <span>{stats.totalMatchesPlayed}</span>
              </div>
              <div className={styles.statRow}>
                <span>All-Time Highscore:</span>
                <span style={{color: 'var(--color-neon-yellow)'}}>{stats.highscore} ({stats.highscorePlayer})</span>
              </div>
            </div>
          ) : <p>Loading stats...</p>}
        </div>
      )}

      {activeTab === 'match' && (
        <div className={styles.mainGrid}>
          
          {(!match || match.status === 'SETUP') && (
            <>
              <div className={styles.panel}>
                <h2 className={styles.panelTitle}>Neuen Charakter anlegen</h2>
                <div className={styles.inputGroup}>
                  <input className={styles.input} placeholder="Name" value={newPlayerName} onChange={e => setNewPlayerName(e.target.value)} />
                  <input className={styles.input} type="color" value={newPlayerColor} onChange={e => setNewPlayerColor(e.target.value)} />
                </div>
                <button className={styles.button} onClick={handleCreatePlayer}>Anlegen</button>
              </div>

              <div className={styles.panel}>
                <h2 className={styles.panelTitle}>Setup Match</h2>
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
                        {p.name} {isSelected && <strong>(P{orderIndex})</strong>}
                      </div>
                    )
                  })}
                </div>

                <button className={styles.button} onClick={handleStartSetup} disabled={selectedPlayerIds.length === 0}>
                  Setup bestätigen
                </button>
              </div>
            </>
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
      )}
    </div>
  )
}

export default App
