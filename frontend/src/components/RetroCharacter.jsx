// src/components/RetroCharacter.jsx

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';

export default function RetroCharacter({ config, color, emotion = 'neutral', isCheering = false, position = [0, 0, 0] }) {
  const innerGroup = useRef();
  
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
      return { headShape: 'box', hasAntenna: true, hasGlasses: false, floatSpeed: 1.5 };
    }
  }, [config]);

  // Mund-Konfiguration je nach Emotion
  const mouthRotation = emotion === 'sad' ? [0, 0, 0] : [0, 0, Math.PI]; // Halber Torus umgedreht für Lächeln
  const mouthPos = emotion === 'sad' ? [0, 1.35, 0.32] : [0, 1.4, 0.32]; 

  useFrame((state) => {
    if (!innerGroup.current) return;
    const t = state.clock.getElapsedTime();
    
    if (isCheering) {
      // Jubel-Animation (schnelles Auf- und Abspringen + Drehen)
      innerGroup.current.position.y = Math.abs(Math.sin(t * 8)) * 0.4;
      innerGroup.current.rotation.y = t * 2;
    } else {
      // Normales Schweben
      innerGroup.current.position.y = Math.sin(t * charProps.floatSpeed) * 0.05; 
      innerGroup.current.rotation.y = 0; // Zurücksetzen, falls er vorher gejubelt hat
    }
  });

  return (
    
    <group position={position}>
      {/* Äußere Group für die statische Positionierung auf dem Treppchen */}
      {/* Innere Group für die Animation (damit position.y nicht überschrieben wird) */}
      <group ref={innerGroup}>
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

        {/* Mund */}
        {emotion === 'neutral' ? (
           <mesh position={[0, 1.35, 0.32]}>
               <boxGeometry args={[0.15, 0.02, 0.02]} />
               <meshStandardMaterial color="black" />
           </mesh>
        ) : (
           <mesh position={mouthPos} rotation={mouthRotation}>
               <torusGeometry args={[0.08, 0.015, 8, 16, Math.PI]} />
               <meshStandardMaterial color="black" />
           </mesh>
        )}

        {/* Antenne */}
        {charProps.hasAntenna && (
          <mesh position={[0, 1.8, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.4, 4]} />
            <meshStandardMaterial color="#fff" />
          </mesh>
        )}

        {/* Brille oder Augen */}
        {charProps.hasGlasses ? (
          <group position={[0, 1.48, 0.31]}>
            <mesh position={[-0.15, 0, 0]}><boxGeometry args={[0.25, 0.15, 0.1]} /><meshStandardMaterial color="#111" /></mesh>
            <mesh position={[0.15, 0, 0]}><boxGeometry args={[0.25, 0.15, 0.1]} /><meshStandardMaterial color="#111" /></mesh>
            <mesh position={[0, 0.05, 0]}><boxGeometry args={[0.1, 0.05, 0.05]} /><meshStandardMaterial color="#111" /></mesh>
          </group>
        ) : (
          <group position={[0, 1.48, 0.31]}>
            <mesh position={[-0.15, 0, 0]}><boxGeometry args={[0.1, 0.1, 0.1]} /><meshStandardMaterial color="black" /></mesh>
            <mesh position={[0.15, 0, 0]}><boxGeometry args={[0.1, 0.1, 0.1]} /><meshStandardMaterial color="black" /></mesh>
          </group>
        )}
      </group>
    </group>
  );
}