import { useNavigate } from 'react-router-dom';
import { Carousel } from '@/components/ui/carousel';
import { SafeImage } from '@/components/common/SafeImage';
import { getImageUrl } from '@/lib/utils';
import type { Category } from '@/types';

export function CategoryStrip({ categories }: { categories: Category[] }) {
  const navigate = useNavigate();
  if (categories.length === 0) return null;

  return (
    <Carousel scrollStep={360} ariaLabel="Shop by category">
      {categories.map((cat) => (
        <button
          key={cat.categoryid}
          type="button"
          onClick={() =>
            navigate(`/filterpage?category=${encodeURIComponent(String(cat.categoryid))}`)
          }
          className="group snap-start shrink-0 w-32 sm:w-36 flex flex-col items-center gap-2.5 rounded-2xl border border-border bg-white p-3.5 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-[var(--shadow-card-hover)]"
        >
          <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl bg-primary-soft/60 p-2 overflow-hidden flex items-center justify-center">
            <SafeImage
              src={getImageUrl(cat.picture)}
              alt={cat.categoryname}
              className="object-contain transition-transform duration-200 group-hover:scale-105"
            />
          </div>
          <span className="text-xs sm:text-sm font-semibold text-center text-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {cat.categoryname}
          </span>
        </button>
      ))}
    </Carousel>
  );
}
