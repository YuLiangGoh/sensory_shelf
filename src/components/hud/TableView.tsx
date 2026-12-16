import { Download, Pencil, Trash2, RotateCcw, MapPin, Coffee } from 'lucide-react';
import {
  computeShelfLife,
  statusLabel,
  type CoffeeProduct,
} from '../../types/coffee';
import { parseImageUrls } from '../../services/imageUtils';
import { ProductImage } from '../common/ProductImage';

interface TableViewProps {
  products: CoffeeProduct[];
  selectedId: string | null;
  isEditMode: boolean;
  isLive: boolean;
  onSelect: (product: CoffeeProduct) => void;
  onEdit: (product: CoffeeProduct) => void;
  onDelete: (product: CoffeeProduct) => void;
  onResetDemo: () => void;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function exportProductsToCsv(products: CoffeeProduct[]) {
  const headers = [
    'id',
    'product_name',
    'batch_code',
    'packaging_type',
    'weight',
    'price',
    'origin',
    'roast_process',
    'taste',
    'storage_condition',
    'shelf_date',
    'shelf_life_days',
    'status',
    'elapsed',
    'shelf_name',
    'shelf_row',
    'shelf_slot',
    'remarks',
    'updated_by',
    'updated_at',
  ];

  const rows = products.map((p) => {
    const metrics = computeShelfLife(p.shelf_date, p.shelf_life_days);
    return [
      p.id,
      p.product_name,
      p.batch_code,
      p.packaging_type,
      p.weight,
      p.price,
      p.origin,
      p.roast_process,
      p.taste,
      p.storage_condition,
      p.shelf_date,
      p.shelf_life_days,
      statusLabel(metrics.status),
      metrics.formattedElapsed,
      p.shelf_name || 'Main Shelf',
      p.shelf_row,
      p.shelf_slot,
      p.remarks,
      p.updated_by,
      p.updated_at,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sensory_shelf_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function TableView({
  products,
  selectedId,
  isEditMode,
  isLive,
  onSelect,
  onEdit,
  onDelete,
  onResetDemo,
}: TableViewProps) {
  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-[#f6eee2] pt-14">
      {/* Sub-header toolbar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-amber-900/10 bg-[#fffbf5]/80 px-4 py-3 sm:px-6 sm:py-3.5">
        <div>
          <h2 className="text-sm font-bold text-stone-800">
            R&amp;D Sample Ledger
          </h2>
          <p className="text-xs text-stone-500">
            Tap any sample to inspect specs &amp; live shelf-life timer
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!isLive && (
            <button
              onClick={onResetDemo}
              className="flex items-center gap-1.5 rounded-xl border border-amber-900/12 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-amber-50"
              title="Reset local demo dataset"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset Demo Data</span>
              <span className="sm:hidden">Reset</span>
            </button>
          )}
          <button
            onClick={() => exportProductsToCsv(products)}
            className="flex items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-500 sm:px-3.5"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="min-h-0 flex-1 overflow-y-auto scroll-smooth-touch px-3 py-3 pb-24 sm:px-6 sm:py-4">
        {/* Mobile Card View (< md) */}
        <div className="space-y-2.5 md:hidden">
          {products.length === 0 ? (
            <div className="rounded-2xl border border-amber-900/10 bg-white px-4 py-12 text-center text-sm text-stone-400">
              No coffee samples match your current filters.
            </div>
          ) : (
            products.map((p) => {
              const metrics = computeShelfLife(p.shelf_date, p.shelf_life_days);
              const isSelected = selectedId === p.id;
              const statusClasses = {
                fresh: 'bg-emerald-50 text-emerald-700 border-emerald-600/25',
                check_soon: 'bg-amber-50 text-amber-700 border-amber-600/25',
                expired: 'bg-red-50 text-red-700 border-red-600/25',
              }[metrics.status];

              return (
                <div
                  key={p.id}
                  onClick={() => onSelect(p)}
                  className={`cursor-pointer rounded-2xl border p-3.5 shadow-2xs transition ${
                    isSelected
                      ? 'border-amber-500 bg-amber-50/90'
                      : 'border-amber-900/10 bg-white active:bg-[#faf4eb]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-900/10 bg-[#f6eee2]">
                        {(() => {
                          const imgs = parseImageUrls(p.image_urls ?? p.image_url);
                          if (imgs.length === 0) {
                            return <Coffee className="h-4 w-4 text-amber-600/60" />;
                          }
                          return (
                            <>
                              <ProductImage
                                src={imgs[0]}
                                alt={p.product_name}
                                className="h-full w-full object-contain p-0.5"
                              />
                              {imgs.length > 1 && (
                                <span className="absolute bottom-0.5 right-0.5 rounded bg-stone-900/75 px-1 font-mono-tech text-[8px] font-bold text-white">
                                  +{imgs.length - 1}
                                </span>
                              )}
                            </>
                          );
                        })()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 font-mono-tech text-[10px] text-stone-500">
                          <MapPin className="h-2.5 w-2.5 text-amber-600" />
                          <span>
                            {p.shelf_name || 'Main Shelf'} · R{p.shelf_row}·S{p.shelf_slot}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-sm font-bold text-stone-800">
                          {p.product_name}
                        </p>
                        <p className="truncate text-xs text-stone-500">
                          {p.origin || 'R&D Sample'} · {p.weight || '—'}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusClasses}`}
                    >
                      {statusLabel(metrics.status)}
                    </span>
                  </div>

                  {p.taste && (
                    <p className="mt-2 line-clamp-1 text-xs text-stone-500">
                      {p.taste}
                    </p>
                  )}

                  <div className="mt-2.5 flex items-center justify-between border-t border-amber-900/8 pt-2 text-[11px] font-mono-tech">
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-amber-700">
                        {p.price || '—'}
                      </span>
                      <span className="text-stone-400">·</span>
                      <span className="text-stone-600">
                        {metrics.formattedElapsed} ({metrics.formattedRemaining})
                      </span>
                    </div>

                    {isEditMode && (
                      <div
                        className="flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => onEdit(p)}
                          className="rounded-lg p-1.5 text-stone-500 hover:bg-amber-100 hover:text-amber-700"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => onDelete(p)}
                          className="rounded-lg p-1.5 text-stone-500 hover:bg-red-50 hover:text-red-600"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Spreadsheet Table (>= md) */}
        <div className="hidden overflow-x-auto rounded-2xl border border-amber-900/10 bg-white shadow-sm md:block">
          <table className="w-full min-w-[960px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-amber-900/10 bg-[#faf4eb] text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                <th className="px-4 py-3">Pos</th>
                <th className="px-4 py-3">Product &amp; Batch</th>
                <th className="px-4 py-3">Photo</th>
                <th className="px-4 py-3">Weight</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Origin</th>
                <th className="px-4 py-3">Taste Profile</th>
                <th className="px-4 py-3">Storage</th>
                <th className="px-4 py-3">Shelf Time</th>
                <th className="px-4 py-3">Status</th>
                {isEditMode && <th className="px-4 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-900/8">
              {products.length === 0 ? (
                <tr>
                  <td
                    colSpan={isEditMode ? 11 : 10}
                    className="px-4 py-12 text-center text-sm text-stone-400"
                  >
                    No coffee samples match your current filters.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const metrics = computeShelfLife(p.shelf_date, p.shelf_life_days);
                  const isSelected = selectedId === p.id;
                  const statusClasses = {
                    fresh: 'bg-emerald-50 text-emerald-700 border-emerald-600/25',
                    check_soon: 'bg-amber-50 text-amber-700 border-amber-600/25',
                    expired: 'bg-red-50 text-red-700 border-red-600/25',
                  }[metrics.status];

                  return (
                    <tr
                      key={p.id}
                      onClick={() => onSelect(p)}
                      className={`cursor-pointer transition ${
                        isSelected
                          ? 'bg-amber-50/90'
                          : 'hover:bg-[#faf4eb]/70'
                      }`}
                    >
                      <td className="px-4 py-3 font-mono-tech text-stone-500">
                        <span className="block font-sans text-[11px] font-medium text-stone-700">
                          {p.shelf_name || 'Main Shelf'}
                        </span>
                        R{p.shelf_row}·S{p.shelf_slot}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-stone-800">{p.product_name}</p>
                        <p className="font-mono-tech text-[11px] text-stone-400">
                          {p.batch_code || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-amber-900/10 bg-[#f6eee2]">
                          {(() => {
                            const imgs = parseImageUrls(p.image_urls ?? p.image_url);
                            if (imgs.length === 0) {
                              return <Coffee className="h-4 w-4 text-amber-600/60" />;
                            }
                            return (
                              <>
                                <ProductImage
                                  src={imgs[0]}
                                  alt={p.product_name}
                                  className="h-full w-full object-contain p-0.5"
                                />
                                {imgs.length > 1 && (
                                  <span className="absolute bottom-0.5 right-0.5 rounded bg-stone-900/75 px-1 font-mono-tech text-[8px] font-bold text-white">
                                    +{imgs.length - 1}
                                  </span>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono-tech text-stone-600">
                        {p.weight || '—'}
                      </td>
                      <td className="px-4 py-3 font-mono-tech font-semibold text-amber-700">
                        {p.price || '—'}
                      </td>
                      <td className="max-w-[140px] truncate px-4 py-3 text-stone-600">
                        {p.origin || '—'}
                      </td>
                      <td className="max-w-[200px] truncate px-4 py-3 text-stone-500">
                        {p.taste || '—'}
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {p.storage_condition}
                      </td>
                      <td className="px-4 py-3 font-mono-tech text-stone-800">
                        {metrics.formattedElapsed}
                        <span className="block text-[10px] text-stone-400">
                          {metrics.formattedRemaining}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusClasses}`}
                        >
                          {statusLabel(metrics.status)}
                        </span>
                      </td>
                      {isEditMode && (
                        <td
                          className="px-4 py-3 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => onEdit(p)}
                              className="rounded-lg p-1.5 text-stone-500 hover:bg-amber-100 hover:text-amber-700"
                              title="Edit"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => onDelete(p)}
                              className="rounded-lg p-1.5 text-stone-500 hover:bg-red-50 hover:text-red-600"
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
