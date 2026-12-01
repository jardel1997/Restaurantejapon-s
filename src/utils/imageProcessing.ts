export interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const imageCache = new Map<string, Promise<HTMLImageElement>>();

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);
  if (cached) return cached;
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
  imageCache.set(src, promise);
  return promise;
}

/**
 * Flood-fills near-white outer background pixels from the edges to alpha=0
 * so studio cutouts on solid white render cleanly over saturated poster colors
 * while keeping white sushi rice inside the boat/slate untouched.
 */
export async function createTransparentCutout(src: string): Promise<string> {
  try {
    const img = await loadHtmlImage(src);
    const maxDim = 1000;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return src;

    ctx.drawImage(img, 0, 0, width, height);
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    const total = width * height;
    const visited = new Uint8Array(total);
    const bgMask = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const isWhiteBg = (idx: number): boolean => {
      const i = idx * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const min = Math.min(r, g, b);
      const max = Math.max(r, g, b);
      // Remove pure white and neutral gray studio contact shadows connected to border
      return min >= 166 && max - min <= 24;
    };

    const enqueue = (idx: number) => {
      if (visited[idx]) return;
      visited[idx] = 1;
      if (isWhiteBg(idx)) {
        bgMask[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < width; x++) {
      enqueue(x);
      enqueue((height - 1) * width + x);
    }
    for (let y = 1; y < height - 1; y++) {
      enqueue(y * width);
      enqueue(y * width + (width - 1));
    }

    while (head < tail) {
      const idx = queue[head++];
      const x = idx % width;
      const y = (idx - x) / width;

      if (x > 0) enqueue(idx - 1);
      if (x < width - 1) enqueue(idx + 1);
      if (y > 0) enqueue(idx - width);
      if (y < height - 1) enqueue(idx + width);
    }

    for (let idx = 0; idx < total; idx++) {
      if (bgMask[idx]) {
        data[idx * 4 + 3] = 0;
      }
    }

    // Soften 2-pixel fringe adjacent to removed background
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const idx = y * width + x;
          if (bgMask[idx]) continue;
          const hasBgNeighbor =
            bgMask[idx - 1] || bgMask[idx + 1] || bgMask[idx - width] || bgMask[idx + width];
          if (!hasBgNeighbor) continue;
          const i = idx * 4;
          const min = Math.min(data[i], data[i + 1], data[i + 2]);
          const spread = Math.max(data[i], data[i + 1], data[i + 2]) - min;
          if (min > 145 && spread < 32) {
            const factor = Math.max(0, Math.min(1, (215 - min) / 70));
            data[i + 3] = Math.round(data[i + 3] * factor);
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return canvas.toDataURL('image/png');
  } catch {
    return src;
  }
}

export async function createCroppedDataUrl(
  src: string,
  rect: CropRect,
  outWidth = 640,
  outHeight = 640
): Promise<string> {
  try {
    const img = await loadHtmlImage(src);
    const sx = Math.max(0, Math.round(rect.x * img.naturalWidth));
    const sy = Math.max(0, Math.round(rect.y * img.naturalHeight));
    const sw = Math.max(1, Math.round(rect.w * img.naturalWidth));
    const sh = Math.max(1, Math.round(rect.h * img.naturalHeight));

    const canvas = document.createElement('canvas');
    canvas.width = outWidth;
    canvas.height = outHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return src;

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outWidth, outHeight);
    return canvas.toDataURL('image/jpeg', 0.9);
  } catch {
    return src;
  }
}
