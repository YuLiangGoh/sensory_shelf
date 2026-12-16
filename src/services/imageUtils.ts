export interface CompressedImage {
  dataUrl: string;
  base64: string;
  mimeType: string;
  filename: string;
  width: number;
  height: number;
  sizeKB: number;
}

/**
 * Resizes and compresses a user-selected image file in the browser so that
 * uploads to Google Drive via Apps Script are fast and 3D textures stay sharp.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 800,
  quality = 0.82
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
    ctx.drawImage(img, 0, 0, width, height);

    // Prefer JPEG for broad compatibility with Google Drive thumbnails + Three.js textures
    const mimeType = 'image/jpeg';
    const dataUrl = canvas.toDataURL(mimeType, quality);
    const base64 = dataUrl.split(',')[1] ?? '';
    const sizeKB = Math.round((base64.length * 3) / 4 / 1024);
    const cleanBase = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');

    return {
      dataUrl,
      base64,
      mimeType,
      filename: `${cleanBase}_${Date.now()}.jpg`,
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
