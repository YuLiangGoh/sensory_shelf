import { useEffect, useRef, useState } from 'react';
import {
  X,
  Pencil,
  Trash2,
  Lock,
  Coffee,
  Globe2,
  Scale,
  Tag,
  Thermometer,
  Flame,
  MapPin,
  FileText,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { CoffeeProduct } from '../../types/coffee';
import { ShelfTimer } from './ShelfTimer';

interface ProductDrawerProps {
  product: CoffeeProduct | null;
  isEditMode: boolean;
  onClose: () => void;
  onEdit: (product: CoffeeProduct) => void;
  onDelete: (product: CoffeeProduct) => void;
  onRequestUnlock: () => void;
}

export function ProductDrawer({
  product,
  isEditMode,
  onClose,
  onEdit,
  onDelete,
  onRequestUnlock,
}: ProductDrawerProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    setIsCollapsed(false);
  }, [product?.id]);

  if (!product) return null;

  function handleTouchStart(e: React.TouchEvent) {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartYRef.current === null) return;
    const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
    const deltaY = endY - touchStartYRef.current;
    touchStartYRef.current = null;

    if (deltaY > 40) {
      if (isCollapsed) {
        onClose();
      } else {
        setIsCollapsed(true);
      }
    } else if (deltaY < -40 && isCollapsed) {
      setIsCollapsed(false);
    }
  }

  const tasteNotes = product.taste
    .split(/[,;·/]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const formattedUpdated = product.updated_at
    ? new Date(product.updated_at).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

  return (
    <aside
      aria-label="Coffee product details"
      className={`fixed bottom-0 left-0 right-0 z-30 flex w-full flex-col rounded-t-3xl border-t border-amber-900/12 bg-[#fffcf7]/97 shadow-2xl backdrop-blur-xl transition-all duration-200 sm:left-auto sm:top-14 sm:max-h-none sm:max-w-[420px] sm:rounded-none sm:border-l sm:border-t-0 ${
        isCollapsed ? 'max-h-[110px] sm:max-h-none' : 'max-h-[74dvh]'
      }`}
    >
      {/* Mobile bottom-sheet grabber pill (tap or swipe down/up to collapse/expand) */}
      <button
        type="button"
        onClick={() => setIsCollapsed((c) => !c)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-label={isCollapsed ? 'Expand product details' : 'Collapse product details'}
        className="flex w-full shrink-0 flex-col items-center pb-1 pt-2.5 sm:hidden"
      >
        <div className="h-1.5 w-11 rounded-full bg-amber-900/25" />
      </button>

      {/* Header (also supports swipe down/up on mobile) */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`flex shrink-0 items-start justify-between gap-3 px-4 py-2.5 sm:border-b sm:border-amber-900/10 sm:px-5 sm:py-4 ${
          isCollapsed ? 'pb-[max(0.75rem,env(safe-area-inset-bottom))]' : 'border-b border-amber-900/10'
        }`}
      >
        <div
          className="min-w-0 flex-1 cursor-pointer sm:cursor-default"
          onClick={() => {
            if (window.innerWidth < 640) setIsCollapsed((c) => !c);
          }}
        >
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-tech text-amber-700">
            <span className="rounded-md bg-amber-100 px-1.5 py-0.5 font-semibold">
              {product.batch_code || 'NO-BATCH'}
            </span>
            <span className="inline-flex items-center gap-1 text-stone-500">
              <MapPin className="h-3 w-3" />
              {product.shelf_name || 'Main Shelf'} · R{product.shelf_row} · S{product.shelf_slot}
            </span>
            <span className="capitalize text-stone-500">· {product.packaging_type}</span>
          </div>
          <h2 className="mt-1 truncate text-base font-bold leading-snug text-stone-800 sm:mt-1.5 sm:whitespace-normal sm:text-lg">
            {product.product_name}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setIsCollapsed((c) => !c)}
            className="rounded-xl p-1.5 text-stone-500 transition hover:bg-amber-100/70 hover:text-stone-800 sm:hidden"
            title={isCollapsed ? 'Expand details' : 'Collapse sheet'}
            aria-label={isCollapsed ? 'Expand details' : 'Collapse sheet'}
          >
            {isCollapsed ? (
              <ChevronUp className="h-5 w-5" />
            ) : (
              <ChevronDown className="h-5 w-5" />
            )}
          </button>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-stone-400 transition hover:bg-amber-100/70 hover:text-stone-700"
            title="Close inspector"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Scrollable Body (hidden when collapsed on mobile, always shown on desktop) */}
      <div
        className={`min-h-0 flex-1 space-y-4 overflow-y-auto scroll-smooth-touch px-4 py-4 sm:block sm:px-5 ${
          isCollapsed ? 'hidden sm:block' : 'block'
        }`}
      >
        {/* Product Photo Preview */}
        {product.image_url ? (
          <div className="relative overflow-hidden rounded-2xl border border-amber-900/10 bg-stone-100">
            <img
              src={product.image_url}
              alt={product.product_name}
              className="h-48 w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex h-24 items-center justify-center gap-3 rounded-2xl border border-dashed border-amber-900/15 bg-[#faf4eb] px-4 text-stone-500">
            <Coffee className="h-5 w-5 text-amber-600/80" />
            <div className="text-xs">
              <p className="font-semibold text-stone-700">No Reference Photo Yet</p>
              <p className="text-stone-500">
                Upload a photo in Edit Mode to view it here in the inspector
              </p>
            </div>
          </div>
        )}

        {/* Live Shelf-Life Timer */}
        <ShelfTimer
          shelfDate={product.shelf_date}
          shelfLifeDays={product.shelf_life_days}
        />

        {/* Core Product Specs Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <SpecTile icon={Scale} label="Weight / Volume" value={product.weight || '—'} mono />
          <SpecTile icon={Tag} label="Price" value={product.price || '—'} mono accent />
          <SpecTile icon={Globe2} label="Origin" value={product.origin || '—'} />
          <SpecTile
            icon={Thermometer}
            label="Storage"
            value={product.storage_condition}
          />
          <div className="col-span-2">
            <SpecTile
              icon={Flame}
              label="Roast & Process"
              value={product.roast_process || 'Not specified'}
            />
          </div>
        </div>

        {/* Taste / Sensory Profile */}
        <div className="rounded-2xl border border-amber-900/10 bg-white p-3.5 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-700">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            <span>Sensory &amp; Taste Profile</span>
          </div>
          {tasteNotes.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {tasteNotes.map((note, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-amber-600/20 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900"
                >
                  {note}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1.5 text-xs text-stone-400">No taste notes recorded yet.</p>
          )}
        </div>

        {/* R&D Remarks */}
        <div className="rounded-2xl border border-amber-900/10 bg-white p-3.5 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-700">
            <FileText className="h-3.5 w-3.5 text-amber-600" />
            <span>R&amp;D Remarks &amp; Observations</span>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-stone-600">
            {product.remarks || 'No R&D remarks logged for this sample.'}
          </p>
        </div>

        {/* Metadata footer */}
        <div className="flex items-center justify-between text-[11px] text-stone-400 font-mono-tech">
          <span>ID: {product.id}</span>
          <span>
            Updated {formattedUpdated}
            {product.updated_by ? ` by ${product.updated_by}` : ''}
          </span>
        </div>
      </div>

      {/* Action Footer */}
      <div
        className={`shrink-0 border-t border-amber-900/10 bg-[#faf4eb] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:block sm:px-5 sm:py-3.5 ${
          isCollapsed ? 'hidden sm:block' : 'block'
        }`}
      >
        {isEditMode ? (
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => onEdit(product)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-500"
            >
              <Pencil className="h-4 w-4" />
              Edit Sample
            </button>
            <button
              onClick={() => onDelete(product)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-red-600/25 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-100"
              title="Delete sample"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onRequestUnlock}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-900/15 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 shadow-2xs transition hover:bg-amber-50"
          >
            <Lock className="h-3.5 w-3.5 text-amber-600" />
            Unlock Edit Mode to modify or upload photo
          </button>
        )}
      </div>
    </aside>
  );
}

function SpecTile({
  icon: Icon,
  label,
  value,
  mono,
  accent,
}: {
  icon: typeof Scale;
  label: string;
  value: string;
  mono?: boolean;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-amber-900/10 bg-white px-3 py-2.5 shadow-2xs">
      <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-stone-400">
        <Icon className="h-3 w-3 text-amber-600/70" />
        <span>{label}</span>
      </div>
      <p
        className={`mt-1 truncate text-sm font-semibold ${
          mono ? 'font-mono-tech' : ''
        } ${accent ? 'text-amber-700' : 'text-stone-800'}`}
        title={value}
      >
        {value}
      </p>
    </div>
  );
}
