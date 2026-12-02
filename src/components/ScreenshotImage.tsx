import React, { useEffect, useState } from 'react';
import { resolveMediaSrc } from '../utils/mediaUrl';

interface ScreenshotImageProps {
  stored: string;
  alt: string;
  className?: string;
}

export const ScreenshotImage: React.FC<ScreenshotImageProps> = ({ stored, alt, className }) => {
  const [src, setSrc] = useState(stored.startsWith('data:') ? stored : '');

  useEffect(() => {
    let cancelled = false;
    void resolveMediaSrc(stored).then((url) => {
      if (!cancelled) {
        setSrc(url);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [stored]);

  if (!src) {
    return (
      <div
        className={`animate-pulse bg-zinc-800 ${className ?? ''}`}
        aria-label={alt}
      />
    );
  }

  return <img src={src} alt={alt} className={className} loading="lazy" />;
};
