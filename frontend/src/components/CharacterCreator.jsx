import { useState, useMemo } from 'react';
import { api } from '../services/api';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import RetroCharacter from './RetroCharacter';
import styles from '../App.module.css';

const generateRandomColor = () => '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');

export default function CharacterCreator({ onSuccess, initialPlayer = null }) {
  // Parse initiale Daten oder setze Defaults
  const initialConfig = initialPlayer && initialPlayer.avatarConfig 
    ? JSON.parse(initialPlayer.avatarConfig) 
    : { headShape: 'box', hasAntenna: true, hasGlasses: false, floatSpeed: 1.5 };

  const [playerName, setPlayerName] = useState(initialPlayer ? initialPlayer.name : '');
  const [playerColor, setPlayerColor] = useState(initialPlayer ? initialPlayer.avatarColor : generateRandomColor());
  const [charConfig, setCharConfig] = useState(initialConfig);

  const isEditMode = !!initialPlayer;

  // Serialisiert den State für die Vorschau und das Backend
  const configString = useMemo(() => JSON.stringify(charConfig), [charConfig]);

  const toggleProperty = (key, value) => {
    setCharConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleRandomizeColor = () => setPlayerColor(generateRandomColor());

  const handleSavePlayer = () => {
    if (!playerName.trim()) return;
    
    const payload = { 
      name: playerName, 
      avatarColor: playerColor,
      avatarConfig: configString
    };

    if (isEditMode) {
      api.updatePlayer(initialPlayer.id, payload)
        .then(() => { if (onSuccess) onSuccess(); })
        .catch(err => alert("Fehler beim Speichern: " + err.message));
    } else {
      api.createPlayer(payload)
        .then(() => { if (onSuccess) onSuccess(); })
        .catch(err => alert("Fehler beim Erstellen: " + err.message));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <h2 className={styles.panelTitle}>
        {isEditMode ? 'Charakter bearbeiten' : 'Neuen Charakter anlegen'}
      </h2>
      
      {/* Container ist jetzt responsiv, Kamera weiter weg (Z=5) */}
      <div style={{ 
        flex: '1 1 250px', 
        minHeight: '250px',
        background: '#050508', 
        borderRadius: '8px', 
        marginBottom: '1rem', 
        border: `1px solid #333`, 
        cursor: 'grab',
        position: 'relative'
      }}>
        <Canvas shadows camera={{ position: [0, 1.5, 5], fov: 45 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1.5} castShadow />
          <RetroCharacter config={configString} color={playerColor} />
          <ContactShadows position={[0, -0.1, 0]} opacity={0.5} scale={5} blur={2} />
          <OrbitControls enableZoom={false} enablePan={false} />
        </Canvas>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1rem' }}>
        <input 
          className={styles.input} 
          placeholder="Spielername" 
          value={playerName} 
          onChange={e => setPlayerName(e.target.value)} 
        />
        
        {/* Editor Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button 
            className={styles.button} 
            style={{ flex: 1, padding: '0.5rem', fontSize: '0.9rem', background: charConfig.headShape === 'box' ? 'var(--color-neon-blue)' : 'transparent', color: charConfig.headShape === 'box' ? '#000' : 'var(--color-neon-blue)' }} 
            onClick={() => toggleProperty('headShape', 'box')}
          >Eckiger Kopf</button>
          
          <button 
            className={styles.button} 
            style={{ flex: 1, padding: '0.5rem', fontSize: '0.9rem', background: charConfig.headShape === 'cylinder' ? 'var(--color-neon-blue)' : 'transparent', color: charConfig.headShape === 'cylinder' ? '#000' : 'var(--color-neon-blue)' }} 
            onClick={() => toggleProperty('headShape', 'cylinder')}
          >Runder Kopf</button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button 
            className={styles.button} 
            style={{ flex: 1, padding: '0.5rem', fontSize: '0.9rem', background: charConfig.hasAntenna ? 'var(--color-neon-blue)' : 'transparent', color: charConfig.hasAntenna ? '#000' : 'var(--color-neon-blue)' }} 
            onClick={() => toggleProperty('hasAntenna', !charConfig.hasAntenna)}
          >Antenne</button>
          
          <button 
            className={styles.button} 
            style={{ flex: 1, padding: '0.5rem', fontSize: '0.9rem', background: charConfig.hasGlasses ? 'var(--color-neon-blue)' : 'transparent', color: charConfig.hasGlasses ? '#000' : 'var(--color-neon-blue)' }} 
            onClick={() => toggleProperty('hasGlasses', !charConfig.hasGlasses)}
          >Sonnenbrille</button>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <input 
            className={styles.input} 
            type="color" 
            value={playerColor} 
            onChange={e => setPlayerColor(e.target.value)} 
            style={{flex: 1, padding: '4px', height: '45px'}}
          />
          <button className={styles.button} onClick={handleRandomizeColor} style={{flex: 3, height: '45px', padding: 0}}>
            Farbe würfeln
          </button>
        </div>
      </div>

      <button className={styles.button} onClick={handleSavePlayer}>
        {isEditMode ? 'Änderungen speichern' : 'Speichern & Anlegen'}
      </button>
    </div>
  );
}