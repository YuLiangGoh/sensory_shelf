import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Coffee, Loader2 } from 'lucide-react';
import {
  computeShelfLife,
  DEFAULT_SHELF_NAME,
  type CoffeeProduct,
  type CoffeeProductInput,
  type ShelfConfig,
  type ShelfStatus,
  type StorageCondition,
} from './types/coffee';
import { useShelfData } from './hooks/useShelfData';
import { TopBar, type ViewMode } from './components/hud/TopBar';
import { TableView } from './components/hud/TableView';
import { ShelfSwitcher } from './components/hud/ShelfSwitcher';
import { ShelfScene } from './components/shelf3d/ShelfScene';
import { ProductDrawer } from './components/inspector/ProductDrawer';
import { EditModeModal } from './components/editor/EditModeModal';
import { ProductFormModal } from './components/editor/ProductFormModal';
import { ShelfModal } from './components/editor/ShelfModal';

export function App() {
  const {
    products,
    shelves,
    syncState,
    error,
    isLive,
    isEditMode,
    editorName,
    loadProducts,
    unlockEditMode,
    lockEditMode,
    saveProduct,
    removeProduct,
    addShelf,
    updateShelfStyle,
    removeEmptyShelf,
    handleResetDemo,
  } = useShelfData();

  const [viewMode, setViewMode] = useState<ViewMode>('3d');
  const [activeShelfName, setActiveShelfName] = useState<string>(DEFAULT_SHELF_NAME);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ShelfStatus | 'all'>('all');
  const [storageFilter, setStorageFilter] = useState<StorageCondition | 'all'>('all');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);

  // Modals
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<CoffeeProduct | null>(null);
  const [initialSlot, setInitialSlot] = useState<{
    shelfName: string;
    row: number;
    slot: number;
  } | null>(null);

  // Shelf Create / Style Modal
  const [showShelfModal, setShowShelfModal] = useState(false);
  const [editingShelf, setEditingShelf] = useState<ShelfConfig | null>(null);

  // Ensure activeShelfName always points to a valid shelf
  useEffect(() => {
    if (shelves.length > 0 && !shelves.some((s) => s.name === activeShelfName)) {
      setActiveShelfName(shelves[0].name);
    }
  }, [shelves, activeShelfName]);

  // Keyboard ArrowLeft / ArrowRight to smoothly glide between shelves in 3D view
  useEffect(() => {
    if (viewMode !== '3d' || shelves.length <= 1) return;
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (showFormModal || showUnlockModal || showShelfModal) return;

      const idx = shelves.findIndex((s) => s.name === activeShelfName);
      if (e.key === 'ArrowLeft' && idx > 0) {
        setSelectedId(null);
        setActiveShelfName(shelves[idx - 1].name);
      } else if (e.key === 'ArrowRight' && idx >= 0 && idx < shelves.length - 1) {
        setSelectedId(null);
        setActiveShelfName(shelves[idx + 1].name);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, shelves, activeShelfName, showFormModal, showUnlockModal, showShelfModal]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedId) ?? null,
    [products, selectedId]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (storageFilter !== 'all' && p.storage_condition !== storageFilter) {
        return false;
      }
      if (statusFilter !== 'all') {
        const metrics = computeShelfLife(p.shelf_date, p.shelf_life_days);
        if (metrics.status !== statusFilter) return false;
      }
      if (q) {
        const haystack = [
          p.product_name,
          p.origin,
          p.taste,
          p.batch_code,
          p.remarks,
          p.roast_process,
          p.packaging_type,
          p.shelf_name,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [products, searchQuery, statusFilter, storageFilter]);

  const matchingIds = useMemo(
    () => new Set(filteredProducts.map((p) => p.id)),
    [filteredProducts]
  );

  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'all' ||
    storageFilter !== 'all';

  function handleOpenAdd(slot?: { shelfName: string; row: number; slot: number }) {
    setEditingProduct(null);
    setInitialSlot(slot ?? null);
    setShowFormModal(true);
  }

  function handleOpenEdit(product: CoffeeProduct) {
    setEditingProduct(product);
    setInitialSlot(null);
    setShowFormModal(true);
  }

  async function handleSave(input: CoffeeProductInput) {
    const saved = await saveProduct(input);
    setActiveShelfName(saved.shelf_name || DEFAULT_SHELF_NAME);
    setSelectedId(saved.id);
  }

  async function handleDelete(product: CoffeeProduct) {
    const confirmed = window.confirm(
      `Remove "${product.product_name}" (${product.batch_code || product.id}) from the shelf?`
    );
    if (!confirmed) return;
    await removeProduct(product.id);
    if (selectedId === product.id) {
      setSelectedId(null);
    }
  }

  const canDeleteEditingShelf = Boolean(
    editingShelf &&
      shelves.length > 1 &&
      !products.some(
        (p) => (p.shelf_name || DEFAULT_SHELF_NAME) === editingShelf.name
      )
  );

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#f6eee2] text-stone-800">
      <TopBar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        storageFilter={storageFilter}
        onStorageFilterChange={setStorageFilter}
        isEditMode={isEditMode}
        isLive={isLive}
        syncState={syncState}
        totalCount={products.length}
        matchCount={filteredProducts.length}
        onUnlockClick={() => setShowUnlockModal(true)}
        onLockClick={lockEditMode}
        onAddClick={() => handleOpenAdd()}
        onRefreshClick={() => void loadProducts()}
        onResetCameraClick={() => {
          setSelectedId(null);
          setResetSignal((n) => n + 1);
        }}
      />

      {/* Loading Overlay (initial fetch) & Syncing Pill (refresh/save) */}
      {syncState === 'loading' && products.length === 0 && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-[#f6eee2]/55 backdrop-blur-[2px]"
        >
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-amber-900/12 bg-[#fffcf7]/95 px-7 py-5 shadow-xl">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <Coffee className="h-6 w-6" />
              <Loader2 className="absolute -right-1 -top-1 h-4 w-4 animate-spin text-amber-600" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-stone-800">
                Loading Sensory Shelf…
              </p>
              <p className="mt-0.5 text-xs text-stone-500">
                {isLive
                  ? 'Fetching samples from Google Sheets'
                  : 'Preparing demo coffee samples'}
              </p>
            </div>
          </div>
        </div>
      )}

      {((syncState === 'loading' && products.length > 0) || syncState === 'saving') && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed left-1/2 top-16 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-amber-900/12 bg-[#fffcf7]/95 px-4 py-1.5 text-xs font-semibold text-stone-700 shadow-lg backdrop-blur-md"
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-600" />
          <span>
            {syncState === 'saving'
              ? 'Saving to Google Sheets…'
              : 'Syncing shelf data…'}
          </span>
        </div>
      )}

      {/* Error Toast */}
      {error && (
        <div className="fixed left-1/2 top-16 z-40 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-red-600/25 bg-red-50 px-4 py-2 text-xs font-medium text-red-700 shadow-lg backdrop-blur">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Viewport */}
      <main className="h-full w-full">
        {viewMode === '3d' ? (
          <>
            <ShelfScene
              shelves={shelves}
              activeShelfName={activeShelfName}
              products={products}
              matchingIds={matchingIds}
              hasActiveFilter={hasActiveFilter}
              selectedProduct={selectedProduct}
              isEditMode={isEditMode}
              resetSignal={resetSignal}
              onActiveShelfChange={(name) => setActiveShelfName(name)}
              onSelectProduct={(p) => setSelectedId(p?.id ?? null)}
              onEmptySlotClick={(shelfName, row, slot) =>
                handleOpenAdd({ shelfName, row, slot })
              }
            />
            <ShelfSwitcher
              shelves={shelves}
              activeShelfName={activeShelfName}
              products={products}
              isEditMode={isEditMode}
              onSelectShelf={(name) => {
                setSelectedId(null);
                setActiveShelfName(name);
              }}
              onNewShelfClick={() => {
                setEditingShelf(null);
                setShowShelfModal(true);
              }}
              onEditShelfStyleClick={(shelf) => {
                setEditingShelf(shelf);
                setShowShelfModal(true);
              }}
            />
          </>
        ) : (
          <TableView
            products={filteredProducts}
            selectedId={selectedId}
            isEditMode={isEditMode}
            isLive={isLive}
            onSelect={(p) => setSelectedId(p.id)}
            onEdit={handleOpenEdit}
            onDelete={(p) => void handleDelete(p)}
            onResetDemo={handleResetDemo}
          />
        )}
      </main>

      {/* Slide-over Product Inspector */}
      <ProductDrawer
        product={selectedProduct}
        isEditMode={isEditMode}
        onClose={() => setSelectedId(null)}
        onEdit={handleOpenEdit}
        onDelete={(p) => void handleDelete(p)}
        onRequestUnlock={() => setShowUnlockModal(true)}
      />

      {/* Passcode Unlock Modal */}
      <EditModeModal
        isOpen={showUnlockModal}
        isLive={isLive}
        defaultName={editorName}
        onClose={() => setShowUnlockModal(false)}
        onUnlock={unlockEditMode}
      />

      {/* Add / Edit Coffee Sample Modal */}
      <ProductFormModal
        isOpen={showFormModal}
        editingProduct={editingProduct}
        initialSlot={initialSlot}
        activeShelfName={activeShelfName}
        shelves={shelves}
        allProducts={products}
        editorName={editorName}
        onClose={() => setShowFormModal(false)}
        onSave={handleSave}
      />

      {/* Add / Style Shelf Modal */}
      <ShelfModal
        isOpen={showShelfModal}
        editingShelf={editingShelf}
        existingNames={shelves.map((s) => s.name)}
        canDeleteEditingShelf={canDeleteEditingShelf}
        onClose={() => setShowShelfModal(false)}
        onCreate={(name, style) => {
          addShelf(name, style);
          setSelectedId(null);
          setActiveShelfName(name);
        }}
        onUpdateStyle={updateShelfStyle}
        onDeleteEmpty={(name) => {
          removeEmptyShelf(name);
          const fallback = shelves.find((s) => s.name !== name);
          if (fallback) setActiveShelfName(fallback.name);
        }}
      />
    </div>
  );
}

export default App;
