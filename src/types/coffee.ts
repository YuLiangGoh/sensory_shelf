export type PackagingType =
  | 'pouch'
  | 'kraft_bag'
  | 'zip_pouch'
  | 'cup'
  | 'mug'
  | 'can'
  | 'bottle'
  | 'jar';

export type StorageCondition =
  | 'Ambient 25°C'
  | 'Chilled 4°C'
  | 'Accelerated 40°C';

export type ShelfStatus = 'fresh' | 'check_soon' | 'expired';

export type ShelfStyle = 'birch' | 'matcha' | 'blush' | 'sky' | 'walnut';

export interface ShelfConfig {
  name: string;
  style: ShelfStyle;
}

export interface ShelfStyleTheme {
  id: ShelfStyle;
  label: string;
  swatch: string;
  plank: string;
  post: string;
  backboard: string;
  finial: string;
  coaster: string;
  plinth: string;
  plaqueBg: string;
  plaqueText: string;
}

export const DEFAULT_SHELF_NAME = 'Main Shelf';

export const SHELF_STYLE_THEMES: Record<ShelfStyle, ShelfStyleTheme> = {
  birch: {
    id: 'birch',
    label: 'Honey Birch',
    swatch: '#e7c79e',
    plank: '#e7c79e',
    post: '#fbf7f0',
    backboard: '#f6efe5',
    finial: '#e0b88a',
    coaster: '#f4e6d2',
    plinth: '#f2e6d8',
    plaqueBg: '#fffaf2',
    plaqueText: '#6b4423',
  },
  matcha: {
    id: 'matcha',
    label: 'Matcha Sage',
    swatch: '#a7c4a0',
    plank: '#c9d9be',
    post: '#f7faf5',
    backboard: '#eef4ea',
    finial: '#8fb996',
    coaster: '#dde8d5',
    plinth: '#e4ede0',
    plaqueBg: '#f6fbf3',
    plaqueText: '#3b5d3f',
  },
  blush: {
    id: 'blush',
    label: 'Peach Cream',
    swatch: '#ebb9aa',
    plank: '#ecc5b7',
    post: '#fff8f5',
    backboard: '#faeee9',
    finial: '#dfa08e',
    coaster: '#f5ded6',
    plinth: '#f5e4dd',
    plaqueBg: '#fff7f4',
    plaqueText: '#7c4435',
  },
  sky: {
    id: 'sky',
    label: 'Oat Sky',
    swatch: '#a8c6dc',
    plank: '#c2d6e4',
    post: '#f7fafd',
    backboard: '#edf3f8',
    finial: '#8ab4d4',
    coaster: '#dbe7f0',
    plinth: '#e2ecf4',
    plaqueBg: '#f4f9fd',
    plaqueText: '#355670',
  },
  walnut: {
    id: 'walnut',
    label: 'Espresso Walnut',
    swatch: '#8c6244',
    plank: '#9c7151',
    post: '#f4ece2',
    backboard: '#efe6dc',
    finial: '#6b4423',
    coaster: '#b88e6d',
    plinth: '#e5d8ca',
    plaqueBg: '#f7efe6',
    plaqueText: '#4a2b17',
  },
};

export const SHELF_STYLE_LIST: ShelfStyleTheme[] = Object.values(SHELF_STYLE_THEMES);

export interface CoffeeProduct {
  id: string;
  product_name: string;
  weight: string;
  taste: string;
  price: string;
  origin: string;
  remarks: string;
  packaging_type: PackagingType;
  color: string; // Hex color for the 3D object body (e.g. #d89a5b)
  batch_code: string;
  roast_process: string;
  storage_condition: StorageCondition;
  shelf_date: string; // YYYY-MM-DD
  shelf_life_days: number;
  shelf_name: string; // Shelf category / unit name (e.g. "Main Shelf", "Cold Brew")
  shelf_row: number; // 1 (top) to 3 (bottom)
  shelf_slot: number; // 1 (left) to 6 (right)
  image_url: string; // Serialized URL or JSON array of URLs for Google Sheets compatibility
  image_urls?: string[]; // Parsed list of all product image URLs (first is cover)
  updated_by: string;
  updated_at: string; // ISO timestamp
}

export interface NewImageUpload {
  base64: string;
  mimeType: string;
  filename: string;
}

export type CoffeeProductInput = Omit<CoffeeProduct, 'id' | 'updated_at' | 'image_urls'> & {
  id?: string;
  image_urls?: string[]; // Ordered list of existing URLs to keep (or placeholders replaced by new_images)
  new_images?: NewImageUpload[]; // Newly uploaded compressed images to push to Google Drive
  /** Legacy single-image fields kept for backwards compatibility with older Apps Script deployments */
  image_base64?: string;
  image_mime_type?: string;
  image_filename?: string;
};

