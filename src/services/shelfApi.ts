import {
  DEFAULT_SHELF_NAME,
  type CoffeeProduct,
  type CoffeeProductInput,
} from '../types/coffee';
import { parseImageUrls, serializeImageUrls } from './imageUtils';

const APPS_SCRIPT_URL = (import.meta.env.VITE_APPS_SCRIPT_URL as string | undefined)?.trim() || '';
const DEMO_PASSCODE = (import.meta.env.VITE_DEMO_PASSCODE as string | undefined)?.trim() || 'RD2026';
const LOCAL_STORAGE_KEY = 'sensory_shelf_demo_items_v2';

export function isLiveBackendConfigured(): boolean {
  return Boolean(APPS_SCRIPT_URL);
}

export function getDemoPasscodeHint(): string {
  return DEMO_PASSCODE;
}

function daysAgoIso(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getDefaultMockProducts(): CoffeeProduct[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: 'cof_001',
      product_name: 'Yirgacheffe Cold Brew V2',
      weight: '240ml',
      taste: 'Jasmine blossom, bergamot, dark cocoa finish, crisp acidity',
      price: 'RM 11.90',
      origin: 'Ethiopia Yirgacheffe',
      remarks: '18h cold extraction at 6°C. Clean clarity; zero sedimentation at Day 14.',
      packaging_type: 'can',
      color: '#8ab4d4',
      batch_code: 'B26-12A',
      roast_process: 'Light-Medium / Washed',
      storage_condition: 'Chilled 4°C',
      shelf_date: daysAgoIso(14),
      shelf_life_days: 90,
      shelf_name: DEFAULT_SHELF_NAME,
      shelf_row: 1,
      shelf_slot: 1,
      image_url: '',
      updated_by: 'Mei',
      updated_at: nowIso,
    },
    {
      id: 'cof_002',
      product_name: 'Nitro Oat Latte Trial 4',
      weight: '250ml',
      taste: 'Toasted oat, caramel fudge, velvety microfoam, low bitterness',
      price: 'RM 13.50',
      origin: 'Brazil Cerrado Blend',
      remarks: 'Adjusted gellan gum to 0.035% to prevent phase separation. Retest viscosity at Day 45.',
      packaging_type: 'cup',
      color: '#d8a46f',
      batch_code: 'NTL-04C',
      roast_process: 'Medium-Dark / Natural',
      storage_condition: 'Chilled 4°C',
      shelf_date: daysAgoIso(52),
      shelf_life_days: 60,
      shelf_name: DEFAULT_SHELF_NAME,
      shelf_row: 1,
      shelf_slot: 3,
      image_url: '',
      updated_by: 'Zach',
      updated_at: nowIso,
    },
    {
      id: 'cof_003',
      product_name: 'Kyoto Slow Drip Reserve',
      weight: '300ml',
      taste: 'Black cherry, cacao nib, winey body, lingering sweetness',
      price: 'RM 18.00',
      origin: 'Colombia Huila',
      remarks: 'Benchmarked against Japanese convenience RTD. Amber glass blocks UV oxidation well.',
      packaging_type: 'bottle',
      color: '#8fb996',
      batch_code: 'KYT-09B',
      roast_process: 'Medium / Honey',
      storage_condition: 'Chilled 4°C',
      shelf_date: daysAgoIso(8),
      shelf_life_days: 120,
      shelf_name: DEFAULT_SHELF_NAME,
      shelf_row: 1,
      shelf_slot: 5,
      image_url: '',
      updated_by: 'Mei',
      updated_at: nowIso,
    },
    {
      id: 'cof_004',
      product_name: 'Single Origin Geisha Concentrate',
      weight: '500ml',
      taste: 'White peach, honeysuckle, honeyed oolong, silky finish',
      price: 'RM 42.00',
      origin: 'Panama Boquete',
      remarks: '1:5 dilution ratio. Slight aroma fade noticed under 40°C accelerated aging.',
      packaging_type: 'mug',
      color: '#e8a598',
      batch_code: 'GSH-11A',
      roast_process: 'Light / Washed',
      storage_condition: 'Accelerated 40°C',
      shelf_date: daysAgoIso(27),
      shelf_life_days: 30,
      shelf_name: DEFAULT_SHELF_NAME,
      shelf_row: 2,
      shelf_slot: 2,
      image_url: '',
      updated_by: 'Aina',
      updated_at: nowIso,
    },
    {
      id: 'cof_005',
      product_name: 'Kopi Tarik Micro-Ground',
      weight: '250g',
      taste: 'Roasted hazelnut, palm sugar, bold crema, classic kopitiam body',
      price: 'RM 19.90',
      origin: 'Sumatra Mandheling + Liberica',
      remarks: 'Nitrogen-flushed valve pouch (O2 < 1.2%). Target 12-month ambient stability.',
      packaging_type: 'pouch',
      color: '#6b3e26',
      batch_code: 'KTR-22D',
      roast_process: 'Dark / Wet-Hulled',
      storage_condition: 'Ambient 25°C',
      shelf_date: daysAgoIso(40),
      shelf_life_days: 180,
      shelf_name: DEFAULT_SHELF_NAME,
      shelf_row: 2,
      shelf_slot: 4,
      image_url: '',
      updated_by: 'Mei',
      updated_at: nowIso,
    },
    {
      id: 'cof_006',
      product_name: 'Anaerobic Berry Drip Bag',
      weight: '120g (10x12g)',
      taste: 'Strawberry jam, hibiscus, milk chocolate, juicy acidity',
      price: 'RM 28.50',
      origin: 'Costa Rica Tarrazú',
      remarks: 'Competitor benchmark sample. Noticeable staling after Day 90 without oxygen absorber.',
      packaging_type: 'kraft_bag',
      color: '#d8a46f',
      batch_code: 'CMP-07X',
      roast_process: 'Light-Medium / Anaerobic',
      storage_condition: 'Ambient 25°C',
      shelf_date: daysAgoIso(98),
      shelf_life_days: 90,
      shelf_name: DEFAULT_SHELF_NAME,
      shelf_row: 2,
      shelf_slot: 6,
      image_url: '',
      updated_by: 'Zach',
      updated_at: nowIso,
    },
    {
      id: 'cof_007',
      product_name: 'Freeze-Dried Arabica Micro',
      weight: '100g',
      taste: 'Roasted almond, red apple, clean sweet finish, instant dissolve',
      price: 'RM 24.00',
      origin: 'Guatemala Antigua',
      remarks: 'Dissolves in 4°C cold water in 6 seconds. Moisture activity aw = 0.24.',
      packaging_type: 'jar',
      color: '#b59ec9',
      batch_code: 'FDA-03A',
      roast_process: 'Medium / Washed',
      storage_condition: 'Ambient 25°C',
      shelf_date: daysAgoIso(21),
      shelf_life_days: 365,
      shelf_name: DEFAULT_SHELF_NAME,
      shelf_row: 3,
      shelf_slot: 1,
      image_url: '',
      updated_by: 'Aina',
      updated_at: nowIso,
    },
    {
      id: 'cof_008',
      product_name: 'Espresso Tiramisu Paste',
      weight: '180g',
      taste: 'Intense dark espresso, cocoa butter, vanilla bean, syrupy',
      price: 'RM 31.00',
      origin: 'Italy Roast Blend',
      remarks: 'Accelerated shelf-life study: check oil separation & peroxide value on next pull.',
      packaging_type: 'zip_pouch',
      color: '#8e6b54',
      batch_code: 'ESP-15B',
      roast_process: 'Dark / Espresso',
      storage_condition: 'Accelerated 40°C',
      shelf_date: daysAgoIso(36),
      shelf_life_days: 40,
      shelf_name: DEFAULT_SHELF_NAME,
      shelf_row: 3,
      shelf_slot: 4,
      image_url: '',
      updated_by: 'Mei',
      updated_at: nowIso,
    },
  ];
}

