import { useEffect, useState, type FormEvent } from 'react';
import { X, Layers, Trash2 } from 'lucide-react';
import {
  SHELF_STYLE_LIST,
  type ShelfConfig,
  type ShelfStyle,
} from '../../types/coffee';

interface ShelfModalProps {
  isOpen: boolean;
  editingShelf: ShelfConfig | null;
  existingNames: string[];
  canDeleteEditingShelf: boolean;
  onClose: () => void;
  onCreate: (name: string, style: ShelfStyle) => void;
  onUpdateStyle: (name: string, style: ShelfStyle) => void;
  onDeleteEmpty: (name: string) => void;
}

export function ShelfModal({
  isOpen,
  editingShelf,
  existingNames,
  canDeleteEditingShelf,
  onClose,
  onCreate,
  onUpdateStyle,
  onDeleteEmpty,
}: ShelfModalProps) {
  const [name, setName] = useState('');
  const [style, setStyle] = useState<ShelfStyle>('birch');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (editingShelf) {
      setName(editingShelf.name);
      setStyle(editingShelf.style);
    } else {
      setName('');
      setStyle('matcha');
    }
  }, [isOpen, editingShelf]);

  if (!isOpen) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (editingShelf) {
      onUpdateStyle(editingShelf.name, style);
      onClose();
      return;
    }

    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a shelf name (e.g. Cold Brew, Roasted Beans).');
      return;
    }
    if (existingNames.some((n) => n.toLowerCase() === trimmed.toLowerCase())) {
      setError('A shelf with that name already exists.');
      return;
    }

    onCreate(trimmed, style);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/45 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-amber-900/12 bg-[#fffcf7] p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-800">
                {editingShelf ? `Style “${editingShelf.name}”` : 'Create New Shelf'}
              </h2>
              <p className="text-xs text-stone-500">
                {editingShelf
                  ? 'Pick a cozy wood or pastel finish for this shelf'
                  : 'Organize coffees by category, origin, or R&D trial'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1 text-stone-400 hover:bg-amber-100/70 hover:text-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {!editingShelf && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Shelf Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Cold Brew, Roasted Beans, Competitors"
                autoFocus
                className="w-full rounded-xl border border-amber-900/15 bg-white px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:border-amber-500"
              />
            </div>
          )}

          <div>
            <label className="mb-2 block text-xs font-semibold text-stone-700">
              Wood &amp; Accent Style
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SHELF_STYLE_LIST.map((theme) => {
                const active = style === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setStyle(theme.id)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                      active
                        ? 'border-amber-600 bg-amber-50 text-amber-950 shadow-2xs'
                        : 'border-amber-900/12 bg-white text-stone-700 hover:border-amber-500/60'
                    }`}
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-full border border-black/10"
                      style={{ backgroundColor: theme.swatch }}
                    />
                    <span className="text-xs font-semibold">{theme.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-red-600/25 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between pt-2">
            {editingShelf && canDeleteEditingShelf ? (
              <button
                type="button"
                onClick={() => {
                  onDeleteEmpty(editingShelf.name);
                  onClose();
                }}
                className="flex items-center gap-1.5 rounded-xl border border-red-600/25 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove Empty Shelf
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-amber-900/15 px-4 py-2 text-sm font-medium text-stone-600 hover:bg-amber-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-amber-500"
              >
                {editingShelf ? 'Save Style' : 'Add Shelf'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
