import { useMemo, useState } from 'react';
import { Html, RoundedBox } from '@react-three/drei';
import {
  SHELF_ROWS,
  SHELF_SLOTS,
  SHELF_STYLE_THEMES,
  type ShelfStyle,
} from '../../types/coffee';

export const ROW_Y_POSITIONS: Record<number, number> = {
  1: 1.9,
  2: 0.45,
  3: -1.0,
};

export const SLOT_SPACING = 1.28;
export const SHELF_WIDTH = 8.4;
export const SHELF_DEPTH = 1.25;
export const PLANK_THICKNESS = 0.095;
export const SHELF_STRIDE = 10.6;

export function getSlotPosition(
  row: number,
  slot: number,
  shelfOffsetX = 0
): [number, number, number] {
  const y = ROW_Y_POSITIONS[row] ?? ROW_Y_POSITIONS[2];
  const x = shelfOffsetX + (slot - 3.5) * SLOT_SPACING;
  return [x, y, 0.04];
}

interface ShelfRackProps {
  shelfName: string;
  shelfStyle: ShelfStyle;
  positionX: number;
  isActive: boolean;
  occupiedKeys: Set<string>;
  isEditMode: boolean;
  onFocusShelf: () => void;
  onEmptySlotClick: (shelfName: string, row: number, slot: number) => void;
}

