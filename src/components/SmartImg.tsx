import React, { useEffect, useState } from 'react';
import { resolveOptimizedAssetUrl } from '../utils/assetUrl';

export interface SmartImgProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
}

/**
 * Drop-in <img> wrapper that:
 * 1. Serves the optimized WebP asset when available, transparently falling back to original src on error.
 * 2. Defaults to `loading="lazy"` and `decoding="async"` to minimize offscreen decode & memory spikes.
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

  useEffect(() => {
    setUseFallback(false);
  }, [src]);

  const activeSrc = useFallback ? src : optimized;

  if (!activeSrc) {
    return null;
  }

  return (
    <img
      {...rest}
      src={activeSrc}
      loading={loading}
      decoding={decoding}
      referrerPolicy={referrerPolicy}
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