function readLocalStore(): CoffeeProduct[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      const defaults = getDefaultMockProducts();
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }
    const parsed = JSON.parse(raw) as CoffeeProduct[];
    return Array.isArray(parsed) ? parsed : getDefaultMockProducts();
  } catch {
    return getDefaultMockProducts();
  }
}

function writeLocalStore(items: CoffeeProduct[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.warn('Could not persist demo items to localStorage:', err);
  }
}

export async function fetchShelfProducts(): Promise<CoffeeProduct[]> {
  if (!APPS_SCRIPT_URL) {
    return readLocalStore();
  }

  const res = await fetch(`${APPS_SCRIPT_URL}?action=list`, {
    method: 'GET',
    redirect: 'follow',
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch shelf data (${res.status})`);
  }

  const json = await res.json();
  if (!json.ok) {
    throw new Error(json.error || 'Apps Script returned an error');
  }

  return (json.items || []).map(normalizeProduct);
}

export async function verifyPasscode(passcode: string): Promise<boolean> {
  if (!APPS_SCRIPT_URL) {
    return passcode.trim() === DEMO_PASSCODE;
  }

  // Use text/plain to avoid CORS preflight with Google Apps Script Web Apps
  const res = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'verify', passcode }),
  });

  if (!res.ok) {
    throw new Error(`Passcode verification failed (${res.status})`);
  }

  const json = await res.json();
  return Boolean(json.ok);
}

export async function upsertShelfProduct(
  input: CoffeeProductInput,
  passcode: string
): Promise<CoffeeProduct> {
  if (!APPS_SCRIPT_URL) {
    if (passcode.trim() !== DEMO_PASSCODE) {
      throw new Error('Invalid passcode');
    }
    const items = readLocalStore();
    const nowIso = new Date().toISOString();
    const id = input.id || `cof_${Date.now().toString(36)}`;

    // Resolve ordered multi-image list for local demo mode
    const existingUrls = input.image_urls ?? parseImageUrls(input.image_url);
    const uploadedDataUrls = (input.new_images || []).map(
      (img) => `data:${img.mimeType || 'image/jpeg'};base64,${img.base64}`
    );
    let uploadCursor = 0;
    const mergedUrls: string[] = [];
    for (const u of existingUrls) {
      if (u === '__NEW_IMAGE__') {
        const nextUrl = uploadedDataUrls[uploadCursor++];
        if (nextUrl) mergedUrls.push(nextUrl);
      } else if (u.trim()) {
        mergedUrls.push(u.trim());
      }
    }
    while (uploadCursor < uploadedDataUrls.length) {
      mergedUrls.push(uploadedDataUrls[uploadCursor++]);
    }
    if (mergedUrls.length === 0 && input.image_base64) {
      mergedUrls.push(
        `data:${input.image_mime_type || 'image/jpeg'};base64,${input.image_base64}`
      );
    }
    const serializedImageUrl = serializeImageUrls(mergedUrls);

    const record: CoffeeProduct = {
      id,
      product_name: input.product_name,
      weight: input.weight,
      taste: input.taste,
      price: input.price,
      origin: input.origin,
      remarks: input.remarks,
      packaging_type: input.packaging_type,
      color: input.color || '',
      batch_code: input.batch_code,
      roast_process: input.roast_process,
      storage_condition: input.storage_condition,
      shelf_date: input.shelf_date,
      shelf_life_days: Number(input.shelf_life_days) || 90,
      shelf_name: (input.shelf_name || DEFAULT_SHELF_NAME).trim() || DEFAULT_SHELF_NAME,
      shelf_row: Number(input.shelf_row) || 1,
      shelf_slot: Number(input.shelf_slot) || 1,
      image_url: serializedImageUrl,
      image_urls: mergedUrls,
      updated_by: input.updated_by || 'R&D Team',
      updated_at: nowIso,
    };

    const existingIdx = items.findIndex((x) => x.id === id);
    if (existingIdx >= 0) {
      items[existingIdx] = record;
    } else {
      items.push(record);
    }
    writeLocalStore(items);
    return record;
  }

  const res = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'upsert',
      passcode,
      product: input,
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to save product (${res.status})`);
  }

  const json = await res.json();
  if (!json.ok) {
    throw new Error(json.error || 'Could not save product');
  }

  return normalizeProduct(json.item);
}

