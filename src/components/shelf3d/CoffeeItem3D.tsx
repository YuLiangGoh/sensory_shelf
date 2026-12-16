import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Coffee, Images } from 'lucide-react';
import * as THREE from 'three';
import {
  computeShelfLife,
  statusColorHex,
  statusLabel,
  type CoffeeProduct,
} from '../../types/coffee';
import { parseImageUrls } from '../../services/imageUtils';
import { ProductImage } from '../common/ProductImage';
import { getSlotPosition, SHELF_DEPTH } from './ShelfRack';
import { StatusBeacon } from './StatusBeacon';

interface CoffeeItem3DProps {
  product: CoffeeProduct;
  shelfOffsetX: number;
  isSelected: boolean;
  isDimmed: boolean;
  onSelect: (product: CoffeeProduct) => void;
}

function hashPhase(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return (Math.abs(hash) % 628) / 100;
}

export function CoffeeItem3D({
  product,
  shelfOffsetX,
  isSelected,
  isDimmed,
  onSelect,
}: CoffeeItem3DProps) {
  const floatGroupRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const imageList = useMemo(
    () => parseImageUrls(product.image_urls ?? product.image_url),
    [product.image_urls, product.image_url]
  );
  const coverUrl = imageList[0] ?? '';

  // Reset image failure flag whenever the cover URL changes
  useEffect(() => {
    setImgFailed(false);
  }, [coverUrl]);

  const metrics = useMemo(
    () => computeShelfLife(product.shelf_date, product.shelf_life_days),
    [product.shelf_date, product.shelf_life_days]
  );

  const phaseOffset = useMemo(
    () => hashPhase(product.id || product.product_name),
    [product.id, product.product_name]
  );

  const [x, y, z] = getSlotPosition(product.shelf_row, product.shelf_slot, shelfOffsetX);
  const statusHex = statusColorHex(metrics.status);
  const hasValidImage = Boolean(coverUrl) && !imgFailed;

  // Gentle continuous floating motion + smooth lift/scale on hover or selection
  useFrame(({ clock }, delta) => {
    if (!floatGroupRef.current) return;
    const t = clock.elapsedTime;
    const floatBob = Math.sin(t * 1.65 + phaseOffset) * 0.02;
    const targetY = 0.58 + floatBob + (isSelected ? 0.055 : hovered ? 0.035 : 0);
    const targetZ = isSelected ? 0.12 : hovered ? 0.07 : 0.02;
    const targetScale = isSelected ? 1.05 : hovered ? 1.03 : 1;

    const step = Math.min(1, delta * 8);
    floatGroupRef.current.position.y = THREE.MathUtils.lerp(
      floatGroupRef.current.position.y,
      targetY,
      step
    );
    floatGroupRef.current.position.z = THREE.MathUtils.lerp(
      floatGroupRef.current.position.z,
      targetZ,
      step
    );
    floatGroupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(floatGroupRef.current.scale.x, targetScale, step)
    );

    if (shadowRef.current) {
      const shadowScale = 1 - (floatGroupRef.current.position.y - 0.56) * 0.45;
      shadowRef.current.scale.set(
        Math.max(0.75, shadowScale),
        Math.max(0.75, shadowScale),
        1
      );
    }
  });

  const accentColor = /^#[0-9a-fA-F]{6}$/.test((product.color || '').trim())
    ? product.color.trim()
    : '#d8a46f';

  return (
    <group position={[x, y, z]}>
      {/* Rounded status pill on the front edge of the shelf */}
      <StatusBeacon
        status={metrics.status}
        position={[0, -0.045, SHELF_DEPTH / 2 - z + 0.015]}
      />

      {/* Soft grounding shadow on the coaster so the 2D card visibly floats above the shelf */}
      <mesh
        ref={shadowRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.007, 0.02]}
      >
        <circleGeometry args={[0.29, 24]} />
        <meshBasicMaterial
          color="#4a2c17"
          transparent
          opacity={isDimmed ? 0.04 : isSelected ? 0.16 : 0.12}
          depthWrite={false}
        />
      </mesh>

      {/* Selection / Hover halo ring on coaster */}
      {(isSelected || hovered) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.009, 0]}>
          <ringGeometry args={[0.32, 0.38, 36]} />
          <meshBasicMaterial
            color={isSelected ? '#d97706' : statusHex}
            transparent
            opacity={isSelected ? 0.9 : 0.65}
          />
        </mesh>
      )}

      {/* 2D Floating Picture Card in 3D space */}
      <group ref={floatGroupRef} position={[0, 0.58, 0.02]}>
        <Html
          transform
          center
          distanceFactor={1.85}
          zIndexRange={[14, 1]}
          style={{ pointerEvents: 'auto' }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(product);
            }}
            onMouseEnter={() => {
              setHovered(true);
              document.body.style.cursor = 'pointer';
            }}
            onMouseLeave={() => {
              setHovered(false);
              document.body.style.cursor = 'auto';
            }}
            aria-label={`Inspect ${product.product_name}`}
            className={`group relative flex w-[184px] select-none flex-col overflow-hidden rounded-[20px] bg-[#fffdf9]/96 p-2 text-left transition-all duration-200 focus:outline-none ${
              isSelected
                ? 'ring-[3px] ring-amber-500 shadow-[0_18px_34px_-10px_rgba(217,119,6,0.42)]'
                : hovered
                  ? 'ring-2 ring-amber-400/80 shadow-[0_16px_28px_-10px_rgba(74,44,23,0.34)]'
                  : 'ring-1 ring-amber-900/12 shadow-[0_12px_22px_-8px_rgba(74,44,23,0.24)]'
            } ${isDimmed ? 'opacity-25 saturate-50' : 'opacity-100'}`}
          >
            {/* Picture Frame Area */}
            <div className="relative flex h-[146px] w-full items-center justify-center overflow-hidden rounded-[14px] bg-gradient-to-b from-[#fffdf9] to-[#f3eadc]">
              {hasValidImage ? (
                <ProductImage
                  src={coverUrl}
                  alt={product.product_name}
                  draggable={false}
                  onAllFailed={() => setImgFailed(true)}
                  className="h-full w-full rounded-[12px] object-contain p-1.5 drop-shadow-[0_4px_10px_rgba(45,28,16,0.16)] transition-transform duration-300 group-hover:scale-[1.03]"
                />
              ) : (
                <div
                  className="flex h-full w-full flex-col items-center justify-center gap-2 px-3 text-center"
                  style={{
                    background: `radial-gradient(circle at 30% 20%, ${accentColor}38, #f7efe3 78%)`,
                  }}
                >
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/80 bg-white/85 shadow-xs"
                    style={{ color: accentColor }}
                  >
                    <Coffee className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-stone-500">
                    No photo yet
                  </span>
                </div>
              )}

              {/* Multi-photo stack badge */}
              {imageList.length > 1 && (
                <span className="absolute left-1.5 top-1.5 z-20 inline-flex items-center gap-1 rounded-full bg-stone-900/65 px-2 py-0.5 font-mono-tech text-[9px] font-semibold text-white backdrop-blur-xs">
                  <Images className="h-2.5 w-2.5" />
                  {imageList.length}
                </span>
              )}

              {/* Status dot badge */}
              <span
                className="absolute right-2 top-2 z-20 h-3 w-3 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: statusHex }}
                title={statusLabel(metrics.status)}
              />

              {/* Batch pill */}
              {product.batch_code && (
                <span className="absolute bottom-1.5 left-1.5 z-20 rounded-md bg-stone-900/65 px-1.5 py-0.5 font-mono-tech text-[9px] font-semibold tracking-tight text-white backdrop-blur-xs">
                  {product.batch_code}
                </span>
              )}
            </div>

            {/* Compact Caption Strip */}
            <div className="px-1 pb-0.5 pt-1.5">
              <p className="truncate text-[11.5px] font-bold leading-tight text-stone-800">
                {product.product_name}
              </p>
              <div className="mt-0.5 flex items-center justify-between gap-1 text-[10px] text-stone-500">
                <span className="truncate">{product.weight || product.origin || 'Sample'}</span>
                {product.price && (
                  <span className="shrink-0 font-mono-tech font-semibold text-amber-700">
                    {product.price}
                  </span>
                )}
              </div>
            </div>
          </button>
        </Html>
      </group>

      {/* Hover Tooltip */}
      {hovered && !isSelected && (
        <Html position={[0, 1.24, 0.1]} center distanceFactor={8} zIndexRange={[19, 15]}>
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
              {product.origin || 'R&D Sample'} · {product.weight || '—'}
            </p>
            <div className="mt-2 flex items-center justify-between border-t border-stone-200/80 pt-1.5 font-mono-tech text-[10px]">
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
