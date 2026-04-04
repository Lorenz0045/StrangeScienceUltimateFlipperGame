import { useState, useEffect, useRef, useMemo } from 'react';
import { api } from '../services/api';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Text } from '@react-three/drei';
import * as THREE from 'three';
import RetroCharacter from '../components/RetroCharacter';
import CharacterCreator from '../components/CharacterCreator';
import appStyles from '../App.module.css';
import styles from './CharactersPage.module.css';

function InteractiveAvatar({ player, allPlayersRef, onEdit }) {
  const group = useRef();
  const [isDragged, setIsDragged] = useState(false);

  const floorPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);

  const state = useRef({
    pos: new THREE.Vector3((Math.random() - 0.5) * 18, 0, (Math.random() - 0.5) * 18), 
    target: new THREE.Vector3(),
    waitTimer: 0,
    speed: 0.02 + Math.random() * 0.02
  });

  const pickNewTarget = () => {
    state.current.target.set((Math.random() - 0.5) * 18, 0, (Math.random() - 0.5) * 18);
    state.current.waitTimer = Math.random() * 2; 
  };

  useMemo(() => pickNewTarget(), []);

  useFrame((rootState, delta) => {
    if (!group.current) return;

    if (isDragged) {
      rootState.raycaster.setFromCamera(rootState.pointer, rootState.camera);
      const intersectPoint = new THREE.Vector3();
      const intersects = rootState.raycaster.ray.intersectPlane(floorPlane, intersectPoint);

      if (intersects) {
        const targetX = THREE.MathUtils.clamp(intersectPoint.x, -11, 11);
        const targetZ = THREE.MathUtils.clamp(intersectPoint.z, -11, 11);
        
        group.current.position.x = THREE.MathUtils.lerp(group.current.position.x, targetX, 0.2);
        group.current.position.z = THREE.MathUtils.lerp(group.current.position.z, targetZ, 0.2);
      }

      const t = rootState.clock.getElapsedTime();
      group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, 2.5, 0.2);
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
            s.pos.x = THREE.MathUtils.clamp(s.pos.x, -10, 10);
            s.pos.z = THREE.MathUtils.clamp(s.pos.z, -10, 10);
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
    pickNewTarget(); 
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

export default function CharactersPage() {
  const [players, setPlayers] = useState([]);
  
  // Sidebar States
  const [sidebarMode, setSidebarMode] = useState('HIDDEN'); // 'HIDDEN', 'LIST', 'EDIT', 'CREATE'
  const [editingPlayer, setEditingPlayer] = useState(null); 
  const [searchQuery, setSearchQuery] = useState('');
  
  const allPlayersRef = useRef([]); 

  const loadPlayers = () => {
    api.getPlayers().then(setPlayers).catch(console.error);
  };

  useEffect(() => {
    loadPlayers();
  }, []);

  const openCreateMode = () => {
    setEditingPlayer(null); 
    setSidebarMode('CREATE');
  };

  const openEditMode = (player) => {
    setEditingPlayer(player); 
    setSidebarMode('EDIT');
  };

  const closeSidebar = () => {
    setSidebarMode('HIDDEN');
    setEditingPlayer(null);
  };

  const toggleSidebarList = () => {
    if (sidebarMode === 'HIDDEN') setSidebarMode('LIST');
    else closeSidebar();
  };

  const filteredPlayers = players.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={styles.pageWrapper}>
      
      <div className={styles.headerRow}>
        <div className={styles.headerLeft}>
          <button className={styles.iconBtn} onClick={toggleSidebarList} title="Charaktere anzeigen">
            ☰
          </button>
          <div>
            <h2 className={styles.title}>Hall of Fame (Plaza)</h2>
            <p className={styles.hint}>Klicke einen Charakter an oder ziehe ihn herum!</p>
          </div>
        </div>
        
        <button className={appStyles.button} style={{ width: 'auto' }} onClick={openCreateMode}>
          + Neuer Charakter
        </button>
      </div>

      <div className={styles.canvasContainer}>
        <div className={`${styles.sidebar} ${sidebarMode !== 'HIDDEN' ? styles.sidebarOpen : ''}`}>
          
          {/* State 1: Liste & Suche */}
          {sidebarMode === 'LIST' && (
            <>
              <div className={styles.sidebarHeader}>
                <h3 className={styles.sidebarTitle}>Charakter-Liste</h3>
                <button className={styles.closeSidebarBtn} onClick={closeSidebar}>&times;</button>
              </div>
              
              <input 
                type="text" 
                className={styles.searchBar} 
                placeholder="🔍 Spieler suchen..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              <div className={styles.charList}>
                {filteredPlayers.length === 0 && <p style={{color: '#888', textAlign: 'center', marginTop: '1rem'}}>Keine Charaktere gefunden.</p>}
                {filteredPlayers.map(p => (
                  <div key={p.id} className={styles.charListItem} onClick={() => openEditMode(p)}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className={appStyles.colorIndicator} style={{backgroundColor: p.avatarColor}}></span>
                      <strong style={{color: '#fff'}}>{p.name}</strong>
                    </div>
                    <span style={{color: '#555'}}>✎</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* State 2: Editor (Create / Edit) */}
          {(sidebarMode === 'EDIT' || sidebarMode === 'CREATE') && (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <button className={styles.backBtn} onClick={() => setSidebarMode('LIST')}>
                ← Zurück zur Liste
              </button>
              
              <CharacterCreator 
                key={editingPlayer ? editingPlayer.id : 'new'} 
                initialPlayer={editingPlayer} 
                onSuccess={() => {
                  setSidebarMode('HIDDEN'); 
                  loadPlayers(); 
                }} 
              />
            </div>
          )}
        </div>

        <Canvas shadows camera={{ position: [0, 14, 20], fov: 40 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
          
          {players.map(p => (
            <InteractiveAvatar 
              key={p.id} 
              player={p} 
              allPlayersRef={allPlayersRef} 
              onEdit={openEditMode} 
            />
          ))}
          
          <gridHelper args={[24, 24, '#00d2ff', '#222']} position={[0, -0.01, 0]} />
          <ContactShadows position={[0, -0.05, 0]} opacity={0.5} scale={40} blur={2} />
        </Canvas>
      </div>

    </div>
  );
}