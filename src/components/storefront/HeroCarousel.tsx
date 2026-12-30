import { useMemo } from 'react';
import { Carousel } from '@/components/ui/carousel';
import { SafeImage } from '@/components/common/SafeImage';
import { getImageList } from '@/lib/utils';
import type { Banner } from '@/types';

interface HeroCarouselProps {
  banners: Banner[];
}

export function HeroCarousel({ banners }: HeroCarouselProps) {
  const images = useMemo(() => {
    const urls: string[] = [];
    for (const banner of banners) {
      urls.push(...getImageList(banner.picture));
    }
    return urls;
  }, [banners]);

  if (images.length === 0) return null;

  return (
    <Carousel autoPlayMs={4500} scrollStep={480} ariaLabel="Featured offers">
      {images.map((src, idx) => (
        <div
          key={`${src}-${idx}`}
          className="snap-start shrink-0 w-[88%] sm:w-[48%] lg:w-[32.5%] aspect-[16/9] rounded-2xl overflow-hidden border border-border bg-white shadow-[var(--shadow-card)]"
        >
          <SafeImage
            src={src}
            alt={`Promotional banner ${idx + 1}`}
            className="object-cover hover:scale-[1.02] transition-transform duration-300"
            eager={idx < 3}
          />
        </div>
      ))}
    </Carousel>
  );
}
