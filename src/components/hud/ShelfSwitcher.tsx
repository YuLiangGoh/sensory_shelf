import { ChevronLeft, ChevronRight, Plus, Palette } from 'lucide-react';
import {
  DEFAULT_SHELF_NAME,
  SHELF_STYLE_THEMES,
  type CoffeeProduct,
  type ShelfConfig,
} from '../../types/coffee';

interface ShelfSwitcherProps {
  shelves: ShelfConfig[];
  activeShelfName: string;
  products: CoffeeProduct[];
  isEditMode: boolean;
  onSelectShelf: (shelfName: string) => void;
  onNewShelfClick: () => void;
  onEditShelfStyleClick: (shelf: ShelfConfig) => void;
}

export function ShelfSwitcher({
  shelves,
  activeShelfName,
  products,
  isEditMode,
  onSelectShelf,
  onNewShelfClick,
  onEditShelfStyleClick,
}: ShelfSwitcherProps) {
  const activeIdx = Math.max(
    0,
    shelves.findIndex((s) => s.name === activeShelfName)
  );
  const canPrev = activeIdx > 0;
  const canNext = activeIdx < shelves.length - 1;

  const counts = new Map<string, number>();
  for (const p of products) {
    const key = p.shelf_name || DEFAULT_SHELF_NAME;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return (
    <>
      {/* Left / Right Subtle Edge Glide Arrows (when > 1 shelf) */}
      {shelves.length > 1 && (
        <>
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => canPrev && onSelectShelf(shelves[activeIdx - 1].name)}
            title="Previous shelf (←)"
            className="fixed left-4 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-amber-900/12 bg-white/85 p-2.5 text-stone-700 shadow-md backdrop-blur-md transition hover:scale-105 hover:bg-white disabled:pointer-events-none disabled:opacity-25 sm:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => canNext && onSelectShelf(shelves[activeIdx + 1].name)}
            title="Next shelf (→)"
            className="fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-amber-900/12 bg-white/85 p-2.5 text-stone-700 shadow-md backdrop-blur-md transition hover:scale-105 hover:bg-white disabled:pointer-events-none disabled:opacity-25 sm:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      {/* Bottom Floating Shelf Pill Dock */}
      <div className="fixed bottom-3 left-1/2 z-20 flex max-w-[94vw] -translate-x-1/2 items-center gap-1 rounded-full border border-amber-900/12 bg-[#fffcf7]/94 p-1.5 shadow-xl backdrop-blur-xl sm:bottom-4 sm:gap-1.5">
        {shelves.length > 1 && (
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => canPrev && onSelectShelf(shelves[activeIdx - 1].name)}
            className="rounded-full p-1.5 text-stone-500 transition hover:bg-amber-100/70 hover:text-stone-800 disabled:opacity-30 sm:hidden"
            title="Previous shelf"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}

        <div className="flex max-w-[68vw] items-center gap-1 overflow-x-auto px-0.5">
          {shelves.map((shelf) => {
            const isActive = shelf.name === activeShelfName;
            const theme = SHELF_STYLE_THEMES[shelf.style] ?? SHELF_STYLE_THEMES.birch;
            const count = counts.get(shelf.name) ?? 0;

            return (
              <div key={shelf.name} className="flex items-center">
                <button
                  type="button"
                  onClick={() => onSelectShelf(shelf.name)}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-stone-600 hover:bg-amber-100/60 hover:text-stone-900'
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full border ${
                      isActive ? 'border-white/70' : 'border-amber-900/20'
                    }`}
                    style={{ backgroundColor: theme.swatch }}
                  />
                  <span>{shelf.name}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 font-mono-tech text-[10px] ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-amber-900/8 text-stone-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>

                {isEditMode && isActive && (
                  <button
                    type="button"
                    onClick={() => onEditShelfStyleClick(shelf)}
                    className="ml-0.5 rounded-full p-1.5 text-stone-500 transition hover:bg-amber-100 hover:text-amber-800"
                    title="Change shelf wood/color style"
                  >
                    <Palette className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {shelves.length > 1 && (
          <button
            type="button"
            disabled={!canNext}
            onClick={() => canNext && onSelectShelf(shelves[activeIdx + 1].name)}
            className="rounded-full p-1.5 text-stone-500 transition hover:bg-amber-100/70 hover:text-stone-800 disabled:opacity-30 sm:hidden"
            title="Next shelf"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}

        {isEditMode && (
          <>
            <div className="mx-0.5 h-5 w-px bg-amber-900/12" />
            <button
              type="button"
              onClick={onNewShelfClick}
              className="flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-200"
              title="Add a new shelf"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Shelf</span>
            </button>
          </>
        )}
      </div>
    </>
  );
}
