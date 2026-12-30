import { useEffect, useMemo, useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { cn, getImageList, getImageUrl } from "@/lib/utils";
import { SafeImage } from "@/components/common/SafeImage";
import type { ProductDetail } from "@/types";

export function ProductGallery({ product }: { product: ProductDetail }) {
  const images = useMemo(() => {
    const mainImage = getImageUrl(product.product_picture);
    const galleryImages = getImageList(product.multi_picture, product.picture);
    if (!mainImage) return galleryImages;
    return [mainImage, ...galleryImages.filter((src) => src !== mainImage)];
  }, [product.product_picture, product.multi_picture, product.picture]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setSelectedIndex(0);
  }, [product.productdetailid]);

  const safeIndex =
    images.length > 0 ? Math.min(selectedIndex, images.length - 1) : 0;
  const currentSrc = images[safeIndex];

  const move = (delta: number) => {
    if (images.length <= 1) return;
    setSelectedIndex((prev) => (prev + delta + images.length) % images.length);
  };

  return (
    <div className="flex flex-col-reverse sm:flex-row gap-4 rounded-2xl border border-border bg-white p-4 sm:p-6 shadow-[var(--shadow-card)]">
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex sm:flex-col items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Previous image"
            className="hidden sm:flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors"
          >
            <ChevronUp className="h-4 w-4" />
          </button>

          <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto sm:max-h-[340px] scrollbar-hide p-0.5">
            {images.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`View image ${idx + 1}`}
                className={cn(
                  "h-16 w-16 shrink-0 rounded-xl border-2 bg-slate-50 p-1.5 overflow-hidden transition-all",
                  idx === safeIndex
                    ? "border-primary ring-2 ring-primary/15"
                    : "border-border hover:border-slate-300",
                )}
              >
                <SafeImage
                  src={src}
                  alt={`${product.productname} thumbnail ${idx + 1}`}
                  className="object-contain"
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Next image"
            className="hidden sm:flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main preview */}
      <div className="flex-1 aspect-square sm:aspect-[4/3] max-h-[420px] rounded-2xl bg-slate-50 border border-border/60 p-6 flex items-center justify-center overflow-hidden">
        <SafeImage
          src={currentSrc}
          alt={product.productname}
          className="object-contain transition-transform duration-300 hover:scale-105"
          eager
        />
      </div>
    </div>
  );
}