export async function deleteShelfProduct(
  id: string,
  passcode: string
): Promise<void> {
  if (!APPS_SCRIPT_URL) {
    if (passcode.trim() !== DEMO_PASSCODE) {
      throw new Error('Invalid passcode');
    }
    const items = readLocalStore().filter((x) => x.id !== id);
    writeLocalStore(items);
    return;
  }

  const res = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'delete',
      passcode,
      id,
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to delete product (${res.status})`);
  }

  const json = await res.json();
  if (!json.ok) {
    throw new Error(json.error || 'Could not delete product');
  }
}

export function resetDemoData(): CoffeeProduct[] {
  const defaults = getDefaultMockProducts();
  writeLocalStore(defaults);
  return defaults;
}

function normalizeProduct(raw: Record<string, unknown>): CoffeeProduct {
  const pkg = String(raw.packaging_type || 'can');
  const validPkg = [
    'pouch',
    'kraft_bag',
    'zip_pouch',
    'cup',
    'mug',
    'can',
    'bottle',
    'jar',
  ].includes(pkg)
    ? (pkg as CoffeeProduct['packaging_type'])
    : 'pouch';

  const storage = String(raw.storage_condition || 'Ambient 25°C');
  const validStorage = ['Ambient 25°C', 'Chilled 4°C', 'Accelerated 40°C'].includes(storage)
    ? (storage as CoffeeProduct['storage_condition'])
    : 'Ambient 25°C';

  const parsedUrls = parseImageUrls(raw.image_urls ?? raw.image_url);

  return {
    id: String(raw.id || ''),
    product_name: String(raw.product_name || 'Untitled Coffee'),
    weight: String(raw.weight || ''),
    taste: String(raw.taste || ''),
    price: String(raw.price || ''),
    origin: String(raw.origin || ''),
    remarks: String(raw.remarks || ''),
    packaging_type: validPkg,
    color: String(raw.color || '').trim(),
    batch_code: String(raw.batch_code || ''),
    roast_process: String(raw.roast_process || ''),
    storage_condition: validStorage,
    shelf_date: String(raw.shelf_date || '').slice(0, 10),
    shelf_life_days: Number(raw.shelf_life_days) || 90,
    shelf_name: String(raw.shelf_name || DEFAULT_SHELF_NAME).trim() || DEFAULT_SHELF_NAME,
    shelf_row: Math.min(3, Math.max(1, Number(raw.shelf_row) || 1)),
    shelf_slot: Math.min(6, Math.max(1, Number(raw.shelf_slot) || 1)),
    image_url: serializeImageUrls(parsedUrls),
    image_urls: parsedUrls,
    updated_by: String(raw.updated_by || ''),
    updated_at: String(raw.updated_at || new Date().toISOString()),
  };
}
