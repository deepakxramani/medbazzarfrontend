import { useNavigate } from 'react-router-dom';
import { Carousel } from '@/components/ui/carousel';
import { SafeImage } from '@/components/common/SafeImage';
import { getImageUrl } from '@/lib/utils';
import type { Brand } from '@/types';

export function BrandStrip({ brands }: { brands: Brand[] }) {
  const navigate = useNavigate();
  if (brands.length === 0) return null;

  return (
    <Carousel autoPlayMs={5000} scrollStep={320} ariaLabel="Shop by brand">
      {brands.map((brand) => (
        <button
          key={brand.brandid}
          type="button"
          onClick={() =>
            navigate(`/filterpage?brand=${encodeURIComponent(String(brand.brandid))}`)
          }
          className="group snap-start shrink-0 w-28 sm:w-32 flex flex-col items-center gap-2 rounded-2xl border border-border bg-white p-3 shadow-[var(--shadow-card)] transition-all hover:border-emerald-200 hover:shadow-[var(--shadow-card-hover)]"
        >
          <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-xl overflow-hidden bg-slate-50 p-1.5 flex items-center justify-center">
            <SafeImage
              src={getImageUrl(brand.brandicon)}
              alt={brand.brandname}
              className="object-contain transition-transform duration-200 group-hover:scale-105"
            />
          </div>
          <span className="text-xs font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {brand.brandname}
          </span>
        </button>
      ))}
    </Carousel>
  );
}
