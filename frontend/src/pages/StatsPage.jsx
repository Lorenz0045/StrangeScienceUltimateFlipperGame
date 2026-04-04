import { useState, useEffect } from 'react';
import { api } from '../services/api';
import styles from '../App.module.css';

export default function StatsPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.getGlobalStats()
      .then(data => setStats(data))
      .catch(err => console.error("Fehler beim Laden der Stats:", err));
  }, []);

  return (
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
            <span style={{color: 'var(--color-neon-yellow)'}}>
              {stats.highscore} ({stats.highscorePlayer})
            </span>
          </div>
        </div>
      ) : (
        <p>Loading stats...</p>
      )}
    </div>
  );
}