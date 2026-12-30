import { useNavigate } from "react-router-dom";
import { Heart, Clock, Zap } from "lucide-react";
import toast from "react-hot-toast";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import {
  cn,
  formatCurrency,
  formatWeight,
  getDiscountPercent,
  getEffectivePrice,
  getImageUrl,
} from "@/lib/utils";
import type { ProductDetail } from "@/types";
import { SafeImage } from "@/components/common/SafeImage";
import { QuantityStepper } from "./QuantityStepper";

interface ProductCardProps {
  product: ProductDetail;
  layout?: "grid" | "list";
  className?: string;
}

export function ProductCard({
  product,
  layout = "grid",
  className,
}: ProductCardProps) {
  const navigate = useNavigate();
  const { getItemQty, setItemQty } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const qty = getItemQty(product.productdetailid);
  const wishlisted = isWishlisted(product.productdetailid);
  const effectivePrice = getEffectivePrice(product);
  const discountPercent = getDiscountPercent(product);
  const weightText = formatWeight(product.weight, product.weighttype);
  const title = [product.productname, product.productsubname]
    .filter(Boolean)
    .join(" — ");

  const openDetails = () => {
    navigate(
      `/productdetailsui?id=${encodeURIComponent(String(product.productdetailid))}`,
      { state: { data: product } },
    );
  };

  const handleQtyChange = (nextQty: number) => {
    const prev = qty;
    setItemQty(product, nextQty);
    if (prev === 0 && nextQty > 0) {
      toast.success("Added to cart");
    } else if (nextQty === 0) {
      toast.success("Removed from cart");
    }
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    const added = toggleWishlist(product);
    toast.success(added ? "Saved to wishlist" : "Removed from wishlist");
  };

  if (layout === "list") {
    return (
      <article
        onClick={openDetails}
        className={cn(
          "group flex flex-col sm:flex-row gap-4 rounded-2xl border border-border bg-white p-4 shadow-[var(--shadow-card)] transition-all duration-200 hover:shadow-[var(--shadow-card-hover)] hover:border-emerald-200 cursor-pointer",
          className,
        )}
      >
        <div className="relative h-36 w-full sm:h-32 sm:w-32 shrink-0 rounded-xl bg-slate-50 p-3 flex items-center justify-center overflow-hidden">
          {discountPercent > 0 && (
            <span className="absolute left-2 top-2 z-10 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-900">
              {discountPercent}% OFF
            </span>
          )}
          <SafeImage
            src={getImageUrl(product.product_picture || product.picture)}
            alt={title}
            className="object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        <div className="flex flex-1 flex-col justify-between min-w-0">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                {product.brandname && (
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                    {product.brandname}
                  </p>
                )}
                <h3 className="text-sm sm:text-base font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                  {title}
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {[weightText, product.type, product.packaging]
                    .filter(Boolean)
                    .join(" • ")}
                </p>
              </div>
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={
                  wishlisted ? "Remove from wishlist" : "Save to wishlist"
                }
                className={cn(
                  "shrink-0 rounded-full p-2 transition-colors hover:bg-slate-100",
                  wishlisted
                    ? "text-rose-500"
                    : "text-slate-400 hover:text-rose-500",
                )}
              >
                <Heart
                  className={cn("h-4 w-4", wishlisted && "fill-current")}
                />
              </button>
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5 text-emerald-600" />
              Delivery in{" "}
              <span className="font-semibold text-foreground">1–3 days</span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/70">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-foreground">
                {formatCurrency(effectivePrice)}
              </span>
              {discountPercent > 0 && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatCurrency(product.price)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <QuantityStepper
                qty={qty}
                onChange={handleQtyChange}
                size="sm"
                addLabel="Add to Cart"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (qty === 0) setItemQty(product, 1);
                  navigate("/productcart");
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-primary bg-primary-soft px-3 text-xs font-semibold text-primary hover:bg-emerald-100 transition-colors"
              >
                <Zap className="h-3.5 w-3.5" />
                Buy
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={openDetails}
      className={cn(
        "group flex h-full flex-col rounded-2xl border border-border bg-white shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)] hover:border-emerald-200 cursor-pointer overflow-hidden",
        className,
      )}
    >
      {/* Image area */}
      <div className="relative aspect-square bg-slate-50 p-4 flex items-center justify-center overflow-hidden">
        {discountPercent > 0 && (
          <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold text-slate-900 shadow-sm">
            {discountPercent}% OFF
          </span>
        )}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className={cn(
            "absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition-all hover:scale-105",
            wishlisted ? "text-rose-500" : "text-slate-400 hover:text-rose-500",
          )}
        >
          <Heart className={cn("h-4 w-4", wishlisted && "fill-current")} />
        </button>

        <SafeImage
          src={getImageUrl(product.product_picture || product.picture)}
          alt={title}
          className="object-contain transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3.5">
        {product.brandname && (
          <p className="text-[10px] font-semibold uppercase tracking-wider text-primary truncate">
            {product.brandname}
          </p>
        )}
        <h3 className="mt-0.5 text-sm font-semibold text-foreground line-clamp-2 min-h-[2.5rem] group-hover:text-primary transition-colors">
          {title}
        </h3>
        {weightText && (
          <p className="mt-0.5 text-xs text-muted-foreground truncate">
            {weightText}
          </p>
        )}

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-bold text-foreground">
              {formatCurrency(effectivePrice)}
            </span>
            {discountPercent > 0 && (
              <span className="text-xs text-muted-foreground line-through">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <div className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock className="h-3 w-3 text-emerald-600 shrink-0" />
            <span>Delivery in 1–3 days</span>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <QuantityStepper
              qty={qty}
              onChange={handleQtyChange}
              size="sm"
              className="flex-1"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (qty === 0) setItemQty(product, 1);
                navigate("/productcart");
              }}
              aria-label={`Buy ${title} now`}
              className="inline-flex h-8 items-center justify-center rounded-lg border border-primary bg-primary-soft px-2.5 text-xs font-semibold text-primary hover:bg-emerald-100 transition-colors"
            >
              Buy
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
