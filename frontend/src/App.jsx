import { useState } from 'react'
import styles from './App.module.css'

function App() {
  const [matchStatus, setMatchStatus] = useState('IDLE');

  const handleStartMatch = () => {
    setMatchStatus('RUNNING');
    // API Call an Quarkus würde hier erfolgen
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Strange Science</h1>
        <div className={styles.subtitle}>Ultimate Flipper System</div>
      </header>

      <div className={styles.mainGrid}>
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Setup Match</h2>
          <p>Wähle Charaktere und Spieler-Reihenfolge...</p>
          <button className={styles.button} onClick={handleStartMatch}>
            {matchStatus === 'IDLE' ? 'Match Starten' : 'Match läuft...'}
          </button>
        </div>

        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Live Tracking</h2>
          {matchStatus === 'RUNNING' ? (
            <div className={styles.activeMatch}>
              P1 00 <br/>
              P2 00
            </div>
          ) : (
            <p>Kein aktives Match. Warte auf Start...</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
