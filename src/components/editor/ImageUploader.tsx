import { useEffect, useRef, useState, type DragEvent } from 'react';
import {
  Upload,
  X,
  Image as ImageIcon,
  Loader2,
  Plus,
  Star,
} from 'lucide-react';
import { compressImageFile, type CompressedImage } from '../../services/imageUtils';
import { ProductImage } from '../common/ProductImage';

export interface EditableImageItem {
  id: string;
  previewUrl: string;
  remoteUrl?: string;
  compressed?: CompressedImage;
}

interface ImageUploaderProps {
  items: EditableImageItem[];
  onChange: (items: EditableImageItem[]) => void;
  maxImages?: number;
}

export function ImageUploader({
  items,
  onChange,
  maxImages = 8,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [urlDraft, setUrlDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (activeIdx >= items.length) {
      setActiveIdx(Math.max(0, items.length - 1));
    }
  }, [items.length, activeIdx]);

  async function handleFiles(fileList: FileList | File[] | null | undefined) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      setError('Please select PNG, JPG, or WebP image files.');
      return;
    }

    const remainingSlots = Math.max(0, maxImages - items.length);
    if (remainingSlots === 0) {
      setError(`Maximum of ${maxImages} photos per product.`);
      return;
    }

    const toProcess = files.slice(0, remainingSlots);
    setProcessing(true);
    setError(null);
    try {
      const compressedList = await Promise.all(
        toProcess.map((file) => compressImageFile(file, 900, 0.84))
      );
      const newItems: EditableImageItem[] = compressedList.map((c) => ({
        id: c.id,
        previewUrl: c.dataUrl,
        compressed: c,
      }));
      const next = [...items, ...newItems];
      onChange(next);
      setActiveIdx(items.length); // Focus the first newly added photo
      if (files.length > remainingSlots) {
        setError(`Added ${remainingSlots} photo(s). Limit is ${maxImages} photos per sample.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image');
    } finally {
      setProcessing(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    void handleFiles(e.dataTransfer.files);
  }

  function handleAddUrl() {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    if (items.length >= maxImages) {
      setError(`Maximum of ${maxImages} photos per product.`);
      return;
    }
    const newItem: EditableImageItem = {
      id: `url_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      previewUrl: trimmed,
      remoteUrl: trimmed,
    };
    onChange([...items, newItem]);
    setActiveIdx(items.length);
    setUrlDraft('');
    setError(null);
  }

  function handleRemove(index: number) {
    const next = items.filter((_, i) => i !== index);
    onChange(next);
    setError(null);
  }

  function handleMakeCover(index: number) {
    if (index <= 0 || index >= items.length) return;
    const chosen = items[index];
    const next = [chosen, ...items.filter((_, i) => i !== index)];
    onChange(next);
    setActiveIdx(0);
  }

  const activeItem = items[activeIdx];

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-stone-700">
          Product Photos (Cover floats on shelf · {items.length}/{maxImages})
        </label>
        {activeItem?.compressed && (
          <span className="font-mono-tech text-[11px] font-medium text-emerald-700">
            {activeItem.compressed.width}×{activeItem.compressed.height} · {activeItem.compressed.sizeKB} KB
          </span>
        )}
      </div>

      {items.length > 0 && activeItem ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`space-y-2.5 rounded-2xl border bg-[#f5ede0] p-2.5 shadow-2xs transition ${
            isDragging
              ? 'border-amber-500 ring-2 ring-amber-400/40'
              : 'border-amber-900/15'
          }`}
        >
          {/* Active Hero Preview */}
          <div className="relative flex h-52 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-[#fffdf9] to-[#f4eadc]">
            <ProductImage
              src={activeItem.previewUrl}
              alt="Product preview"
              className="max-h-full max-w-full rounded-lg object-contain p-2 drop-shadow-[0_8px_18px_rgba(45,28,16,0.16)]"
            />

            {/* Cover Badge / Set as Cover */}
            <div className="absolute left-2.5 top-2.5 z-10">
              {activeIdx === 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-600/95 px-2.5 py-1 text-[10px] font-bold text-white shadow-xs backdrop-blur">
                  <Star className="h-3 w-3 fill-current" />
                  Shelf Cover
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleMakeCover(activeIdx)}
                  className="inline-flex items-center gap-1 rounded-full border border-amber-900/15 bg-white/92 px-2.5 py-1 text-[10px] font-semibold text-stone-700 shadow-xs backdrop-blur transition hover:bg-amber-50 hover:text-amber-800"
                >
                  <Star className="h-3 w-3" />
                  Set as Cover
                </button>
              )}
            </div>

            {/* Remove Active Photo */}
            <button
              type="button"
              onClick={() => handleRemove(activeIdx)}
              className="absolute right-2.5 top-2.5 z-10 rounded-full bg-red-600/90 p-1.5 text-white shadow-sm backdrop-blur transition hover:bg-red-500"
              title="Remove this photo"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Thumbnail Strip + Add More Button */}
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
            {items.map((item, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <div key={item.id} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border-2 bg-white p-1 transition ${
                      isSelected
                        ? 'border-amber-500 shadow-sm'
                        : 'border-white/80 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <ProductImage
                      src={item.previewUrl}
                      alt={`Photo ${idx + 1}`}
                      className="h-full w-full rounded-md object-contain"
                    />
                    {idx === 0 && (
                      <span
                        title="Shelf cover photo"
                        className="absolute bottom-0.5 left-0.5 rounded bg-amber-600 px-1 py-0.2 text-[8px] font-bold uppercase text-white"
                      >
                        Cover
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(idx);
                    }}
                    className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-stone-800/85 text-white shadow-xs transition hover:bg-red-600"
                    title="Remove photo"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>
              );
            })}

            {items.length < maxImages && (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={processing}
                className="flex h-14 w-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border border-dashed border-amber-900/25 bg-white/75 text-[10px] font-semibold text-amber-800 transition hover:border-amber-500 hover:bg-amber-50 disabled:opacity-50"
                title="Add more photos"
              >
                {processing ? (
                  <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>Add</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-7 text-center transition ${
            isDragging
              ? 'border-amber-500 bg-amber-50'
              : 'border-amber-900/20 bg-gradient-to-b from-[#faf4eb] to-[#f4eadc]/70 hover:border-amber-500 hover:bg-amber-50/60'
          }`}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white bg-white/90 text-amber-700 shadow-xs">
            {processing ? (
              <Loader2 className="h-5 w-5 animate-spin text-amber-600" />
            ) : (
              <Upload className="h-5 w-5" />
            )}
          </div>
          <p className="mt-2.5 text-xs font-semibold text-stone-700">
            {processing
              ? 'Processing photos…'
              : 'Drop one or multiple photos here, or click to browse'}
          </p>
          <p className="mt-0.5 text-[11px] text-stone-500">
            First photo floats on the shelf · Supports up to {maxImages} photos per sample
          </p>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => void handleFiles(e.target.files)}
      />

      {/* Optional direct image URL field */}
      <div className="flex items-center gap-2 rounded-xl border border-amber-900/12 bg-white px-3 py-1.5">
        <ImageIcon className="h-3.5 w-3.5 shrink-0 text-stone-400" />
        <input
          type="url"
          value={urlDraft}
          onChange={(e) => setUrlDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddUrl();
            }
          }}
          placeholder="Or paste an image URL (Google Drive / HTTPS) and click Add…"
          className="w-full bg-transparent text-xs text-stone-800 placeholder-stone-400 outline-none"
        />
        {urlDraft.trim() && (
          <button
            type="button"
            onClick={handleAddUrl}
            className="shrink-0 rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800 transition hover:bg-amber-200"
          >
            Add
          </button>
        )}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
