import { Canvas, useFrame } from '@react-three/fiber';
import { useRef, useMemo } from 'react';
import * as THREE from 'three';

function Pill({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const speed = useMemo(() => Math.random() * 0.5 + 0.3, []);
  const rotationSpeed = useMemo(() => Math.random() * 0.02 + 0.01, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    
    // Float up and down
    meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * speed) * 2;
    
    // Rotate
    meshRef.current.rotation.x += rotationSpeed;
    meshRef.current.rotation.y += rotationSpeed * 0.5;
  });

  return (
    <group ref={meshRef} position={position}>
      {/* Pill capsule shape */}
      <mesh>
        <capsuleGeometry args={[0.3, 0.8, 4, 8]} />
        <meshStandardMaterial
          color="#FF69B4"
          emissive="#FF1493"
          emissiveIntensity={0.5}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

function PillField() {
  const pillPositions = useMemo(() => {
    const positions: [number, number, number][] = [];
    for (let i = 0; i < 30; i++) {
      positions.push([
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20,
      ]);
    }
    return positions;
  }, []);

  return (
    <>
      {pillPositions.map((pos, i) => (
        <Pill key={i} position={pos} />
      ))}
    </>
  );
}

export default function FloatingPills() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      <Canvas
        camera={{ position: [0, 0, 15], fov: 75 }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#FF69B4" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#00FFFF" />
        <PillField />
      </Canvas>
    </div>
  );
}
