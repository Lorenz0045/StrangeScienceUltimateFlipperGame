import { useState, useEffect, useRef, useMemo } from 'react';
import { api } from '../services/api';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Text } from '@react-three/drei';
import * as THREE from 'three';
import RetroCharacter from '../components/RetroCharacter';
import CharacterCreator from '../components/CharacterCreator';
import Modal from '../components/Modal';
import appStyles from '../App.module.css';
import styles from './CharactersPage.module.css';

function InteractiveAvatar({ player, allPlayersRef, onEdit }) {
  const group = useRef();
  const [isDragged, setIsDragged] = useState(false);

  // Der Radius wurde leicht erhöht, da der Platz nun deutlich größer ist
  const state = useRef({
    pos: new THREE.Vector3((Math.random() - 0.5) * 8, 0, (Math.random() - 0.5) * 8), 
    target: new THREE.Vector3(),
    waitTimer: 0,
    speed: 0.02 + Math.random() * 0.02
  });

  const pickNewTarget = () => {
    state.current.target.set((Math.random() - 0.5) * 8, 0, (Math.random() - 0.5) * 8);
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
            
            s.pos.x = THREE.MathUtils.clamp(s.pos.x, -5, 5);
            s.pos.z = THREE.MathUtils.clamp(s.pos.z, -5, 5);
            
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
      group.current.position.x = THREE.MathUtils.clamp(e.point.x, -6, 6);
      group.current.position.z = THREE.MathUtils.clamp(e.point.z, -6, 6);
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
    <div className={styles.pageWrapper}>
      <div className={styles.headerRow}>
        <h2 className={styles.title}>Hall of Fame (Plaza)</h2>
        <button className={appStyles.button} onClick={openCreateModal}>
          + Neuer Charakter
        </button>
      </div>
      
      <p className={styles.hint}>
        Klicke und ziehe Charaktere zum Aufheben. Klicke auf sie, um sie im 3D-Editor anzupassen!
      </p>

      <div className={styles.canvasContainer}>
        {/* Durch das neue Flex-Design füllt der Canvas nun den ganzen Rest des Bildschirms aus! */}
        <Canvas shadows camera={{ position: [0, 12, 16], fov: 35 }}>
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
          
          {/* Größeres Grid passend zum neuen Platz */}
          <gridHelper args={[16, 16, '#00d2ff', '#222']} position={[0, -0.01, 0]} />
          <ContactShadows position={[0, -0.05, 0]} opacity={0.5} scale={30} blur={2} />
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