import { useEffect, useState, type FormEvent } from 'react';
import { X, Loader2, Save, MapPin } from 'lucide-react';
import {
  COLOR_PRESETS,
  DEFAULT_SHELF_NAME,
  PACKAGING_OPTIONS,
  SHELF_ROWS,
  SHELF_SLOTS,
  STORAGE_OPTIONS,
  type CoffeeProduct,
  type CoffeeProductInput,
  type PackagingType,
  type ShelfConfig,
  type StorageCondition,
} from '../../types/coffee';
import type { CompressedImage } from '../../services/imageUtils';
import { ImageUploader } from './ImageUploader';

interface ProductFormModalProps {
  isOpen: boolean;
  editingProduct: CoffeeProduct | null;
  initialSlot?: { shelfName: string; row: number; slot: number } | null;
  activeShelfName: string;
  shelves: ShelfConfig[];
  allProducts: CoffeeProduct[];
  editorName: string;
  onClose: () => void;
  onSave: (input: CoffeeProductInput) => Promise<void>;
}

function todayIso(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function ProductFormModal({
  isOpen,
  editingProduct,
  initialSlot,
  activeShelfName,
  shelves,
  allProducts,
  editorName,
  onClose,
  onSave,
}: ProductFormModalProps) {
  const [productName, setProductName] = useState('');
  const [weight, setWeight] = useState('');
  const [taste, setTaste] = useState('');
  const [price, setPrice] = useState('');
  const [origin, setOrigin] = useState('');
  const [remarks, setRemarks] = useState('');
  const [packagingType, setPackagingType] = useState<PackagingType>('kraft_bag');
  const [color, setColor] = useState('#d8a46f');
  const [batchCode, setBatchCode] = useState('');
  const [roastProcess, setRoastProcess] = useState('');
  const [storageCondition, setStorageCondition] = useState<StorageCondition>('Ambient 25°C');
  const [shelfDate, setShelfDate] = useState(todayIso());
  const [shelfLifeDays, setShelfLifeDays] = useState(90);
  const [shelfName, setShelfName] = useState(DEFAULT_SHELF_NAME);
  const [shelfRow, setShelfRow] = useState(1);
  const [shelfSlot, setShelfSlot] = useState(1);
  const [imageUrl, setImageUrl] = useState('');
  const [compressedImg, setCompressedImg] = useState<CompressedImage | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setCompressedImg(null);

    if (editingProduct) {
      setProductName(editingProduct.product_name);
      setWeight(editingProduct.weight);
      setTaste(editingProduct.taste);
      setPrice(editingProduct.price);
      setOrigin(editingProduct.origin);
      setRemarks(editingProduct.remarks);
      setPackagingType(editingProduct.packaging_type);
      setColor(editingProduct.color || '#d8a46f');
      setBatchCode(editingProduct.batch_code);
      setRoastProcess(editingProduct.roast_process);
      setStorageCondition(editingProduct.storage_condition);
      setShelfDate(editingProduct.shelf_date || todayIso());
      setShelfLifeDays(editingProduct.shelf_life_days || 90);
      setShelfName(editingProduct.shelf_name || DEFAULT_SHELF_NAME);
      setShelfRow(editingProduct.shelf_row);
      setShelfSlot(editingProduct.shelf_slot);
      setImageUrl(editingProduct.image_url);
    } else {
      const targetShelf = initialSlot?.shelfName || activeShelfName || DEFAULT_SHELF_NAME;
      let defaultRow = initialSlot?.row ?? 1;
      let defaultSlot = initialSlot?.slot ?? 1;
      if (!initialSlot) {
        const occupied = new Set(
          allProducts
            .filter((p) => (p.shelf_name || DEFAULT_SHELF_NAME) === targetShelf)
            .map((p) => `${p.shelf_row}-${p.shelf_slot}`)
        );
        outer: for (const r of SHELF_ROWS) {
          for (const s of SHELF_SLOTS) {
            if (!occupied.has(`${r}-${s}`)) {
              defaultRow = r;
              defaultSlot = s;
              break outer;
            }
          }
        }
      }
      setProductName('');
      setWeight('240ml');
      setTaste('');
      setPrice('');
      setOrigin('');
      setRemarks('');
      setPackagingType('kraft_bag');
      setColor('#d8a46f');
      setBatchCode('');
      setRoastProcess('');
      setStorageCondition('Chilled 4°C');
      setShelfDate(todayIso());
      setShelfLifeDays(90);
      setShelfName(targetShelf);
      setShelfRow(defaultRow);
      setShelfSlot(defaultSlot);
      setImageUrl('');
    }
  }, [isOpen, editingProduct, initialSlot, activeShelfName, allProducts]);

  if (!isOpen) return null;

  const occupiedMap = new Map<string, CoffeeProduct>();
  for (const p of allProducts) {
    if (editingProduct && p.id === editingProduct.id) continue;
    if ((p.shelf_name || DEFAULT_SHELF_NAME) !== shelfName) continue;
    occupiedMap.set(`${p.shelf_row}-${p.shelf_slot}`, p);
  }

  const slotConflict = occupiedMap.get(`${shelfRow}-${shelfSlot}`);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!productName.trim()) {
      setError('Product name is required.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({
        id: editingProduct?.id,
        product_name: productName.trim(),
        weight: weight.trim(),
        taste: taste.trim(),
        price: price.trim(),
        origin: origin.trim(),
        remarks: remarks.trim(),
        packaging_type: packagingType,
        color,
        batch_code: batchCode.trim(),
        roast_process: roastProcess.trim(),
        storage_condition: storageCondition,
        shelf_date: shelfDate,
        shelf_life_days: Math.max(1, Number(shelfLifeDays) || 90),
        shelf_name: shelfName || DEFAULT_SHELF_NAME,
        shelf_row: shelfRow,
        shelf_slot: shelfSlot,
        image_url: compressedImg ? '' : imageUrl.trim(),
        image_base64: compressedImg?.base64,
        image_mime_type: compressedImg?.mimeType,
        image_filename: compressedImg?.filename,
        updated_by: editorName || 'R&D Team',
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save sample');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/45 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-amber-900/12 bg-[#fffcf7] shadow-2xl sm:rounded-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-amber-900/10 px-4 py-3.5 sm:px-6 sm:py-4">
          <div>
            <h2 className="text-base font-bold text-stone-800">
              {editingProduct ? 'Edit Coffee Sample' : 'Add Coffee Sample to Shelf'}
            </h2>
            <p className="text-xs text-stone-500">
              Changes sync directly to the 3D shelf and backing spreadsheet
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-stone-400 hover:bg-amber-100/70 hover:text-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 space-y-5 overflow-y-auto scroll-smooth-touch px-4 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-5"
        >
          {/* Row 1: Name + Batch */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. Ethiopian Cold Brew V2"
                className="w-full rounded-xl border border-amber-900/15 bg-white px-3 py-2 text-sm text-stone-800 placeholder-stone-400 outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Batch / Formula Code
              </label>
              <input
                type="text"
                value={batchCode}
                onChange={(e) => setBatchCode(e.target.value)}
                placeholder="e.g. B26-12A"
                className="w-full rounded-xl border border-amber-900/15 bg-white px-3 py-2 font-mono-tech text-sm text-stone-800 placeholder-stone-400 outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* 3D Cute Object Picker (8 options) */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              3D Shelf Object Style
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PACKAGING_OPTIONS.map((opt) => {
                const active = packagingType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPackagingType(opt.value)}
                    className={`rounded-xl border px-3 py-2 text-left transition ${
                      active
                        ? 'border-amber-600 bg-amber-50 text-amber-950 shadow-2xs'
                        : 'border-amber-900/12 bg-white text-stone-700 hover:border-amber-500/60'
                    }`}
                  >
                    <p className="text-xs font-bold">{opt.label}</p>
                    <p className="mt-0.5 text-[10px] leading-tight text-stone-500">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3D Object Color Picker (Presets + Custom Hex) */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-stone-700">
                3D Object Color
              </label>
              <span className="font-mono-tech text-[11px] text-stone-500">
                {color.toUpperCase()}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-amber-900/10 bg-[#faf4eb] p-2.5">
              {COLOR_PRESETS.map((preset) => {
                const active = color.toLowerCase() === preset.hex.toLowerCase();
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => setColor(preset.hex)}
                    title={preset.name}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      active
                        ? 'scale-110 border-stone-900 ring-2 ring-amber-400/70'
                        : 'border-white shadow-xs hover:scale-105'
                    }`}
                    style={{ backgroundColor: preset.hex }}
                  />
                );
              })}
              {/* Custom color wheel picker */}
              <label
                title="Pick any custom color"
                className="ml-auto flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-900/15 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 hover:bg-amber-50"
              >
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span>Custom</span>
              </label>
            </div>
          </div>

          {/* Core Specs */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Weight / Vol
              </label>
              <input
                type="text"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="250g / 240ml"
                className="w-full rounded-xl border border-amber-900/15 bg-white px-3 py-2 font-mono-tech text-sm text-stone-800 outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Price
              </label>
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="RM 12.50"
                className="w-full rounded-xl border border-amber-900/15 bg-white px-3 py-2 font-mono-tech text-sm text-stone-800 outline-none focus:border-amber-500"
              />
            </div>
            <div className="col-span-2">
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Origin / Blend
              </label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="e.g. Ethiopia Yirgacheffe"
                className="w-full rounded-xl border border-amber-900/15 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Taste & Roast */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Taste / Sensory Notes (comma separated)
              </label>
              <input
                type="text"
                value={taste}
                onChange={(e) => setTaste(e.target.value)}
                placeholder="Jasmine, dark cocoa, bright acidity"
                className="w-full rounded-xl border border-amber-900/15 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Roast &amp; Process
              </label>
              <input
                type="text"
                value={roastProcess}
                onChange={(e) => setRoastProcess(e.target.value)}
                placeholder="Medium / Washed"
                className="w-full rounded-xl border border-amber-900/15 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Shelf-Life & Storage */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Storage Condition
              </label>
              <select
                value={storageCondition}
                onChange={(e) => setStorageCondition(e.target.value as StorageCondition)}
                className="w-full rounded-xl border border-amber-900/15 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-amber-500"
              >
                {STORAGE_OPTIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Date Placed on Shelf
              </label>
              <input
                type="date"
                value={shelfDate}
                onChange={(e) => setShelfDate(e.target.value)}
                className="w-full rounded-xl border border-amber-900/15 bg-white px-3 py-2 font-mono-tech text-sm text-stone-800 outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Target Shelf Life (days)
              </label>
              <input
                type="number"
                min={1}
                max={3650}
                value={shelfLifeDays}
                onChange={(e) => setShelfLifeDays(Number(e.target.value))}
                className="w-full rounded-xl border border-amber-900/15 bg-white px-3 py-2 font-mono-tech text-sm text-stone-800 outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Shelf Selector + Visual Shelf Slot Picker */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                <MapPin className="h-3.5 w-3.5 text-amber-600" />
                Shelf &amp; Position ({shelfName} · R{shelfRow} · S{shelfSlot})
              </label>
              <select
                value={shelfName}
                onChange={(e) => setShelfName(e.target.value)}
                className="rounded-lg border border-amber-900/15 bg-white px-2.5 py-1 text-xs font-semibold text-stone-700 outline-none focus:border-amber-500"
                aria-label="Select shelf"
              >
                {shelves.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            {slotConflict && (
              <p className="text-[11px] font-medium text-amber-700">
                Slot currently holds “{slotConflict.product_name}” on {shelfName}
              </p>
            )}
            <div className="space-y-1.5 rounded-2xl border border-amber-900/10 bg-[#faf4eb] p-3">
              {SHELF_ROWS.map((r) => (
                <div key={r} className="grid grid-cols-7 items-center gap-1.5">
                  <span className="font-mono-tech text-[10px] font-semibold text-stone-500">
                    ROW {r}
                  </span>
                  {SHELF_SLOTS.map((s) => {
                    const isSelected = shelfRow === r && shelfSlot === s;
                    const occupant = occupiedMap.get(`${r}-${s}`);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setShelfRow(r);
                          setShelfSlot(s);
                        }}
                        title={
                          occupant
                            ? `Occupied by ${occupant.product_name}`
                            : `Empty: Row ${r}, Slot ${s}`
                        }
                        className={`rounded-lg py-1.5 font-mono-tech text-[11px] transition ${
                          isSelected
                            ? 'bg-amber-600 font-bold text-white shadow-xs'
                            : occupant
                              ? 'border border-amber-900/12 bg-amber-100/70 text-amber-900 hover:border-amber-500'
                              : 'border border-dashed border-amber-900/20 bg-white text-stone-400 hover:border-amber-500 hover:text-stone-700'
                        }`}
                      >
                        {isSelected ? `S${s}` : occupant ? '●' : `S${s}`}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Photo Uploader */}
          <ImageUploader
            currentUrl={imageUrl}
            onImageCompressed={setCompressedImg}
            onUrlChange={setImageUrl}
          />

          {/* R&D Remarks */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              R&amp;D Remarks &amp; Observations
            </label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Sedimentation, pH, viscosity, aroma stability, competitor benchmark notes…"
              className="w-full rounded-xl border border-amber-900/15 bg-white px-3 py-2 text-sm text-stone-800 placeholder-stone-400 outline-none focus:border-amber-500"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-red-600/25 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 border-t border-amber-900/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-amber-900/15 px-4 py-2 text-sm font-medium text-stone-600 hover:bg-amber-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-500 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {editingProduct ? 'Save Changes' : 'Add to Shelf'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
