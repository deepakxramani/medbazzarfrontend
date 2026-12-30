import { useNavigate } from 'react-router-dom';
import { Carousel } from '@/components/ui/carousel';
import { SafeImage } from '@/components/common/SafeImage';
import { getImageUrl } from '@/lib/utils';
import type { Concern } from '@/types';

export function ConcernStrip({ concerns }: { concerns: Concern[] }) {
  const navigate = useNavigate();
  if (concerns.length === 0) return null;

  return (
    <Carousel scrollStep={340} ariaLabel="Shop by health concern">
      {concerns.map((concern) => (
        <button
          key={concern.concernid}
          type="button"
          onClick={() =>
            navigate(`/filterpage?concern=${encodeURIComponent(String(concern.concernid))}`)
          }
          className="group snap-start shrink-0 w-32 sm:w-36 flex flex-col items-center gap-2.5 rounded-2xl border border-border bg-white p-3.5 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-[var(--shadow-card-hover)]"
        >
          <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-full bg-teal-50 p-2 overflow-hidden flex items-center justify-center">
            <SafeImage
              src={getImageUrl(concern.picture)}
              alt={concern.concernname}
              className="object-contain transition-transform duration-200 group-hover:scale-105"
            />
          </div>
          <span className="text-xs sm:text-sm font-semibold text-center text-foreground line-clamp-2 group-hover:text-teal-700 transition-colors">
            {concern.concernname}
          </span>
        </button>
      ))}
    </Carousel>
  );
}