export function ShelfRack({
  shelfName,
  shelfStyle,
  positionX,
  isActive,
  occupiedKeys,
  isEditMode,
  onFocusShelf,
  onEmptySlotClick,
}: ShelfRackProps) {
  const [hoveredSlot, setHoveredSlot] = useState<string | null>(null);
  const theme = SHELF_STYLE_THEMES[shelfStyle] ?? SHELF_STYLE_THEMES.birch;

  const uprightsX = useMemo(() => [-SHELF_WIDTH / 2 + 0.14, SHELF_WIDTH / 2 - 0.14], []);

  return (
    <group
      name={`sensory-shelf-rack-${shelfName}`}
      position={[positionX, 0, 0]}
      onClick={(e) => {
        if (!isActive) {
          e.stopPropagation();
          onFocusShelf();
        }
      }}
    >
      {/* Cute Floating Top Nameplate perched on the canopy */}
      <Html
        position={[0, 3.66, 0.15]}
        center
        distanceFactor={10}
        zIndexRange={[10, 0]}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onFocusShelf();
          }}
          className={`whitespace-nowrap rounded-full border px-3.5 py-1 text-xs font-bold tracking-tight shadow-sm transition ${
            isActive
              ? 'border-amber-900/15 shadow-md'
              : 'cursor-pointer border-amber-900/10 opacity-75 hover:opacity-100'
          }`}
          style={{
            backgroundColor: theme.plaqueBg,
            color: theme.plaqueText,
          }}
        >
          {shelfName}
        </button>
      </Html>

      {/* Rounded Scandinavian Frame Uprights */}
      {uprightsX.map((x, idx) => (
        <group key={idx} position={[x, 0.85, 0]}>
          <mesh position={[0, 0, SHELF_DEPTH / 2 - 0.08]} castShadow receiveShadow>
            <cylinderGeometry args={[0.045, 0.045, 5.25, 12]} />
            <meshStandardMaterial color={theme.post} roughness={0.45} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0, -SHELF_DEPTH / 2 + 0.08]} castShadow receiveShadow>
            <cylinderGeometry args={[0.045, 0.045, 5.25, 12]} />
            <meshStandardMaterial color={theme.post} roughness={0.45} metalness={0.05} />
          </mesh>
          {[-2.63, 2.63].map((yPos, j) => (
            <group key={j}>
              <mesh position={[0, yPos, SHELF_DEPTH / 2 - 0.08]} castShadow>
                <sphereGeometry args={[0.055, 10, 10]} />
                <meshStandardMaterial color={theme.finial} roughness={0.5} />
              </mesh>
              <mesh position={[0, yPos, -SHELF_DEPTH / 2 + 0.08]} castShadow>
                <sphereGeometry args={[0.055, 10, 10]} />
                <meshStandardMaterial color={theme.finial} roughness={0.5} />
              </mesh>
            </group>
          ))}
          {[-2.4, 2.4].map((yPos, j) => (
            <mesh key={j} position={[0, yPos, 0]} castShadow>
              <boxGeometry args={[0.05, 0.05, SHELF_DEPTH - 0.16]} />
              <meshStandardMaterial color={theme.post} roughness={0.5} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Soft Linen/Pastel Backboard */}
      <RoundedBox
        args={[SHELF_WIDTH - 0.16, 5.15, 0.06]}
        radius={0.03}
        smoothness={2}
        position={[0, 0.85, -SHELF_DEPTH / 2 - 0.03]}
        receiveShadow
      >
        <meshStandardMaterial color={theme.backboard} roughness={0.85} metalness={0.02} />
      </RoundedBox>

      {/* Top Canopy Shelf */}
      <RoundedBox
        args={[SHELF_WIDTH, 0.1, SHELF_DEPTH]}
        radius={0.035}
        smoothness={2}
        position={[0, 3.35, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={theme.plank} roughness={0.62} metalness={0.02} />
      </RoundedBox>

      {/* 3 Shelf Tiers */}
      {SHELF_ROWS.map((row) => {
        const topY = ROW_Y_POSITIONS[row];
        const plankCenterY = topY - PLANK_THICKNESS / 2;

        return (
          <group key={row}>
            <RoundedBox
              args={[SHELF_WIDTH - 0.08, PLANK_THICKNESS, SHELF_DEPTH]}
              radius={0.035}
              smoothness={2}
              position={[0, plankCenterY, 0]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial color={theme.plank} roughness={0.6} metalness={0.02} />
            </RoundedBox>

            {row < 3 && (
              <mesh position={[0, plankCenterY - PLANK_THICKNESS / 2 - 0.008, 0.1]}>
                <boxGeometry args={[SHELF_WIDTH - 0.7, 0.014, 0.035]} />
                <meshStandardMaterial
                  color="#fff8ea"
                  emissive="#ffe2b0"
                  emissiveIntensity={0.85}
                  toneMapped={false}
                />
              </mesh>
            )}

            {/* Coaster Pads & Clickable Empty Slots in Edit Mode */}
            {SHELF_SLOTS.map((slot) => {
              const key = `${row}-${slot}`;
              const isOccupied = occupiedKeys.has(key);
              const [sx, sy, sz] = getSlotPosition(row, slot, 0);
              const isHovered = hoveredSlot === key;

              return (
                <group key={key} position={[sx, sy + 0.004, sz]}>
                  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                    <circleGeometry args={[0.37, 20]} />
                    <meshStandardMaterial
                      color={
                        isEditMode && isActive && !isOccupied && isHovered
                          ? '#f59e0b'
                          : theme.coaster
                      }
                      roughness={0.8}
                      transparent
                      opacity={isEditMode && isActive && !isOccupied ? 0.9 : 0.68}
                    />
                  </mesh>

                  {isEditMode && isActive && !isOccupied && (
                    <group
                      onClick={(e) => {
                        e.stopPropagation();
                        onEmptySlotClick(shelfName, row, slot);
                      }}
                      onPointerOver={(e) => {
                        e.stopPropagation();
                        setHoveredSlot(key);
                        document.body.style.cursor = 'pointer';
                      }}
                      onPointerOut={() => {
                        setHoveredSlot(null);
                        document.body.style.cursor = 'auto';
                      }}
                    >
                      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
                        <ringGeometry args={[0.32, 0.37, 24]} />
                        <meshBasicMaterial
                          color={isHovered ? '#d97706' : '#e08e45'}
                          transparent
                          opacity={isHovered ? 0.95 : 0.6}
                        />
                      </mesh>
                      <mesh position={[0, 0.35, 0]} visible={false}>
                        <cylinderGeometry args={[0.38, 0.38, 0.7, 16]} />
                        <meshBasicMaterial />
                      </mesh>
                      {isHovered && (
                        <Html position={[0, 0.48, 0]} center distanceFactor={8}>
                          <div className="pointer-events-none whitespace-nowrap rounded-full border border-amber-400/60 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-amber-800 shadow-md backdrop-blur">
                            + Add to R{row} · S{slot}
                          </div>
                        </Html>
                      )}
                    </group>
                  )}
                </group>
              );
            })}
          </group>
        );
      })}

      {/* Base plinth */}
      <RoundedBox
        args={[SHELF_WIDTH, 0.14, SHELF_DEPTH + 0.08]}
        radius={0.04}
        smoothness={2}
        position={[0, -1.62, 0]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial color={theme.plinth} roughness={0.7} />
      </RoundedBox>
    </group>
  );
}
