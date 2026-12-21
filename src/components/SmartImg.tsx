import React, { useEffect, useRef, useState } from 'react';
import { resolveOptimizedAssetUrl } from '../utils/assetUrl';

export interface SmartImgProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  fallbackLabel?: string;
}

/**
 * Drop-in <img> wrapper that:
 * 1. Serves the optimized WebP asset when available, transparently falling back to original src on error.
 * 2. Defaults to `loading="lazy"` and `decoding="async"` to minimize offscreen decode & memory spikes.
 * 3. Clears decoded image refs on unmount so closed modals/battles release memory promptly on mobile WebKit.
 * 4. Optionally renders a clean styled fallback crest if both WebP and original src fail.
 */
export const SmartImg: React.FC<SmartImgProps> = ({
  src,
  fallbackLabel,
  loading = 'lazy',
  decoding = 'async',
  referrerPolicy = 'no-referrer',
  onError,
  ...rest
}) => {
  const optimized = resolveOptimizedAssetUrl(src);
  const [useFallback, setUseFallback] = useState(false);
  const [failedCompletely, setFailedCompletely] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setUseFallback((prev) => (prev ? false : prev));
    setFailedCompletely((prev) => (prev ? false : prev));
  }, [src]);

  useEffect(() => {
    return () => {
      const img = imgRef.current;
      if (img) {
        img.removeAttribute('src');
        img.removeAttribute('srcset');
      }
    };
  }, []);

  const activeSrc = useFallback ? src : optimized;

  if (!activeSrc || failedCompletely) {
    if (!fallbackLabel) return null;
    return (
      <div
        role="img"
        aria-label={rest.alt ?? fallbackLabel}
        className={`flex items-center justify-center bg-gradient-to-br from-[#231B13] via-[#17120D] to-[#110E0B] text-[#D4B982] select-none ${rest.className ?? ''}`}
      >
        <span className="font-display text-xs font-bold tracking-tight truncate px-1">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      {...rest}
      src={activeSrc}
      loading={loading}
      decoding={decoding}
      referrerPolicy={referrerPolicy}
      fetchPriority={rest.fetchPriority ?? (loading === 'eager' ? 'high' : 'low')}
      onError={(e) => {
        if (!useFallback && src && optimized !== src) {
          setUseFallback(true);
          return;
        }
        if (fallbackLabel) {
          setFailedCompletely(true);
        }
        onError?.(e);
      }}
    />
  );
};
