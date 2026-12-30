import { useState } from 'react';
import { Package } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  eager?: boolean;
}

export function SafeImage({
  src,
  alt,
  className,
  wrapperClassName,
  eager = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={cn(
          'flex h-full w-full items-center justify-center bg-slate-100 text-slate-400',
          wrapperClassName,
        )}
        role="img"
        aria-label={alt}
      >
        <Package className="h-8 w-8 stroke-[1.5]" />
      </div>
    );
  }

  return (
    <div className={cn('relative h-full w-full overflow-hidden', wrapperClassName)}>
      {!loaded && <div className="absolute inset-0 skeleton-shimmer" aria-hidden="true" />}
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={cn(
          'h-full w-full transition-opacity duration-200',
          loaded ? 'opacity-100' : 'opacity-0',
          className,
        )}
      />
    </div>
  );
}
