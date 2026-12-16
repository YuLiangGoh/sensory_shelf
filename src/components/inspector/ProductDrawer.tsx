import { useEffect, useMemo, useRef, useState } from 'react';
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
  ChevronLeft,
  ChevronRight,
  Maximize2,
  ImagePlus,
} from 'lucide-react';
import type { CoffeeProduct } from '../../types/coffee';
import { parseImageUrls } from '../../services/imageUtils';
import { ProductImage } from '../common/ProductImage';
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
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());
  const touchStartYRef = useRef<number | null>(null);

  const imageList = useMemo(
    () => (product ? parseImageUrls(product.image_urls ?? product.image_url) : []),
    [product]
  );

  useEffect(() => {
    setIsCollapsed(false);
    setLightboxOpen(false);
    setActiveImgIdx(0);
    setFailedUrls(new Set());
  }, [product?.id, product?.image_url]);

  useEffect(() => {
    if (activeImgIdx >= imageList.length) {
      setActiveImgIdx(0);
    }
  }, [imageList.length, activeImgIdx]);

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowLeft' && imageList.length > 1) {
        setActiveImgIdx((i) => (i - 1 + imageList.length) % imageList.length);
      } else if (e.key === 'ArrowRight' && imageList.length > 1) {
        setActiveImgIdx((i) => (i + 1) % imageList.length);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, imageList.length]);

  if (!product) return null;

  const activeUrl = imageList[activeImgIdx] ?? '';
  const hasValidImage = Boolean(activeUrl) && !failedUrls.has(activeUrl);
  const hasMultiple = imageList.length > 1;

  function goPrev(e?: React.MouseEvent) {
    e?.stopPropagation();
    if (imageList.length <= 1) return;
    setActiveImgIdx((i) => (i - 1 + imageList.length) % imageList.length);
  }

  function goNext(e?: React.MouseEvent) {
    e?.stopPropagation();
    if (imageList.length <= 1) return;
    setActiveImgIdx((i) => (i + 1) % imageList.length);
  }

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
    <>
      <aside
        aria-label="Coffee product details"
        className={`fixed bottom-0 left-0 right-0 z-30 flex w-full flex-col rounded-t-3xl border-t border-amber-900/12 bg-[#fffcf7]/97 shadow-2xl backdrop-blur-xl transition-all duration-200 sm:left-auto sm:top-14 sm:max-h-none sm:max-w-[420px] sm:rounded-none sm:border-l sm:border-t-0 ${
          isCollapsed ? 'max-h-[110px] sm:max-h-none' : 'max-h-[76dvh]'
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

        {/* Header */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={`flex shrink-0 items-start justify-between gap-3 px-4 py-2.5 sm:border-b sm:border-amber-900/10 sm:px-5 sm:py-4 ${
            isCollapsed
              ? 'pb-[max(0.75rem,env(safe-area-inset-bottom))]'
              : 'border-b border-amber-900/10'
          }`}
        >
          <div
            className="min-w-0 flex-1 cursor-pointer sm:cursor-default"
            onClick={() => {
              if (window.innerWidth < 640) setIsCollapsed((c) => !c);
            }}
          >
            <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] text-amber-700">
              <span className="rounded-md bg-amber-100 px-1.5 py-0.5 font-semibold">
                {product.batch_code || 'NO-BATCH'}
              </span>
              <span className="inline-flex items-center gap-1 text-stone-500">
                <MapPin className="h-3 w-3" />
                {product.shelf_name || 'Main Shelf'} · R{product.shelf_row} · S{product.shelf_slot}
              </span>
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

        {/* Scrollable Body */}
        <div
          className={`min-h-0 flex-1 space-y-4 overflow-y-auto scroll-smooth-touch px-4 py-4 sm:block sm:px-5 ${
            isCollapsed ? 'hidden sm:block' : 'block'
          }`}
        >
          {/* Studio Product Photo Preview & Multi-Image Carousel */}
          {imageList.length > 0 && hasValidImage ? (
            <div className="space-y-2">
              <div className="group relative overflow-hidden rounded-2xl border border-amber-900/12 bg-[#f4ece0] p-2 shadow-sm transition hover:border-amber-500/45 hover:shadow-md">
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="relative flex h-60 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-[#fffdf9] to-[#f4eadc] focus:outline-none sm:h-68"
                  title="Click to view full-size photo"
                >
                  <ProductImage
                    src={activeUrl}
                    alt={`${product.product_name} photo ${activeImgIdx + 1}`}
                    onAllFailed={() =>
                      setFailedUrls((prev) => new Set(prev).add(activeUrl))
                    }
                    className="max-h-full max-w-full rounded-lg object-contain p-2 drop-shadow-[0_10px_22px_rgba(45,28,16,0.18)] transition-transform duration-300 group-hover:scale-[1.03]"
                  />

                  {/* Expand Pill */}
                  <span className="absolute right-2.5 top-2.5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-stone-900/60 px-2.5 py-1 text-[11px] font-medium text-white shadow-sm backdrop-blur-md transition group-hover:bg-stone-900/80">
                    <Maximize2 className="h-3 w-3" />
                    <span>Expand</span>
                  </span>

                  {/* Photo Counter Pill */}
                  {hasMultiple && (
                    <span className="absolute left-2.5 top-2.5 z-20 rounded-full bg-stone-900/60 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-white backdrop-blur-md">
                      {activeImgIdx + 1} / {imageList.length}
                    </span>
                  )}
                </button>

                {/* Prev / Next Carousel Arrows */}
                {hasMultiple && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous photo"
                      className="absolute left-3.5 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/80 bg-white/90 p-1.5 text-stone-700 shadow-md backdrop-blur transition hover:scale-105 hover:bg-white"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next photo"
                      className="absolute right-3.5 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/80 bg-white/90 p-1.5 text-stone-700 shadow-md backdrop-blur transition hover:scale-105 hover:bg-white"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnail Strip when multiple photos exist */}
              {hasMultiple && (
                <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                  {imageList.map((url, idx) => (
                    <button
                      key={`${url}_${idx}`}
                      type="button"
                      onClick={() => setActiveImgIdx(idx)}
                      className={`flex h-13 w-13 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 bg-white p-1 transition ${
                        idx === activeImgIdx
                          ? 'border-amber-500 shadow-xs'
                          : 'border-amber-900/10 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <ProductImage
                        src={url}
                        alt={`Thumbnail ${idx + 1}`}
                        className="h-full w-full rounded-md object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-amber-900/18 bg-gradient-to-b from-[#faf4eb] to-[#f4eadc] px-5 py-7 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white bg-white/90 text-amber-600 shadow-xs">
                <Coffee className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-stone-700">
                  No Product Photo Yet
                </p>
                <p className="text-[11px] text-stone-500">
                  Upload photos to display them floating on the shelf and here in details
                </p>
              </div>
              {isEditMode && (
                <button
                  type="button"
                  onClick={() => onEdit(product)}
                  className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-500"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Upload Photos
                </button>
              )}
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
          <div className="flex items-center justify-between font-mono-tech text-[11px] text-stone-400">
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
              Unlock Edit Mode to modify or upload photos
            </button>
          )}
        </div>
      </aside>

      {/* Full-Screen Photo Lightbox */}
      {lightboxOpen && hasValidImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.product_name} full-size photo`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-stone-950/88 p-4 backdrop-blur-md sm:p-8"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-4 top-4 z-10 rounded-full border border-white/15 bg-white/10 p-2.5 text-white transition hover:bg-white/20"
            title="Close preview (Esc)"
            aria-label="Close preview"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90dvh] max-w-[92vw] flex-col items-center gap-3"
          >
            <div className="relative flex items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#faf6f0] p-3 shadow-2xl">
              <ProductImage
                src={activeUrl}
                alt={`${product.product_name} photo ${activeImgIdx + 1}`}
                className="max-h-[70dvh] max-w-[84vw] rounded-xl object-contain"
              />

              {hasMultiple && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-stone-900/10 bg-white/90 p-2 text-stone-800 shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-stone-900/10 bg-white/90 p-2 text-stone-800 shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {hasMultiple && (
              <div className="flex max-w-[88vw] items-center gap-2 overflow-x-auto rounded-2xl bg-stone-900/70 p-1.5 backdrop-blur-md">
                {imageList.map((url, idx) => (
                  <button
                    key={`lb_${url}_${idx}`}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 bg-white p-0.5 transition ${
                      idx === activeImgIdx
                        ? 'border-amber-400'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <ProductImage
                      src={url}
                      alt={`Photo ${idx + 1}`}
                      className="h-full w-full rounded-md object-contain"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/12 bg-stone-900/75 px-4 py-2 text-xs text-stone-200 shadow-lg backdrop-blur-md">
              <span className="font-semibold text-white">{product.product_name}</span>
              {hasMultiple && (
                <>
                  <span className="text-stone-500">·</span>
                  <span className="font-mono-tech text-stone-300">
                    {activeImgIdx + 1}/{imageList.length}
                  </span>
                </>
              )}
              {product.batch_code && (
                <>
                  <span className="text-stone-500">·</span>
                  <span className="font-mono-tech text-amber-300">{product.batch_code}</span>
                </>
              )}
              {product.weight && (
                <>
                  <span className="text-stone-500">·</span>
                  <span className="font-mono-tech">{product.weight}</span>
                </>
              )}
              {product.price && (
                <>
                  <span className="text-stone-500">·</span>
                  <span className="font-mono-tech font-semibold text-amber-400">
                    {product.price}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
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
