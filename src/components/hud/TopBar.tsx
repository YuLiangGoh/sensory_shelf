import { useState } from 'react';
import {
  Search,
  Lock,
  Unlock,
  Plus,
  RefreshCw,
  Box,
  Table2,
  RotateCcw,
  Coffee,
  Cloud,
  HardDrive,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { ShelfStatus, StorageCondition } from '../../types/coffee';
import type { SyncState } from '../../hooks/useShelfData';

export type ViewMode = '3d' | 'table';

interface TopBarProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: ShelfStatus | 'all';
  onStatusFilterChange: (s: ShelfStatus | 'all') => void;
  storageFilter: StorageCondition | 'all';
  onStorageFilterChange: (s: StorageCondition | 'all') => void;
  isEditMode: boolean;
  isLive: boolean;
  syncState: SyncState;
  totalCount: number;
  matchCount: number;
  onUnlockClick: () => void;
  onLockClick: () => void;
  onAddClick: () => void;
  onRefreshClick: () => void;
  onResetCameraClick: () => void;
}

export function TopBar({
  viewMode,
  onViewModeChange,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  storageFilter,
  onStorageFilterChange,
  isEditMode,
  isLive,
  syncState,
  totalCount,
  matchCount,
  onUnlockClick,
  onLockClick,
  onAddClick,
  onRefreshClick,
  onResetCameraClick,
}: TopBarProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'all' ||
    storageFilter !== 'all';

  return (
    <header className="fixed left-0 right-0 top-0 z-40 border-b border-amber-900/10 bg-[#fffbf5]/92 shadow-xs backdrop-blur-xl">
      <div className="flex h-14 items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4">
        {/* Brand + Sync Badge */}
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 shadow-xs">
            <Coffee className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0 leading-tight">
            <h1 className="truncate text-sm font-bold tracking-tight text-stone-800">
              Sensory Shelf
            </h1>
            <div className="flex items-center gap-1.5 text-[10px] text-stone-500">
              {isLive ? (
                <>
                  <Cloud className="h-2.5 w-2.5 shrink-0 text-emerald-600" />
                  <span className="hidden sm:inline">Google Sheets Live</span>
                  <span className="sm:hidden">Live</span>
                </>
              ) : (
                <>
                  <HardDrive className="h-2.5 w-2.5 shrink-0 text-amber-600" />
                  <span className="hidden sm:inline">Local Demo Mode</span>
                  <span className="sm:hidden">Demo</span>
                </>
              )}
              <span>·</span>
              <span className="font-mono-tech">
                {matchCount === totalCount
                  ? `${totalCount}`
                  : `${matchCount}/${totalCount}`}
                <span className="hidden sm:inline"> samples</span>
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Search & Filters */}
        <div className="hidden max-w-xl flex-1 items-center gap-2 md:flex">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search coffee, origin, taste notes, batch…"
              className="w-full rounded-xl border border-amber-900/12 bg-white/90 py-1.5 pl-8 pr-3 text-xs text-stone-800 placeholder-stone-400 outline-none focus:border-amber-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as ShelfStatus | 'all')}
            className="rounded-xl border border-amber-900/12 bg-white/90 px-2.5 py-1.5 text-xs text-stone-700 outline-none focus:border-amber-500"
            aria-label="Filter by shelf status"
          >
            <option value="all">All Status</option>
            <option value="fresh">Fresh</option>
            <option value="check_soon">Check Soon</option>
            <option value="expired">Expired</option>
          </select>

          <select
            value={storageFilter}
            onChange={(e) =>
              onStorageFilterChange(e.target.value as StorageCondition | 'all')
            }
            className="rounded-xl border border-amber-900/12 bg-white/90 px-2.5 py-1.5 text-xs text-stone-700 outline-none focus:border-amber-500"
            aria-label="Filter by storage condition"
          >
            <option value="all">All Storage</option>
            <option value="Ambient 25°C">Ambient 25°C</option>
            <option value="Chilled 4°C">Chilled 4°C</option>
            <option value="Accelerated 40°C">Accelerated 40°C</option>
          </select>
        </div>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Mobile Search & Filter Toggle */}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className={`relative rounded-xl border p-1.5 transition md:hidden ${
              mobileFiltersOpen || hasActiveFilter
                ? 'border-amber-500 bg-amber-50 text-amber-700'
                : 'border-amber-900/12 bg-white/90 text-stone-600'
            }`}
            title="Search and filter"
            aria-label="Toggle search and filters"
          >
            {mobileFiltersOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <SlidersHorizontal className="h-4 w-4" />
            )}
            {hasActiveFilter && !mobileFiltersOpen && (
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber-600" />
            )}
          </button>

          {/* 3D / 2D View Toggle */}
          <div className="flex rounded-xl border border-amber-900/12 bg-amber-50/70 p-0.5">
            <button
              onClick={() => onViewModeChange('3d')}
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition sm:px-2.5 ${
                viewMode === '3d'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
              title="3D Shelf View"
            >
              <Box className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">3D</span>
            </button>
            <button
              onClick={() => onViewModeChange('table')}
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition sm:px-2.5 ${
                viewMode === 'table'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
              title="List / Table View"
            >
              <Table2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>

          {/* Reset 3D Camera */}
          {viewMode === '3d' && (
            <button
              onClick={onResetCameraClick}
              className="rounded-xl border border-amber-900/12 bg-white/90 p-1.5 text-stone-600 transition hover:bg-amber-50 hover:text-stone-900"
              title="Reset 3D camera view"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}

          {/* Sync / Refresh */}
          <button
            onClick={onRefreshClick}
            disabled={syncState === 'loading' || syncState === 'saving'}
            className="hidden rounded-xl border border-amber-900/12 bg-white/90 p-1.5 text-stone-600 transition hover:bg-amber-50 hover:text-stone-900 disabled:opacity-50 sm:inline-flex"
            title="Refresh data"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                syncState === 'loading' || syncState === 'saving'
                  ? 'animate-spin text-amber-600'
                  : ''
              }`}
            />
          </button>

          {/* Edit Mode Actions */}
          {isEditMode ? (
            <>
              <button
                onClick={onAddClick}
                className="flex items-center gap-1 rounded-xl bg-amber-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-500 sm:gap-1.5 sm:px-3"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Add Coffee</span>
                <span className="sm:hidden">Add</span>
              </button>
              <button
                onClick={onLockClick}
                className="flex items-center gap-1.5 rounded-xl border border-emerald-600/25 bg-emerald-50 px-2 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 sm:px-2.5"
                title="Lock Edit Mode"
              >
                <Unlock className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">Editing</span>
              </button>
            </>
          ) : (
            <button
              onClick={onUnlockClick}
              className="flex items-center gap-1 rounded-xl border border-amber-900/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 shadow-xs transition hover:bg-amber-50 sm:gap-1.5 sm:px-3"
            >
              <Lock className="h-3.5 w-3.5 text-amber-600" />
              <span className="hidden sm:inline">Edit Mode</span>
              <span className="sm:hidden">Edit</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Mobile Search & Filters Bar */}
      {mobileFiltersOpen && (
        <div className="space-y-2 border-t border-amber-900/10 bg-[#fffbf5] px-3 py-2.5 md:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search coffee, origin, taste, batch…"
              className="w-full rounded-xl border border-amber-900/15 bg-white py-2 pl-8 pr-3 text-xs text-stone-800 placeholder-stone-400 outline-none focus:border-amber-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value as ShelfStatus | 'all')}
              className="rounded-xl border border-amber-900/15 bg-white px-2.5 py-2 text-xs text-stone-700 outline-none focus:border-amber-500"
              aria-label="Filter by shelf status"
            >
              <option value="all">All Status</option>
              <option value="fresh">Fresh</option>
              <option value="check_soon">Check Soon</option>
              <option value="expired">Expired</option>
            </select>

            <select
              value={storageFilter}
              onChange={(e) =>
                onStorageFilterChange(e.target.value as StorageCondition | 'all')
              }
              className="rounded-xl border border-amber-900/15 bg-white px-2.5 py-2 text-xs text-stone-700 outline-none focus:border-amber-500"
              aria-label="Filter by storage condition"
            >
              <option value="all">All Storage</option>
              <option value="Ambient 25°C">Ambient 25°C</option>
              <option value="Chilled 4°C">Chilled 4°C</option>
              <option value="Accelerated 40°C">Accelerated 40°C</option>
            </select>
          </div>
        </div>
      )}
    </header>
  );
}
