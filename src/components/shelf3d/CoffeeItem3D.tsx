import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  computeShelfLife,
  statusColorHex,
  statusLabel,
  type CoffeeProduct,
} from '../../types/coffee';
import { getSlotPosition, SHELF_DEPTH } from './ShelfRack';
import { StatusBeacon } from './StatusBeacon';

interface CoffeeItem3DProps {
  product: CoffeeProduct;
  shelfOffsetX: number;
  isSelected: boolean;
  isDimmed: boolean;
  onSelect: (product: CoffeeProduct) => void;
}

interface CutePalette {
  body: string;
  accent: string;
  secondary: string;
  lid: string;
}

/** Fallback soft-matte cafe palettes if no custom color is chosen */
const CUTE_PALETTES: CutePalette[] = [
  { body: '#6b3e26', accent: '#d89a5b', secondary: '#f5e6d3', lid: '#383432' },
  { body: '#d8a46f', accent: '#f3dfb9', secondary: '#b8834d', lid: '#353230' },
  { body: '#8fb996', accent: '#f6ead7', secondary: '#5f8a67', lid: '#fff9f0' },
  { body: '#e8a598', accent: '#fff4eb', secondary: '#c97868', lid: '#fdf6ee' },
  { body: '#8ab4d4', accent: '#f9edd9', secondary: '#5e88a8', lid: '#fffaf2' },
  { body: '#d98a5f', accent: '#fae8d4', secondary: '#a85f39', lid: '#3d3430' },
  { body: '#b59ec9', accent: '#fcf4e8', secondary: '#866f9c', lid: '#fffaf2' },
  { body: '#8e6b54', accent: '#e7c8a9', secondary: '#6b4d3b', lid: '#363230' },
];

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Builds a harmonious soft-matte clay palette from any user-picked hex color.
 */
function buildPalette(customHex: string | undefined, fallbackKey: string): CutePalette {
  const clean = (customHex || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) {
    const base = new THREE.Color(clean);
    const hsl = { h: 0, s: 0, l: 0 };
    base.getHSL(hsl);

    // Lighter warm tint for sleeve / ribbon / band
    const accent = new THREE.Color().setHSL(
      hsl.h,
      Math.max(0.12, hsl.s * 0.72),
      Math.min(0.92, hsl.l < 0.45 ? hsl.l + 0.34 : hsl.l + 0.18)
    );
    // Slightly richer/deeper shade for secondary details
    const secondary = new THREE.Color().setHSL(
      hsl.h,
      Math.min(0.85, hsl.s * 1.05),
      Math.max(0.18, hsl.l - 0.14)
    );
    // Soft matte espresso/charcoal lid for warm tones, cream for very dark tones
    const lid = hsl.l < 0.28 ? '#f5eadb' : '#353230';

    return {
      body: clean,
      accent: `#${accent.getHexString()}`,
      secondary: `#${secondary.getHexString()}`,
      lid,
    };
  }

  return CUTE_PALETTES[hashString(fallbackKey) % CUTE_PALETTES.length];
}

