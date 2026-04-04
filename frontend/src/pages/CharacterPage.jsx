// src/pages/CharactersPage.jsx

import { useState, useEffect, useRef, useMemo } from 'react';
import { api } from '../services/api';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Text } from '@react-three/drei';
import * as THREE from 'three';
import RetroCharacter from '../components/RetroCharacter';
import CharacterCreator from '../components/CharacterCreator';
import Modal from '../components/Modal';
import styles from '../App.module.css';

// Interaktiver Avatar, der kollidiert und via Drag & Drop verschoben werden kann
function InteractiveAvatar({ player, allPlayersRef, onEdit }) {
  const group = useRef();
  const [isDragged, setIsDragged] = useState(false);

  const state = useRef({
    pos: new THREE.Vector3((Math.random() - 0.5) * 8, 0, (Math.random() - 0.5) * 8),
    target: new THREE.Vector3(),
    waitTimer: 0,
    speed: 0.02 + Math.random() * 0.02
  });

  const pickNewTarget = () => {
    state.current.target.set((Math.random() - 0.5) * 10, 0, (Math.random() - 0.5) * 10);
    state.current.waitTimer = Math.random() * 2; 
  };

  useMemo(() => pickNewTarget(), []);

  useFrame((rootState, delta) => {
    if (!group.current) return;

    if (isDragged) {
      const t = rootState.clock.getElapsedTime();
      group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, 2, 0.2);
      group.current.rotation.z = Math.sin(t * 20) * 0.1; 
      group.current.rotation.x = Math.sin(t * 15) * 0.1;
      
      state.current.pos.x = group.current.position.x;
      state.current.pos.z = group.current.position.z;
    } else {
      group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, 0, 0.2); 
      group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, 0, 0.2);
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0, 0.2);

      const s = state.current;
      
      // Kollision
      allPlayersRef.current.forEach(otherGroup => {
        if (otherGroup !== group.current && otherGroup !== null) {
          const dist = group.current.position.distanceTo(otherGroup.position);
          if (dist < 1.2) { 
            const pushDir = group.current.position.clone().sub(otherGroup.position).normalize();
            s.pos.add(pushDir.multiplyScalar(0.05)); 
            pickNewTarget(); 
          }
        }
      });

      // Laufen
      if (s.waitTimer > 0) {
        s.waitTimer -= delta;
      } else {
        const dir = s.target.clone().sub(s.pos);
        if (dir.length() < 0.1) {
          pickNewTarget();
        } else {
          dir.normalize().multiplyScalar(s.speed);
          s.pos.add(dir);
          const targetRotation = Math.atan2(dir.x, dir.z);
          group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, targetRotation, 0.1);
        }
      }

      group.current.position.x = s.pos.x;
      group.current.position.z = s.pos.z;
    }
  });

  const handlePointerDown = (e) => {
    e.stopPropagation();
    setIsDragged(true);
    e.target.setPointerCapture(e.pointerId);
  };

  const handlePointerUp = (e) => {
    e.stopPropagation();
    setIsDragged(false);
    e.target.releasePointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (isDragged) {
      e.stopPropagation();
      group.current.position.x = e.point.x;
      group.current.position.z = e.point.z;
    }
  };

  return (
    <group 
      ref={(el) => {
        group.current = el;
        if (el) {
          const idx = allPlayersRef.current.findIndex(g => g?.userData?.id === player.id);
          if (idx === -1) allPlayersRef.current.push(el);
          else allPlayersRef.current[idx] = el;
          el.userData = { id: player.id };
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
      onClick={(e) => {
        if (!isDragged) {
          e.stopPropagation();
          onEdit(player); // Öffne den Modal-Editor für diesen Spieler!
        }
      }}
    >
      <RetroCharacter seed={player.avatarConfig} color={player.avatarColor} />
      <Text position={[0, 2.2, 0]} fontSize={0.25} color="white" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000">
        {player.name}
      </Text>
    </group>
  );
}

function DragPlane() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} visible={false}>
      <planeGeometry args={[100, 100]} />
      <meshBasicMaterial />
    </mesh>
  );
}

export default function CharactersPage() {
  const [players, setPlayers] = useState([]);
  
  // States für das Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null); // Speichert den anzupassenden Spieler
  
  const allPlayersRef = useRef([]); 

  const loadPlayers = () => {
    api.getPlayers().then(setPlayers).catch(console.error);
  };

  useEffect(() => {
    loadPlayers();
  }, []);

  const openCreateModal = () => {
    setEditingPlayer(null); // Keiner ausgewählt = Neu anlegen
    setIsModalOpen(true);
  };

  const openEditModal = (player) => {
    setEditingPlayer(player); // Gewählter Spieler = Bearbeiten
    setIsModalOpen(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ color: 'var(--color-neon-blue)', margin: 0 }}>Hall of Fame (Plaza)</h2>
        <button className={styles.button} style={{ width: 'auto' }} onClick={openCreateModal}>
          + Neuer Charakter
        </button>
      </div>
      
      <p style={{ margin: 0, color: '#aaa', fontSize: '0.9rem' }}>
        Klicke und ziehe Charaktere zum Aufheben. Klicke auf sie, um sie im 3D-Editor anzupassen!
      </p>

      <div style={{ height: '65vh', background: '#050508', border: '1px solid var(--color-neon-blue)', borderRadius: '12px', overflow: 'hidden' }}>
        <Canvas shadows camera={{ position: [0, 8, 12], fov: 40 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
          
          <DragPlane /> 

          {players.map(p => (
            <InteractiveAvatar 
              key={p.id} 
              player={p} 
              allPlayersRef={allPlayersRef} 
              onEdit={openEditModal} // Übergibt die Funktion
            />
          ))}
          
          <gridHelper args={[20, 20, '#00d2ff', '#222']} position={[0, -0.01, 0]} />
          <ContactShadows position={[0, -0.05, 0]} opacity={0.5} scale={25} blur={2} />
        </Canvas>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        {/* Wir übergeben initialPlayer. Der Key zwingt React, die Komponente bei jedem neuen Edit neu zu rendern (frische States!) */}
        <CharacterCreator 
          key={editingPlayer ? editingPlayer.id : 'new'} 
          initialPlayer={editingPlayer} 
          onSuccess={() => {
            setIsModalOpen(false);
            loadPlayers(); 
          }} 
        />
      </Modal>
    </div>
  );
}