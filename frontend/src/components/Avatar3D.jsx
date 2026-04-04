// src/components/Avatar3D.jsx

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { useRef, useMemo } from 'react';

// Das ist unser generativer Retro-Charakter
function RetroCharacter({ seed, color }) {
  const group = useRef();
  
  // Basierend auf dem Seed berechnen wir deterministisch das Aussehen
  const charProps = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return { 
      isSquareHead: hash % 2 === 0,
      hasAntenna: Math.abs(hash) % 3 === 0,
      eyeWidth: 0.1 + (Math.abs(hash) % 10) / 100,
      floatSpeed: 1 + (Math.abs(hash) % 5) / 2
    };
  }, [seed]);

  // Simple Idle-Animation (schweben und leicht drehen)
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    group.current.rotation.y = Math.sin(t / 2) * 0.2; 
    group.current.position.y = Math.sin(t * charProps.floatSpeed) * 0.05; 
  });

  return (
    <group ref={group}>
      {/* Körper (Block) */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.8, 1, 0.4]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>

      {/* Kopf (Entweder Block oder Zylinder je nach Seed) */}
      <mesh position={[0, 1.4, 0]} castShadow>
        {charProps.isSquareHead ? (
          <boxGeometry args={[0.6, 0.6, 0.6]} />
        ) : (
          <cylinderGeometry args={[0.3, 0.3, 0.6, 8]} /> // 8 Segmente = cooler PS1 Look
        )}
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>

      {/* Antenne (Optional) */}
      {charProps.hasAntenna && (
        <mesh position={[0, 1.8, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.4, 4]} />
          <meshStandardMaterial color="#fff" />
        </mesh>
      )}

      {/* Linkes Auge */}
      <mesh position={[-0.15, 1.45, 0.31]}>
        <boxGeometry args={[charProps.eyeWidth, 0.1, 0.1]} />
        <meshStandardMaterial color="black" />
      </mesh>

      {/* Rechtes Auge */}
      <mesh position={[0.15, 1.45, 0.31]}>
        <boxGeometry args={[charProps.eyeWidth, 0.1, 0.1]} />
        <meshStandardMaterial color="black" />
      </mesh>
    </group>
  );
}

// Die eigentliche Canvas-Komponente, die wir importieren
export default function Avatar3D({ seed, color }) {
  return (
    <Canvas shadows camera={{ position: [0, 1.5, 4], fov: 45 }}>
      {/* Retro Beleuchtung */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={1.5} castShadow />
      <pointLight position={[-5, 2, -5]} intensity={0.5} color="#00d2ff" />
      
      {/* Unser generierter Charakter */}
      <RetroCharacter seed={seed} color={color} />
      
      {/* Cooler weicher Schatten am Boden */}
      <ContactShadows position={[0, -0.1, 0]} opacity={0.5} scale={5} blur={2} far={2} />
      
      {/* Kamera-Steuerung (Zoom deaktiviert, damit es UI-freundlich bleibt) */}
      <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2} minPolarAngle={Math.PI / 3} />
    </Canvas>
  );
}