export function CoffeeItem3D({
  product,
  shelfOffsetX,
  isSelected,
  isDimmed,
  onSelect,
}: CoffeeItem3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const palette = useMemo(
    () => buildPalette(product.color, product.id || product.product_name),
    [product.color, product.id, product.product_name]
  );

  const metrics = useMemo(
    () => computeShelfLife(product.shelf_date, product.shelf_life_days),
    [product.shelf_date, product.shelf_life_days]
  );

  const [x, y, z] = getSlotPosition(product.shelf_row, product.shelf_slot, shelfOffsetX);
  const statusHex = statusColorHex(metrics.status);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const bob = isSelected ? Math.sin(clock.elapsedTime * 3.2) * 0.014 : 0;
    const targetY = (isSelected ? 0.06 : hovered ? 0.04 : 0) + bob;
    const targetScale = isSelected ? 1.05 : hovered ? 1.03 : 1;
    const targetRotY = isSelected ? 0.25 : hovered ? 0.12 : 0;

    // Short-circuit when idle and already settled to save mobile CPU/battery
    if (
      !isSelected &&
      !hovered &&
      Math.abs(groupRef.current.position.y) < 0.001 &&
      Math.abs(groupRef.current.scale.x - 1) < 0.001 &&
      Math.abs(groupRef.current.rotation.y) < 0.001
    ) {
      return;
    }

    const step = Math.min(1, delta * 9);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, step);
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, step)
    );
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      Math.min(1, delta * 7)
    );
  });

  const opacity = isDimmed ? 0.28 : 1;
  const transparent = isDimmed;

  return (
    <group position={[x, y, z]}>
      {/* Cute rounded status pill on the front edge of the shelf */}
      <StatusBeacon
        status={metrics.status}
        position={[0, -0.045, SHELF_DEPTH / 2 - z + 0.015]}
      />

      {/* Selection / Hover halo ring on coaster */}
      {(isSelected || hovered) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
          <ringGeometry args={[0.34, 0.4, 36]} />
          <meshBasicMaterial
            color={isSelected ? '#d97706' : statusHex}
            transparent
            opacity={isSelected ? 0.9 : 0.6}
          />
        </mesh>
      )}

      {/* Animated Cute Clay Coffee Object */}
      <group
        ref={groupRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(product);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        {product.packaging_type === 'pouch' && (
          <CutePouchModel palette={palette} opacity={opacity} transparent={transparent} />
        )}
        {product.packaging_type === 'kraft_bag' && (
          <CuteKraftBagModel palette={palette} opacity={opacity} transparent={transparent} />
        )}
        {product.packaging_type === 'zip_pouch' && (
          <CuteZipPouchModel palette={palette} opacity={opacity} transparent={transparent} />
        )}
        {product.packaging_type === 'cup' && (
          <CuteCupModel palette={palette} opacity={opacity} transparent={transparent} />
        )}
        {product.packaging_type === 'mug' && (
          <CuteMugModel palette={palette} opacity={opacity} transparent={transparent} />
        )}
        {product.packaging_type === 'can' && (
          <CuteCanModel palette={palette} opacity={opacity} transparent={transparent} />
        )}
        {product.packaging_type === 'bottle' && (
          <CuteBottleModel palette={palette} opacity={opacity} transparent={transparent} />
        )}
        {product.packaging_type === 'jar' && (
          <CuteJarModel palette={palette} opacity={opacity} transparent={transparent} />
        )}
      </group>

      {/* Light, clean Hover Tooltip */}
      {hovered && !isSelected && (
        <Html position={[0, 1.15, 0]} center distanceFactor={8} zIndexRange={[20, 0]}>
          <div className="pointer-events-none w-52 rounded-2xl border border-amber-900/10 bg-white/95 p-2.5 text-left shadow-xl backdrop-blur-md">
            <div className="flex items-start justify-between gap-2">
              <p className="truncate text-xs font-semibold text-stone-800">
                {product.product_name}
              </p>
              <span
                className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: statusHex }}
              />
            </div>
            <p className="mt-0.5 truncate text-[11px] text-stone-500">
              {product.origin || 'R&D Sample'} · {product.weight}
            </p>
            <div className="mt-2 flex items-center justify-between border-t border-stone-200/80 pt-1.5 text-[10px] font-mono-tech">
              <span className="font-semibold text-amber-700">{product.price || '—'}</span>
              <span className="font-medium" style={{ color: statusHex }}>
                {statusLabel(metrics.status)} · {metrics.formattedElapsed}
              </span>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

interface CuteModelProps {
  palette: CutePalette;
  opacity: number;
  transparent: boolean;
}

/** Sculpted 3D coffee bean emblem (used on pouches, kraft bags, and cups) */
function CoffeeBean({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  color = '#4a2816',
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Left bean half */}
      <mesh position={[-0.011, 0, 0]} scale={[0.42, 1, 0.5]} castShadow>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshStandardMaterial color={color} roughness={0.68} />
      </mesh>
      {/* Right bean half */}
      <mesh position={[0.011, 0, 0]} scale={[0.42, 1, 0.5]} castShadow>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshStandardMaterial color={color} roughness={0.68} />
      </mesh>
      {/* Subtle dark center cleft */}
      <mesh position={[0, 0, 0.014]} scale={[0.12, 0.82, 0.2]}>
        <boxGeometry args={[0.04, 0.08, 0.02]} />
        <meshStandardMaterial color="#241108" roughness={0.9} />
      </mesh>
    </group>
  );
}

