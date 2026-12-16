import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { statusColorHex, type ShelfStatus } from '../../types/coffee';

interface StatusBeaconProps {
  status: ShelfStatus;
  position: [number, number, number];
}

export function StatusBeacon({ status, position }: StatusBeaconProps) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const color = statusColorHex(status);

  useFrame(({ clock }) => {
    if (!matRef.current) return;
    if (status === 'expired') {
      matRef.current.emissiveIntensity = 0.55 + Math.sin(clock.elapsedTime * 4.5) * 0.4;
    } else if (status === 'check_soon') {
      matRef.current.emissiveIntensity = 0.45 + Math.sin(clock.elapsedTime * 2.4) * 0.25;
    } else {
      matRef.current.emissiveIntensity = 0.35;
    }
  });

  return (
    <group position={position}>
      {/* Cute rounded cream pill bezel */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.022, 0.22, 6, 12]} />
        <meshStandardMaterial color="#fffaf2" roughness={0.45} />
      </mesh>
      {/* Soft status jewel dot */}
      <mesh position={[0, 0, 0.016]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.014, 0.16, 6, 12]} />
        <meshStandardMaterial
          ref={matRef}
          color={color}
          emissive={color}
          emissiveIntensity={0.4}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}
