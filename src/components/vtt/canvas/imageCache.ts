// Shared image cache for canvas renders. Returns null while loading.
const cache = new Map<string, HTMLImageElement>();

export function getCachedImage(url: string, onLoad?: () => void): HTMLImageElement | null {
  const existing = cache.get(url);
  if (existing) return existing.complete ? existing : null;
  const img = new Image();
  img.src = url;
  if (onLoad) img.onload = onLoad;
  cache.set(url, img);
  return null;
}

export const CELL = 48;