/** 1. Bean Window Bag (folded bag with 3D bean window) */
function CutePouchModel({ palette, opacity, transparent }: CuteModelProps) {
  const beans = useMemo(
    () => [
      { pos: [-0.11, 0.25, 0.14] as [number, number, number], rot: [0.1, 0.2, 0.5] as [number, number, number] },
      { pos: [-0.03, 0.27, 0.145] as [number, number, number], rot: [-0.1, 0, -0.3] as [number, number, number] },
      { pos: [0.05, 0.24, 0.14] as [number, number, number], rot: [0.2, -0.1, 0.8] as [number, number, number] },
      { pos: [0.12, 0.27, 0.14] as [number, number, number], rot: [0, 0.2, -0.5] as [number, number, number] },
      { pos: [-0.08, 0.18, 0.145] as [number, number, number], rot: [0.1, -0.1, -0.6] as [number, number, number] },
      { pos: [0.01, 0.19, 0.142] as [number, number, number], rot: [-0.1, 0.1, 0.4] as [number, number, number] },
      { pos: [0.09, 0.18, 0.145] as [number, number, number], rot: [0.15, 0, -0.2] as [number, number, number] },
    ],
    []
  );

  return (
    <group>
      <RoundedBox
        args={[0.56, 0.82, 0.28]}
        radius={0.075}
        smoothness={3}
        position={[0, 0.41, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={palette.body}
          roughness={0.62}
          metalness={0.03}
          opacity={opacity}
          transparent={transparent}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.54, 0.14, 0.2]}
        radius={0.04}
        smoothness={4}
        position={[0, 0.83, -0.01]}
        rotation={[0.08, 0, 0]}
        castShadow
      >
        <meshStandardMaterial
          color={palette.body}
          roughness={0.6}
          opacity={opacity}
          transparent={transparent}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.11, 0.19, 0.05]}
        radius={0.02}
        smoothness={3}
        position={[0, 0.77, 0.13]}
        castShadow
      >
        <meshStandardMaterial
          color={palette.accent}
          roughness={0.55}
          opacity={opacity}
          transparent={transparent}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.585, 0.075, 0.295]}
        radius={0.025}
        smoothness={3}
        position={[0, 0.52, 0]}
        castShadow
      >
        <meshStandardMaterial
          color={palette.accent}
          roughness={0.55}
          opacity={opacity}
          transparent={transparent}
        />
      </RoundedBox>
      <mesh position={[0, 0.53, 0.145]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.035, 24]} />
        <meshStandardMaterial
          color={palette.accent}
          roughness={0.52}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.53, 0.162]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.015, 24]} />
        <meshStandardMaterial
          color={palette.secondary}
          roughness={0.65}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <CoffeeBean position={[-0.02, 0.53, 0.178]} rotation={[0, 0, 0.35]} scale={0.78} />
      <CoffeeBean position={[0.025, 0.52, 0.175]} rotation={[0, 0, -0.45]} scale={0.72} />
      <RoundedBox
        args={[0.38, 0.25, 0.04]}
        radius={0.035}
        smoothness={3}
        position={[0, 0.23, 0.132]}
        castShadow
      >
        <meshStandardMaterial
          color={palette.accent}
          roughness={0.55}
          opacity={opacity}
          transparent={transparent}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.32, 0.19, 0.03]}
        radius={0.025}
        smoothness={3}
        position={[0, 0.23, 0.14]}
      >
        <meshStandardMaterial
          color="#2c170c"
          roughness={0.9}
          opacity={opacity}
          transparent={transparent}
        />
      </RoundedBox>
      {beans.map((b, i) => (
        <CoffeeBean key={i} position={b.pos} rotation={b.rot} scale={0.72} />
      ))}
    </group>
  );
}

