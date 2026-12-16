import { useRef, useState, type DragEvent } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { compressImageFile, type CompressedImage } from '../../services/imageUtils';

interface ImageUploaderProps {
  currentUrl: string;
  onImageCompressed: (img: CompressedImage | null) => void;
  onUrlChange: (url: string) => void;
}

export function ImageUploader({
  currentUrl,
  onImageCompressed,
  onUrlChange,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [metaText, setMetaText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a PNG, JPG, or WebP image.');
      return;
    }

    setProcessing(true);
    setError(null);
    try {
      const compressed = await compressImageFile(file, 800, 0.82);
      setMetaText(`${compressed.width}×${compressed.height}px · ${compressed.sizeKB} KB`);
      onImageCompressed(compressed);
      onUrlChange(compressed.dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image');
    } finally {
      setProcessing(false);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    void handleFile(e.dataTransfer.files?.[0]);
  }

  function handleClear() {
    setMetaText(null);
    setError(null);
    onImageCompressed(null);
    onUrlChange('');
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-stone-700">
          Reference Photo (shown in Inspector Drawer)
        </label>
        {metaText && (
          <span className="font-mono-tech text-[11px] font-medium text-emerald-700">
            Compressed: {metaText}
          </span>
        )}
      </div>

      {currentUrl ? (
        <div className="relative overflow-hidden rounded-xl border border-amber-900/15 bg-stone-100">
          <img
            src={currentUrl}
            alt="Product preview"
            className="h-36 w-full object-cover"
          />
          <div className="absolute right-2 top-2 flex gap-1.5">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-stone-800 shadow-sm backdrop-blur hover:bg-white"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg bg-red-600/90 p-1 text-white shadow-sm backdrop-blur hover:bg-red-500"
              title="Remove image"
            >
              <X className="h-4 w-4" />
            </button>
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
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-6 text-center transition ${
            isDragging
              ? 'border-amber-500 bg-amber-50'
              : 'border-amber-900/20 bg-[#faf4eb]/70 hover:border-amber-500 hover:bg-amber-50/60'
          }`}
        >
          {processing ? (
            <Loader2 className="h-6 w-6 animate-spin text-amber-600" />
          ) : (
            <Upload className="h-6 w-6 text-amber-700/70" />
          )}
          <p className="mt-2 text-xs font-semibold text-stone-700">
            {processing ? 'Compressing image…' : 'Drop a photo here or click to browse'}
          </p>
          <p className="mt-0.5 text-[11px] text-stone-500">
            Auto-resized to 800px JPEG for fast Google Drive upload
          </p>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      {/* Optional direct image URL field */}
      <div className="flex items-center gap-2 rounded-xl border border-amber-900/12 bg-white px-3 py-1.5">
        <ImageIcon className="h-3.5 w-3.5 shrink-0 text-stone-400" />
        <input
          type="url"
          value={currentUrl.startsWith('data:') ? '' : currentUrl}
          onChange={(e) => {
            onImageCompressed(null);
            setMetaText(null);
            onUrlChange(e.target.value);
          }}
          placeholder="Or paste an image URL (Google Drive / HTTPS)…"
          className="w-full bg-transparent text-xs text-stone-800 placeholder-stone-400 outline-none"
        />
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
