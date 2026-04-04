// src/components/CharacterCreator.jsx

import { useState } from 'react';
import { api } from '../services/api';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import RetroCharacter from './RetroCharacter';
import styles from '../App.module.css';

const generateRandomSeed = () => Math.random().toString(36).substring(2, 9);
const generateRandomColor = () => '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');

export default function CharacterCreator({ onSuccess, initialPlayer = null }) {
  // Wenn initialPlayer existiert, lade seine Daten, ansonsten generiere neue
  const [playerName, setPlayerName] = useState(initialPlayer ? initialPlayer.name : '');
  const [playerColor, setPlayerColor] = useState(initialPlayer ? initialPlayer.avatarColor : generateRandomColor());
  const [avatarSeed, setAvatarSeed] = useState(initialPlayer && initialPlayer.avatarConfig ? initialPlayer.avatarConfig : generateRandomSeed());

  const isEditMode = !!initialPlayer;

  const handleRandomize = () => {
    setAvatarSeed(generateRandomSeed());
    setPlayerColor(generateRandomColor());
  };

  const handleSavePlayer = () => {
    if (!playerName.trim()) return;
    
    const payload = { 
      name: playerName, 
      avatarColor: playerColor,
      avatarConfig: avatarSeed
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
    <div>
      <h2 className={styles.panelTitle}>
        {isEditMode ? 'Charakter bearbeiten' : 'Neuen Charakter anlegen'}
      </h2>
      
      <div style={{ height: '250px', background: '#050508', borderRadius: '8px', marginBottom: '1rem', border: `1px solid #333`, cursor: 'grab' }}>
        <Canvas shadows camera={{ position: [0, 1.5, 4], fov: 45 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1.5} castShadow />
          <RetroCharacter seed={avatarSeed} color={playerColor} />
          <ContactShadows position={[0, -0.1, 0]} opacity={0.5} scale={5} blur={2} />
          <OrbitControls enableZoom={false} enablePan={false} />
        </Canvas>
      </div>

      <div className={styles.inputGroup}>
        <input 
          className={styles.input} 
          placeholder="Spielername" 
          value={playerName} 
          onChange={e => setPlayerName(e.target.value)} 
        />
        <div style={{ display: 'flex', gap: '10px' }}>
          <input 
            className={styles.input} 
            type="color" 
            value={playerColor} 
            onChange={e => setPlayerColor(e.target.value)} 
            style={{flex: 1, padding: '4px', height: '45px'}}
          />
          <button className={styles.button} onClick={handleRandomize} style={{flex: 3, height: '45px'}}>
            🎲 Randomize
          </button>
        </div>
      </div>
      <button className={styles.button} onClick={handleSavePlayer}>
        {isEditMode ? 'Änderungen speichern' : 'Speichern & Anlegen'}
      </button>
    </div>
  );
}