/** 2. Cute Gable-Top Kraft Bean Bag (inspired by uploaded image 1 right) */
function CuteKraftBagModel({ palette, opacity, transparent }: CuteModelProps) {
  return (
    <group>
      {/* Chubby rounded lower bag body */}
      <RoundedBox
        args={[0.56, 0.62, 0.32]}
        radius={0.075}
        smoothness={3}
        position={[0, 0.31, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={palette.body}
          roughness={0.62}
          metalness={0.02}
          opacity={opacity}
          transparent={transparent}
        />
      </RoundedBox>

      {/* Sloped gable shoulder (front & back taper) */}
      <mesh position={[0, 0.69, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.29, 0.2, 4]} />
        <meshStandardMaterial
          color={palette.body}
          roughness={0.62}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <RoundedBox
        args={[0.52, 0.18, 0.2]}
        radius={0.055}
        smoothness={4}
        position={[0, 0.68, 0]}
        castShadow
      >
        <meshStandardMaterial
          color={palette.body}
          roughness={0.62}
          opacity={opacity}
          transparent={transparent}
        />
      </RoundedBox>

      {/* Pinched rounded top header bar */}
      <RoundedBox
        args={[0.53, 0.14, 0.1]}
        radius={0.04}
        smoothness={4}
        position={[0, 0.83, 0]}
        castShadow
      >
        <meshStandardMaterial
          color={palette.body}
          roughness={0.58}
          opacity={opacity}
          transparent={transparent}
        />
      </RoundedBox>

      {/* Subtle side gusset shadow creases */}
      {[-0.275, 0.275].map((xPos, i) => (
        <mesh key={i} position={[xPos, 0.36, 0]}>
          <boxGeometry args={[0.02, 0.5, 0.04]} />
          <meshStandardMaterial
            color={palette.secondary}
            roughness={0.75}
            opacity={opacity}
            transparent={transparent}
          />
        </mesh>
      ))}

      {/* Big chunky 3D coffee bean emblem centered on front */}
      <CoffeeBean
        position={[0, 0.38, 0.165]}
        rotation={[0, 0, -0.22]}
        scale={2.85}
        color="#522c18"
      />
    </group>
  );
}

/** 3. Tall Sleek Matte Zip-Lock Stand-Up Pouch (inspired by uploaded image 2) */
function CuteZipPouchModel({ palette, opacity, transparent }: CuteModelProps) {
  return (
    <group>
      {/* Flat-bottom gusset base lip */}
      <RoundedBox
        args={[0.56, 0.05, 0.28]}
        radius={0.015}
        smoothness={3}
        position={[0, 0.025, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={palette.secondary}
          roughness={0.55}
          opacity={opacity}
          transparent={transparent}
        />
      </RoundedBox>

      {/* Tall gently tapering matte body */}
      <RoundedBox
        args={[0.54, 0.68, 0.25]}
        radius={0.045}
        smoothness={4}
        position={[0, 0.37, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={palette.body}
          roughness={0.44}
          metalness={0.06}
          opacity={opacity}
          transparent={transparent}
        />
      </RoundedBox>

      {/* Narrowing upper shoulder toward flat top seal */}
      <RoundedBox
        args={[0.53, 0.24, 0.14]}
        radius={0.03}
        smoothness={3}
        position={[0, 0.77, 0]}
        castShadow
      >
        <meshStandardMaterial
          color={palette.body}
          roughness={0.44}
          metalness={0.06}
          opacity={opacity}
          transparent={transparent}
        />
      </RoundedBox>

      {/* Crisp flat top heat-seal header */}
      <RoundedBox
        args={[0.54, 0.12, 0.055]}
        radius={0.012}
        smoothness={2}
        position={[0, 0.93, 0]}
        castShadow
      >
        <meshStandardMaterial
          color={palette.body}
          roughness={0.42}
          metalness={0.08}
          opacity={opacity}
          transparent={transparent}
        />
      </RoundedBox>

      {/* Horizontal zipper track ridges */}
      <mesh position={[0, 0.925, 0.03]}>
        <boxGeometry args={[0.49, 0.014, 0.01]} />
        <meshStandardMaterial
          color={palette.secondary}
          roughness={0.4}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.905, 0.03]}>
        <boxGeometry args={[0.49, 0.01, 0.008]} />
        <meshStandardMaterial
          color={palette.secondary}
          roughness={0.4}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>

      {/* Cute little metallic gold zipper pull tab on top right */}
      <group position={[0.19, 0.915, 0.04]}>
        <RoundedBox args={[0.036, 0.022, 0.018]} radius={0.006} smoothness={2}>
          <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.22} />
        </RoundedBox>
        <RoundedBox
          args={[0.016, 0.052, 0.008]}
          radius={0.004}
          smoothness={2}
          position={[0, -0.03, 0.006]}
        >
          <meshStandardMaterial color="#e0be52" metalness={0.85} roughness={0.22} />
        </RoundedBox>
      </group>
    </group>
  );
}

/** 4. Cute Cafe Takeaway Cup (refined to match uploaded image 1 left) */
function CuteCupModel({ palette, opacity, transparent }: CuteModelProps) {
  return (
    <group>
      {/* Chubby tapered pastel cup */}
      <mesh position={[0, 0.37, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.265, 0.195, 0.74, 32]} />
        <meshStandardMaterial
          color={palette.body}
          roughness={0.52}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>

      {/* Rounded bottom bevel */}
      <mesh position={[0, 0.025, 0]}>
        <cylinderGeometry args={[0.195, 0.17, 0.05, 32]} />
        <meshStandardMaterial
          color={palette.body}
          roughness={0.52}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>

      {/* Soft cream/contrasting wrap sleeve */}
      <mesh position={[0, 0.37, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.252, 0.218, 0.33, 32]} />
        <meshStandardMaterial
          color={palette.accent}
          roughness={0.62}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>

      {/* Big chunky 3D coffee bean emblem right on the sleeve */}
      <CoffeeBean
        position={[0, 0.37, 0.242]}
        rotation={[-0.08, 0, -0.25]}
        scale={1.85}
        color="#522c18"
      />

      {/* Soft matte dark stepped sip lid */}
      <mesh position={[0, 0.765, 0]} castShadow>
        <cylinderGeometry args={[0.295, 0.285, 0.085, 32]} />
        <meshStandardMaterial
          color={palette.lid}
          roughness={0.48}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.84, 0]} castShadow>
        <cylinderGeometry args={[0.225, 0.265, 0.085, 32]} />
        <meshStandardMaterial
          color={palette.lid}
          roughness={0.48}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      {/* Recessed lid top ring */}
      <mesh position={[0, 0.885, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.175, 0.02, 12, 32]} />
        <meshStandardMaterial
          color={palette.lid}
          roughness={0.45}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
    </group>
  );
}

/** 5. Chubby Ceramic Coffee Mug with Latte Top & Saucer */
function CuteMugModel({ palette, opacity, transparent }: CuteModelProps) {
  return (
    <group>
      <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.33, 0.26, 0.045, 32]} />
        <meshStandardMaterial
          color={palette.accent}
          roughness={0.42}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.25, 0.225, 0.58, 32]} />
        <meshStandardMaterial
          color={palette.body}
          roughness={0.38}
          metalness={0.04}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.63, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.238, 0.022, 14, 32]} />
        <meshStandardMaterial
          color={palette.body}
          roughness={0.36}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.59, 0]}>
        <cylinderGeometry args={[0.222, 0.222, 0.03, 28]} />
        <meshStandardMaterial
          color="#a86f44"
          roughness={0.35}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.608, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.085, 20]} />
        <meshStandardMaterial
          color="#fff6e8"
          roughness={0.6}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0.25, 0.35, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <torusGeometry args={[0.14, 0.042, 16, 28, Math.PI]} />
        <meshStandardMaterial
          color={palette.accent}
          roughness={0.42}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.34, 0.238]} castShadow>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial
          color={palette.accent}
          roughness={0.45}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
    </group>
  );
}

