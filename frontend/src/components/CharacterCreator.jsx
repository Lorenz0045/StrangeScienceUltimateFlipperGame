import { useState, useMemo } from 'react';
import { api } from '../services/api';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import RetroCharacter from './RetroCharacter';
import appStyles from '../App.module.css';
import styles from './CharacterCreator.module.css';

const generateRandomColor = () => '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');

export default function CharacterCreator({ onSuccess, initialPlayer = null }) {
  const initialConfig = initialPlayer && initialPlayer.avatarConfig 
    ? JSON.parse(initialPlayer.avatarConfig) 
    : { headShape: 'box', hasAntenna: true, hasGlasses: false, floatSpeed: 1.5 };

  const [playerName, setPlayerName] = useState(initialPlayer ? initialPlayer.name : '');
  const [playerColor, setPlayerColor] = useState(initialPlayer ? initialPlayer.avatarColor : generateRandomColor());
  const [charConfig, setCharConfig] = useState(initialConfig);

  const isEditMode = !!initialPlayer;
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
    <div className={styles.creatorContainer}>
      <h2 className={appStyles.panelTitle}>
        {isEditMode ? 'Charakter bearbeiten' : 'Neuen Charakter anlegen'}
      </h2>
      
      <div className={styles.canvasContainer}>
        <Canvas shadows camera={{ position: [0, 1.5, 5], fov: 45 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1.5} castShadow />
          <RetroCharacter config={configString} color={playerColor} />
          <ContactShadows position={[0, -0.1, 0]} opacity={0.5} scale={5} blur={2} />
          <OrbitControls enableZoom={false} enablePan={false} />
        </Canvas>
      </div>

      <div className={styles.controlsWrapper}>
        <input 
          className={appStyles.input} 
          placeholder="Spielername" 
          value={playerName} 
          onChange={e => setPlayerName(e.target.value)} 
        />
        
        <div className={styles.buttonRow}>
          <button 
            className={`${styles.toggleBtn} ${charConfig.headShape === 'box' ? styles.toggleBtnActive : styles.toggleBtnInactive}`} 
            onClick={() => toggleProperty('headShape', 'box')}
          >Eckiger Kopf</button>
          
          <button 
            className={`${styles.toggleBtn} ${charConfig.headShape === 'cylinder' ? styles.toggleBtnActive : styles.toggleBtnInactive}`} 
            onClick={() => toggleProperty('headShape', 'cylinder')}
          >Runder Kopf</button>
        </div>

        <div className={styles.buttonRow}>
          <button 
            className={`${styles.toggleBtn} ${charConfig.hasAntenna ? styles.toggleBtnActive : styles.toggleBtnInactive}`} 
            onClick={() => toggleProperty('hasAntenna', !charConfig.hasAntenna)}
          >Antenne</button>
          
          <button 
            className={`${styles.toggleBtn} ${charConfig.hasGlasses ? styles.toggleBtnActive : styles.toggleBtnInactive}`} 
            onClick={() => toggleProperty('hasGlasses', !charConfig.hasGlasses)}
          >Sonnenbrille</button>
        </div>

        <div className={styles.colorRow}>
          <input 
            className={`${appStyles.input} ${styles.colorInput}`} 
            type="color" 
            value={playerColor} 
            onChange={e => setPlayerColor(e.target.value)} 
          />
          <button className={`${appStyles.button} ${styles.randomColorBtn}`} onClick={handleRandomizeColor}>
            Farbe würfeln
          </button>
        </div>
      </div>

      <button className={appStyles.button} onClick={handleSavePlayer}>
        {isEditMode ? 'Änderungen speichern' : 'Speichern & Anlegen'}
      </button>
    </div>
  );
}