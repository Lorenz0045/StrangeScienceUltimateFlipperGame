import { useState, useEffect, useRef, useMemo } from 'react';
import { api } from '../services/api';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Text } from '@react-three/drei';
import * as THREE from 'three';
import RetroCharacter from '../components/RetroCharacter';
import CharacterCreator from '../components/CharacterCreator';
import Modal from '../components/Modal';
import styles from '../App.module.css';

function InteractiveAvatar({ player, allPlayersRef, onEdit }) {
  const group = useRef();
  const [isDragged, setIsDragged] = useState(false);

  const state = useRef({
    pos: new THREE.Vector3((Math.random() - 0.5) * 6, 0, (Math.random() - 0.5) * 6), // Engerer Start-Radius
    target: new THREE.Vector3(),
    waitTimer: 0,
    speed: 0.02 + Math.random() * 0.02
  });

  const pickNewTarget = () => {
    // Grenze auf 6x6 setzen, damit sie immer sicher im Bild bleiben
    state.current.target.set((Math.random() - 0.5) * 6, 0, (Math.random() - 0.5) * 6);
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
      
      allPlayersRef.current.forEach(otherGroup => {
        if (otherGroup !== group.current && otherGroup !== null) {
          const dist = group.current.position.distanceTo(otherGroup.position);
          if (dist < 1.2) { 
            const pushDir = group.current.position.clone().sub(otherGroup.position).normalize();
            s.pos.add(pushDir.multiplyScalar(0.05)); 
            
            // Verhindern, dass sie sich durch Kollision aus der Welt schieben
            s.pos.x = THREE.MathUtils.clamp(s.pos.x, -4, 4);
            s.pos.z = THREE.MathUtils.clamp(s.pos.z, -4, 4);
            
            pickNewTarget(); 
          }
        }
      });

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
      // Begrenze auch das Drag & Drop auf die innere Plattform
      group.current.position.x = THREE.MathUtils.clamp(e.point.x, -5, 5);
      group.current.position.z = THREE.MathUtils.clamp(e.point.z, -5, 5);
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
          onEdit(player); 
        }
      }}
    >
      {/* Wir übergeben avatarConfig (JSON String) als config Prop */}
      <RetroCharacter config={player.avatarConfig} color={player.avatarColor} />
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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null); 
  
  const allPlayersRef = useRef([]); 

  const loadPlayers = () => {
    api.getPlayers().then(setPlayers).catch(console.error);
  };

  useEffect(() => {
    loadPlayers();
  }, []);

  const openCreateModal = () => {
    setEditingPlayer(null); 
    setIsModalOpen(true);
  };

  const openEditModal = (player) => {
    setEditingPlayer(player); 
    setIsModalOpen(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ color: 'var(--color-neon-blue)', margin: 0 }}>Hall of Fame (Plaza)</h2>
        <button className={styles.button} style={{ width: 'auto' }} onClick={openCreateModal}>
          + Neuer Charakter
        </button>
      </div>
      
      <p style={{ margin: 0, color: '#aaa', fontSize: '0.9rem' }}>
        Klicke und ziehe Charaktere zum Aufheben. Klicke auf sie, um sie im 3D-Editor anzupassen!
      </p>

      {/* Responsiver Container, nutzt den verfügbaren Platz (vh) */}
      <div style={{ 
        flexGrow: 1, 
        minHeight: '60vh', 
        background: '#050508', 
        border: '1px solid var(--color-neon-blue)', 
        borderRadius: '12px', 
        overflow: 'hidden' 
      }}>
        {/* Angepasstes Field of View (fov: 35) und etwas höher positionierte Kamera für besseren Überblick */}
        <Canvas shadows camera={{ position: [0, 10, 14], fov: 35 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
          
          <DragPlane /> 

          {players.map(p => (
            <InteractiveAvatar 
              key={p.id} 
              player={p} 
              allPlayersRef={allPlayersRef} 
              onEdit={openEditModal} 
            />
          ))}
          
          {/* Das Grid stellt jetzt visuell die Grenze dar */}
          <gridHelper args={[12, 12, '#00d2ff', '#222']} position={[0, -0.01, 0]} />
          <ContactShadows position={[0, -0.05, 0]} opacity={0.5} scale={25} blur={2} />
        </Canvas>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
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