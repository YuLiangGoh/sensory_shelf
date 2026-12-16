import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  DEFAULT_SHELF_NAME,
  type CoffeeProduct,
  type ShelfConfig,
} from '../../types/coffee';
import { ShelfRack, SHELF_STRIDE, getSlotPosition } from './ShelfRack';
import { CoffeeItem3D } from './CoffeeItem3D';

interface ShelfSceneProps {
  shelves: ShelfConfig[];
  activeShelfName: string;
  products: CoffeeProduct[];
  matchingIds: Set<string>;
  hasActiveFilter: boolean;
  selectedProduct: CoffeeProduct | null;
  isEditMode: boolean;
  resetSignal: number;
  onActiveShelfChange: (shelfName: string) => void;
  onSelectProduct: (product: CoffeeProduct | null) => void;
  onEmptySlotClick: (shelfName: string, row: number, slot: number) => void;
}

function CameraRig({
  activeOffsetX,
  selectedProduct,
  selectedOffsetX,
  resetSignal,
}: {
  activeOffsetX: number;
  selectedProduct: CoffeeProduct | null;
  selectedOffsetX: number;
  resetSignal: number;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const isAnimatingRef = useRef(false);
  const goalPos = useRef(new THREE.Vector3(0, 1.15, 9.7));
  const goalTarget = useRef(new THREE.Vector3(0, 0.78, 0));

  const aspect = size.width / Math.max(1, size.height);
  const isPortrait = aspect < 0.95;

  // Automatically compute distance so all 6 slots (8.4 units wide) fit cleanly on both desktop and portrait phones
  const overviewZ = useMemo(() => {
    if (aspect >= 1.35) return 9.7;
    return Math.min(30, Math.max(9.7, 13.0 / Math.max(0.42, aspect)));
  }, [aspect]);

  useEffect(() => {
    if (selectedProduct) {
      const [sx, sy, sz] = getSlotPosition(
        selectedProduct.shelf_row,
        selectedProduct.shelf_slot,
        selectedOffsetX
      );
      if (isPortrait) {
        // Mobile: center horizontally and frame floating card in upper half above the bottom sheet
        goalTarget.current.set(sx, sy + 0.34, sz);
        goalPos.current.set(sx, sy + 0.56, sz + 3.85);
      } else {
        // Desktop: offset slightly right to leave room for the right-hand inspector drawer
        goalTarget.current.set(sx + 0.62, sy + 0.56, sz);
        goalPos.current.set(sx + 0.78, sy + 0.72, sz + 3.25);
      }
      isAnimatingRef.current = true;
    } else {
      goalTarget.current.set(activeOffsetX, 0.78, 0);
      goalPos.current.set(activeOffsetX, isPortrait ? 1.05 : 1.15, overviewZ);
      isAnimatingRef.current = true;
    }
  }, [activeOffsetX, selectedProduct, selectedOffsetX, resetSignal, isPortrait, overviewZ]);

  useFrame((_, delta) => {
    if (!isAnimatingRef.current || !controlsRef.current) return;
    const t = Math.min(1, delta * 5.2);
    camera.position.lerp(goalPos.current, t);
    controlsRef.current.target.lerp(goalTarget.current, t);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(goalPos.current) < 0.02 &&
      controlsRef.current.target.distanceTo(goalTarget.current) < 0.02
    ) {
      isAnimatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan
      screenSpacePanning
      rotateSpeed={isPortrait ? 0.65 : 0.75}
      zoomSpeed={0.9}
      panSpeed={0.85}
      minDistance={2.2}
      maxDistance={34}
      maxPolarAngle={Math.PI / 1.85}
      minPolarAngle={Math.PI / 4}
      minAzimuthAngle={-Math.PI / 3}
      maxAzimuthAngle={Math.PI / 3}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      onStart={() => {
        isAnimatingRef.current = false;
      }}
    />
  );
}

export function ShelfScene({
  shelves,
  activeShelfName,
  products,
  matchingIds,
  hasActiveFilter,
  selectedProduct,
  isEditMode,
  resetSignal,
  onActiveShelfChange,
  onSelectProduct,
  onEmptySlotClick,
}: ShelfSceneProps) {
  const shelfOffsetMap = useMemo(() => {
    const map = new Map<string, number>();
    shelves.forEach((s, idx) => {
      map.set(s.name, idx * SHELF_STRIDE);
    });
    return map;
  }, [shelves]);

  const occupiedByShelf = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const p of products) {
      const sName = p.shelf_name || DEFAULT_SHELF_NAME;
      if (!map.has(sName)) map.set(sName, new Set());
      map.get(sName)!.add(`${p.shelf_row}-${p.shelf_slot}`);
    }
    return map;
  }, [products]);

  const isMobile = useMemo(
    () =>
      typeof window !== 'undefined' &&
      (window.innerWidth < 768 || navigator.maxTouchPoints > 0),
    []
  );

  const activeOffsetX = shelfOffsetMap.get(activeShelfName) ?? 0;
  const selectedOffsetX = selectedProduct
    ? (shelfOffsetMap.get(selectedProduct.shelf_name || DEFAULT_SHELF_NAME) ?? 0)
    : activeOffsetX;

  return (
    <div className="relative h-full w-full touch-none bg-[radial-gradient(ellipse_at_top,_#fffaf2_0%,_#f2e7d8_65%,_#e8dac7_100%)]">
      <Canvas
        shadows={isMobile ? 'basic' : 'percentage'}
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0, 1.15, 9.7], fov: 38, near: 0.1, far: 120 }}
        onPointerMissed={() => onSelectProduct(null)}
      >
        <color attach="background" args={['#f6eee2']} />
        <fog attach="fog" args={['#f6eee2', 36, 95]} />

        {/* Bright Sunlit Cafe Daylight Rig */}
        <ambientLight intensity={0.85} color="#fff9f0" />
        <hemisphereLight args={['#fffcf7', '#e6d3bd', 0.65]} />
        <directionalLight
          position={[activeOffsetX + 5, 9, 7]}
          intensity={1.35}
          color="#fff6e8"
          castShadow
          shadow-mapSize={isMobile ? [512, 512] : [1024, 1024]}
          shadow-camera-near={1}
          shadow-camera-far={26}
          shadow-camera-left={-8}
          shadow-camera-right={8}
          shadow-camera-top={6}
          shadow-camera-bottom={-4}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[activeOffsetX - 5, 4, 5]} intensity={0.55} color="#eef6ff" />

        <Suspense fallback={null}>
          <Environment
            preset="apartment"
            resolution={isMobile ? 64 : 128}
            environmentIntensity={0.35}
          />

          {/* Side-by-Side Cafe Wall Shelves */}
          {shelves.map((shelf, idx) => {
            const offsetX = idx * SHELF_STRIDE;
            return (
              <ShelfRack
                key={shelf.name}
                shelfName={shelf.name}
                shelfStyle={shelf.style}
                positionX={offsetX}
                isActive={shelf.name === activeShelfName}
                occupiedKeys={occupiedByShelf.get(shelf.name) ?? new Set()}
                isEditMode={isEditMode}
                onFocusShelf={() => {
                  onSelectProduct(null);
                  onActiveShelfChange(shelf.name);
                }}
                onEmptySlotClick={onEmptySlotClick}
              />
            );
          })}

          {/* Coffee Objects placed on their respective shelves */}
          {products.map((product) => {
            const sName = product.shelf_name || DEFAULT_SHELF_NAME;
            const offsetX = shelfOffsetMap.get(sName) ?? 0;
            return (
              <CoffeeItem3D
                key={product.id}
                product={product}
                shelfOffsetX={offsetX}
                isSelected={selectedProduct?.id === product.id}
                isDimmed={hasActiveFilter && !matchingIds.has(product.id)}
                onSelect={(p) => {
                  onActiveShelfChange(sName);
                  onSelectProduct(p);
                }}
              />
            );
          })}

          {/* Baked once (frames=1) instead of re-rendering every frame — huge mobile FPS win */}
          <ContactShadows
            position={[activeOffsetX, -1.7, 0]}
            frames={1}
            resolution={isMobile ? 128 : 256}
            opacity={0.28}
            color="#8c6d4e"
            scale={18}
            blur={2.4}
            far={4}
          />
        </Suspense>

        <CameraRig
          activeOffsetX={activeOffsetX}
          selectedProduct={selectedProduct}
          selectedOffsetX={selectedOffsetX}
          resetSignal={resetSignal}
        />
      </Canvas>

      {/* Bottom-left subtle camera hint */}
      <div className="pointer-events-none absolute bottom-4 left-4 hidden items-center gap-2.5 rounded-full border border-amber-900/10 bg-white/80 px-3.5 py-1.5 text-[11px] text-stone-600 shadow-sm backdrop-blur-md xl:flex">
        <span>Drag to orbit</span>
        <span className="text-stone-300">•</span>
        <span>Scroll to zoom</span>
        <span className="text-stone-300">•</span>
        <span>← / → to glide shelves</span>
      </div>
    </div>
  );
}
