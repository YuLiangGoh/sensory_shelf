export interface CompressedImage {
  id: string;
  dataUrl: string;
  base64: string;
  mimeType: string;
  filename: string;
  width: number;
  height: number;
  sizeKB: number;
}

/**
 * Extracts a Google Drive file ID from common Drive / lh3 URL formats.
 */
export function extractGoogleDriveFileId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  const patterns = [
    /lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/,
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/,
    /drive\.google\.com\/thumbnail\?[^#]*id=([a-zA-Z0-9_-]+)/,
    /drive\.google\.com\/uc\?[^#]*id=([a-zA-Z0-9_-]+)/,
    /drive\.google\.com\/open\?[^#]*id=([a-zA-Z0-9_-]+)/,
  ];

  for (const re of patterns) {
    const match = trimmed.match(re);
    if (match?.[1]) return match[1];
  }
  return null;
}

/**
 * Returns an ordered list of candidate URLs to try for a given image URL.
 * Helps recover automatically when Google Drive's lh3 endpoint is rate-limited
 * or blocked in certain contexts by falling back to Drive's thumbnail endpoint.
 */
export function getImageUrlCandidates(url: string): string[] {
  const trimmed = url.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return [trimmed];
  }

  const fileId = extractGoogleDriveFileId(trimmed);
  if (!fileId) return [trimmed];

  const candidates = [
    trimmed,
    `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`,
    `https://lh3.googleusercontent.com/d/${fileId}`,
  ];
  return Array.from(new Set(candidates));
}

/**
 * Parses a single URL, JSON array string, or newline-separated URLs into a clean string[].
 */
export function parseImageUrls(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((x) => String(x || '').trim()).filter(Boolean);
  }
  const str = String(raw).trim();
  if (!str) return [];

  if (str.startsWith('[')) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) {
        return parsed.map((x) => String(x || '').trim()).filter(Boolean);
      }
    } catch {
      // fall through to single/newline parsing
    }
  }

  if (str.includes('\n')) {
    return str
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  return [str];
}

/**
 * Serializes an image URL array into the single Google Sheet `image_url` cell:
 * - 0 items -> ""
 * - 1 item  -> plain URL string (100% backwards-compatible)
 * - 2+ items -> JSON array string
 */
export function serializeImageUrls(urls: string[]): string {
  const clean = urls.map((u) => u.trim()).filter(Boolean);
  if (clean.length === 0) return '';
  if (clean.length === 1) return clean[0];
  return JSON.stringify(clean);
}

/**
 * Resizes and compresses a user-selected image file in the browser.
 * Preserves transparency for PNG/WebP images via WebP output (with clean white
 * fallback if the browser falls back to JPEG) so cutouts never get black backgrounds.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 900,
  quality = 0.84
): Promise<CompressedImage> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize canvas 2D context');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const mightHaveAlpha =
      file.type === 'image/png' ||
      file.type === 'image/webp' ||
      file.type === 'image/gif' ||
      /\.(png|webp|gif)$/i.test(file.name);

    let mimeType = 'image/jpeg';
    let ext = 'jpg';
    let dataUrl = '';

    if (mightHaveAlpha) {
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      const webpUrl = canvas.toDataURL('image/webp', quality);
      if (webpUrl.startsWith('data:image/webp')) {
        mimeType = 'image/webp';
        ext = 'webp';
        dataUrl = webpUrl;
      }
    }

    if (!dataUrl) {
      // Fill with clean white before drawing so transparent areas never turn black in JPEG
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      mimeType = 'image/jpeg';
      ext = 'jpg';
      dataUrl = canvas.toDataURL(mimeType, quality);
    }

    const base64 = dataUrl.split(',')[1] ?? '';
    const sizeKB = Math.round((base64.length * 3) / 4 / 1024);
    const cleanBase = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
    const uniqueSuffix = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    return {
      id: `img_${uniqueSuffix}`,
      dataUrl,
      base64,
      mimeType,
      filename: `${cleanBase}_${uniqueSuffix}.${ext}`,
      width,
      height,
      sizeKB,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image file'));
    img.src = src;
  });
}
