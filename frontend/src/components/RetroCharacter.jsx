import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';

export default function RetroCharacter({ seed, color }) {
  const group = useRef();
  
  const charProps = useMemo(() => {
    // Falls alte Daten ohne Seed in der DB liegen, nutzen wir einen Fallback
    const safeSeed = seed || 'default';
    let hash = 0;
    for (let i = 0; i < safeSeed.length; i++) {
        hash = safeSeed.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return { 
      isSquareHead: hash % 2 === 0,
      hasAntenna: Math.abs(hash) % 3 === 0,
      eyeWidth: 0.1 + (Math.abs(hash) % 10) / 100,
      floatSpeed: 1 + (Math.abs(hash) % 5) / 2
    };
  }, [seed]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    group.current.position.y = Math.sin(t * charProps.floatSpeed) * 0.05; 
  });

  return (
    <group ref={group}>
      {/* Körper */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.8, 1, 0.4]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>

      {/* Kopf */}
      <mesh position={[0, 1.4, 0]} castShadow>
        {charProps.isSquareHead ? (
          <boxGeometry args={[0.6, 0.6, 0.6]} />
        ) : (
          <cylinderGeometry args={[0.3, 0.3, 0.6, 8]} />
        )}
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>

      {/* Antenne */}
      {charProps.hasAntenna && (
        <mesh position={[0, 1.8, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.4, 4]} />
          <meshStandardMaterial color="#fff" />
        </mesh>
      )}

      {/* Augen */}
      <mesh position={[-0.15, 1.45, 0.31]}>
        <boxGeometry args={[charProps.eyeWidth, 0.1, 0.1]} />
        <meshStandardMaterial color="black" />
      </mesh>
      <mesh position={[0.15, 1.45, 0.31]}>
        <boxGeometry args={[charProps.eyeWidth, 0.1, 0.1]} />
        <meshStandardMaterial color="black" />
      </mesh>
    </group>
  );
}