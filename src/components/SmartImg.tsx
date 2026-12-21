import React, { useEffect, useRef, useState } from 'react';
import { resolveOptimizedAssetUrl } from '../utils/assetUrl';

export interface SmartImgProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
}

/**
 * Drop-in <img> wrapper that:
 * 1. Serves the optimized WebP asset when available, transparently falling back to original src on error.
 * 2. Defaults to `loading="lazy"` and `decoding="async"` to minimize offscreen decode & memory spikes.
 * 3. Clears decoded image refs on unmount so closed modals/battles release memory promptly on mobile WebKit.
 */
export const SmartImg: React.FC<SmartImgProps> = ({
  src,
  loading = 'lazy',
  decoding = 'async',
  referrerPolicy = 'no-referrer',
  onError,
  ...rest
}) => {
  const optimized = resolveOptimizedAssetUrl(src);
  const [useFallback, setUseFallback] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setUseFallback((prev) => (prev ? false : prev));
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

  if (!activeSrc) {
    return null;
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
        onError?.(e);
      }}
    />
  );
};