export interface ShelfLifeMetrics {
  elapsedDays: number;
  elapsedHours: number;
  elapsedMinutes: number;
  remainingDays: number;
  remainingPercent: number; // 0 to 100
  progressPercent: number; // 0 to 100 (elapsed / total)
  expiryDate: Date;
  status: ShelfStatus;
  formattedElapsed: string;
  formattedRemaining: string;
}

export const SHELF_ROWS = [1, 2, 3] as const;
export const SHELF_SLOTS = [1, 2, 3, 4, 5, 6] as const;

export const PACKAGING_OPTIONS: { value: PackagingType; label: string; desc: string }[] = [
  { value: 'pouch', label: 'Bean Window Bag', desc: 'Folded bag with 3D bean window' },
  { value: 'kraft_bag', label: 'Gable Bean Bag', desc: 'Chubby gable bag with big bean emblem' },
  { value: 'zip_pouch', label: 'Zip-Lock Pouch', desc: 'Tall matte stand-up pouch with zipper' },
  { value: 'cup', label: 'Cafe Cup', desc: 'Takeaway cup with sleeve & bean emblem' },
  { value: 'mug', label: 'Ceramic Mug', desc: 'Chubby pastel mug with latte & saucer' },
  { value: 'can', label: 'RTD Can', desc: 'Plump pastel cold brew / nitro can' },
  { value: 'bottle', label: 'Milk Bottle', desc: 'Cute squat bottle with wooden cap' },
  { value: 'jar', label: 'Bean Jar', desc: 'Chunky frosted jar with wooden knob lid' },
];

export interface ColorPreset {
  name: string;
  hex: string;
}

export const COLOR_PRESETS: ColorPreset[] = [
  { name: 'Caramel Kraft', hex: '#d8a46f' },
  { name: 'Roasted Cocoa', hex: '#6b3e26' },
  { name: 'Mocha Taupe', hex: '#8e6b54' },
  { name: 'Matcha Cream', hex: '#8fb996' },
  { name: 'Strawberry Milk', hex: '#e8a598' },
  { name: 'Sky Oat', hex: '#8ab4d4' },
  { name: 'Terracotta', hex: '#d98a5f' },
  { name: 'Taro Lavender', hex: '#b59ec9' },
  { name: 'Buttercream', hex: '#e7c67d' },
  { name: 'Warm Charcoal', hex: '#3d3a38' },
];

export const STORAGE_OPTIONS: StorageCondition[] = [
  'Ambient 25°C',
  'Chilled 4°C',
  'Accelerated 40°C',
];

export function computeShelfLife(
  shelfDateStr: string,
  shelfLifeDays: number,
  now: Date = new Date()
): ShelfLifeMetrics {
  const safeDays = Math.max(1, Number(shelfLifeDays) || 1);
  // Parse YYYY-MM-DD as local midnight to avoid timezone off-by-one confusion
  const parts = shelfDateStr.split('-').map(Number);
  const startDate =
    parts.length === 3 && !parts.some(Number.isNaN)
      ? new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0)
      : new Date(shelfDateStr);

  const validStart = Number.isNaN(startDate.getTime()) ? now : startDate;
  const totalMs = safeDays * 24 * 60 * 60 * 1000;
  const expiryDate = new Date(validStart.getTime() + totalMs);

  const rawElapsedMs = Math.max(0, now.getTime() - validStart.getTime());
  const elapsedDays = Math.floor(rawElapsedMs / (24 * 60 * 60 * 1000));
  const elapsedHours = Math.floor((rawElapsedMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const elapsedMinutes = Math.floor((rawElapsedMs % (60 * 60 * 1000)) / (60 * 1000));

  const remainingMs = expiryDate.getTime() - now.getTime();
  const remainingDays = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
  const remainingPercent = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
  const progressPercent = Math.max(0, Math.min(100, (rawElapsedMs / totalMs) * 100));

  let status: ShelfStatus = 'fresh';
  if (remainingMs <= 0) {
    status = 'expired';
  } else if (remainingPercent <= 20) {
    status = 'check_soon';
  }

  const formattedElapsed =
    elapsedDays > 0
      ? `${elapsedDays}d ${elapsedHours}h`
      : `${elapsedHours}h ${elapsedMinutes}m`;

  const formattedRemaining =
    remainingMs <= 0
      ? `Expired ${Math.abs(Math.floor(remainingMs / (24 * 60 * 60 * 1000)))}d ago`
      : `${remainingDays}d left`;

  return {
    elapsedDays,
    elapsedHours,
    elapsedMinutes,
    remainingDays,
    remainingPercent,
    progressPercent,
    expiryDate,
    status,
    formattedElapsed,
    formattedRemaining,
  };
}

export function statusColorHex(status: ShelfStatus): string {
  switch (status) {
    case 'fresh':
      return '#22c55e';
    case 'check_soon':
      return '#f59e0b';
    case 'expired':
      return '#ef4444';
  }
}

export function statusLabel(status: ShelfStatus): string {
  switch (status) {
    case 'fresh':
      return 'Fresh';
    case 'check_soon':
      return 'Check Soon';
    case 'expired':
      return 'Expired';
  }
}
