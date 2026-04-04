import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';

export default function RetroCharacter({ config, color }) {
  const group = useRef();
  
  // Parst die JSON-Config oder setzt Fallbacks, falls noch alte Seed-Strings in der DB sind
  const charProps = useMemo(() => {
    try {
      const parsed = JSON.parse(config);
      return {
        headShape: parsed.headShape || 'box',
        hasAntenna: !!parsed.hasAntenna,
        hasGlasses: !!parsed.hasGlasses,
        floatSpeed: parsed.floatSpeed || 1.5
      };
    } catch (e) {
      // Fallback für alte Daten
      return { headShape: 'box', hasAntenna: true, hasGlasses: false, floatSpeed: 1.5 };
    }
  }, [config]);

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
        {charProps.headShape === 'box' ? (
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

      {/* Augen oder Sonnenbrille */}
      {charProps.hasGlasses ? (
        <group position={[0, 1.45, 0.31]}>
          {/* Cool Retro Sunglasses */}
          <mesh position={[-0.15, 0, 0]}>
            <boxGeometry args={[0.25, 0.15, 0.1]} />
            <meshStandardMaterial color="#111" />
          </mesh>
          <mesh position={[0.15, 0, 0]}>
            <boxGeometry args={[0.25, 0.15, 0.1]} />
            <meshStandardMaterial color="#111" />
          </mesh>
          {/* Brillensteg */}
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[0.1, 0.05, 0.05]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        </group>
      ) : (
        <group position={[0, 1.45, 0.31]}>
          {/* Normale Augen */}
          <mesh position={[-0.15, 0, 0]}>
            <boxGeometry args={[0.1, 0.1, 0.1]} />
            <meshStandardMaterial color="black" />
          </mesh>
          <mesh position={[0.15, 0, 0]}>
            <boxGeometry args={[0.1, 0.1, 0.1]} />
            <meshStandardMaterial color="black" />
          </mesh>
        </group>
      )}
    </group>
  );
}