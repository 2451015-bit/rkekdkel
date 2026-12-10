/**
 * Resolves local raster asset URLs (/src/assets/images/* or /assets/aistudio/*)
 * to their optimized WebP counterpart while preserving original URL compatibility
 * for tests, saved state, and JPEG fallback.
 */
export function resolveOptimizedAssetUrl(src?: string): string {
  if (!src) return '';
  if (
    (src.startsWith('/src/assets/images/') || src.startsWith('/assets/aistudio/')) &&
    /\.(jpe?g|png)$/i.test(src)
  ) {
    return src.replace(/\.(jpe?g|png)$/i, '.webp');
  }
  return src;
}