/** 6. Cute Plump Pastel RTD Can */
function CuteCanModel({ palette, opacity, transparent }: CuteModelProps) {
  return (
    <group>
      <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.23, 0.195, 0.07, 32]} />
        <meshStandardMaterial
          color="#e8ecf0"
          metalness={0.45}
          roughness={0.3}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.235, 0.235, 0.72, 36]} />
        <meshStandardMaterial
          color={palette.body}
          roughness={0.48}
          metalness={0.08}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.22, 36]} />
        <meshStandardMaterial
          color={palette.accent}
          roughness={0.5}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.815, 0]} castShadow>
        <cylinderGeometry args={[0.195, 0.235, 0.075, 32]} />
        <meshStandardMaterial
          color="#edf0f4"
          metalness={0.48}
          roughness={0.28}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.855, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.188, 0.018, 12, 32]} />
        <meshStandardMaterial
          color="#f4f6f8"
          metalness={0.5}
          roughness={0.25}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <RoundedBox
        args={[0.07, 0.016, 0.1]}
        radius={0.006}
        smoothness={2}
        position={[0, 0.862, 0.02]}
      >
        <meshStandardMaterial
          color={palette.accent}
          roughness={0.4}
          opacity={opacity}
          transparent={transparent}
        />
      </RoundedBox>
    </group>
  );
}

/** 7. Cute Squat Milk / Cold Brew Bottle */
function CuteBottleModel({ palette, opacity, transparent }: CuteModelProps) {
  return (
    <group>
      <mesh position={[0, 0.31, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.235, 0.225, 0.62, 24]} />
        <meshStandardMaterial
          color={palette.body}
          roughness={0.22}
          metalness={0.08}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.31, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.24, 24]} />
        <meshStandardMaterial
          color={palette.accent}
          roughness={0.55}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.69, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.235, 0.16, 24]} />
        <meshStandardMaterial
          color={palette.body}
          roughness={0.22}
          metalness={0.08}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.83, 0]} castShadow>
        <cylinderGeometry args={[0.105, 0.11, 0.13, 20]} />
        <meshStandardMaterial
          color={palette.body}
          roughness={0.22}
          metalness={0.08}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.87, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.11, 0.016, 10, 20]} />
        <meshStandardMaterial
          color={palette.accent}
          roughness={0.5}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.94, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.115, 0.11, 20]} />
        <meshStandardMaterial
          color="#d4a373"
          roughness={0.65}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
    </group>
  );
}

/** 8. Cute Chubby Coffee Bean Jar with Wooden Knob Lid */
function CuteJarModel({ palette, opacity, transparent }: CuteModelProps) {
  return (
    <group>
      <mesh position={[0, 0.31, 0]}>
        <cylinderGeometry args={[0.23, 0.23, 0.56, 22]} />
        <meshStandardMaterial
          color="#5c351e"
          roughness={0.85}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.265, 0.255, 0.68, 24]} />
        <meshStandardMaterial
          color="#fffaf3"
          roughness={0.18}
          metalness={0.06}
          opacity={opacity < 1 ? opacity * 0.45 : 0.52}
          transparent
        />
      </mesh>
      <mesh position={[0, 0.34, 0]} castShadow>
        <cylinderGeometry args={[0.27, 0.27, 0.22, 24]} />
        <meshStandardMaterial
          color={palette.body}
          roughness={0.55}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.273, 0.273, 0.06, 24]} />
        <meshStandardMaterial
          color={palette.accent}
          roughness={0.5}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.255, 0.26, 0.1, 24]} />
        <meshStandardMaterial
          color="#dba876"
          roughness={0.58}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
      <mesh position={[0, 0.81, 0]} castShadow>
        <sphereGeometry args={[0.07, 14, 14]} />
        <meshStandardMaterial
          color={palette.body}
          roughness={0.5}
          opacity={opacity}
          transparent={transparent}
        />
      </mesh>
    </group>
  );
}
