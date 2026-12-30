import { useNavigate } from 'react-router-dom';
import {
  Heart,
  Share2,
  Clock,
  ShieldCheck,
  ShoppingBag,
  Tag,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import {
  cn,
  formatCurrency,
  formatWeight,
  getDiscountPercent,
  getEffectivePrice,
  sanitizeHtml,
} from '@/lib/utils';
import type { ProductDetail } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { QuantityStepper } from './QuantityStepper';

export function ProductInfo({ product }: { product: ProductDetail }) {
  const navigate = useNavigate();
  const { getItemQty, setItemQty } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const qty = getItemQty(product.productdetailid);
  const wishlisted = isWishlisted(product.productdetailid);
  const effectivePrice = getEffectivePrice(product);
  const discountPercent = getDiscountPercent(product);
  const mrp = Number(product.price) || 0;
  const savings = Math.max(0, mrp - effectivePrice);
  const weightText = formatWeight(product.weight, product.weighttype);
  const safeDescription = sanitizeHtml(product.pd_description || product.description);

  const handleQtyChange = (nextQty: number) => {
    const prev = qty;
    setItemQty(product, nextQty);
    if (prev === 0 && nextQty > 0) toast.success('Added to cart');
    else if (nextQty === 0) toast.success('Removed from cart');
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.productname, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success('Product link copied!');
      }
    } catch {
      // User cancelled share dialog
    }
  };

  const handleWishlist = () => {
    const added = toggleWishlist(product);
    toast.success(added ? 'Saved to wishlist' : 'Removed from wishlist');
  };

  const specs = [
    { label: 'Brand', value: product.brandname },
    { label: 'Pack Size', value: weightText },
    { label: 'Form / Type', value: product.type },
    { label: 'Packaging', value: product.packaging },
    { label: 'Applied For / Concern', value: product.concernname },
    { label: 'Shelf Life', value: '36 Months' },
  ].filter((s) => Boolean(s.value));

  return (
    <div className="space-y-6 rounded-2xl border border-border bg-white p-5 sm:p-7 shadow-[var(--shadow-card)]">
      {/* Offer & Status Badges */}
      <div className="flex flex-wrap items-center gap-2">
        {product.offertype && (
          <Badge variant="warning">
            <Tag className="h-3 w-3" />
            {product.offertype}
          </Badge>
        )}
        <Badge variant="soft">
          <CheckCircle2 className="h-3 w-3" />
          In Stock
        </Badge>
        {discountPercent > 0 && <Badge variant="info">{discountPercent}% OFF</Badge>}
      </div>

      {/* Title & Quick Actions */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          {product.brandname && (
            <button
              type="button"
              onClick={() =>
                product.brandid
                  ? navigate(`/filterpage?brand=${encodeURIComponent(String(product.brandid))}`)
                  : navigate(`/filterpage?q=${encodeURIComponent(product.brandname || '')}`)
              }
              className="text-xs font-bold uppercase tracking-wider text-primary hover:underline"
            >
              {product.brandname}
            </button>
          )}
          <h1 className="text-xl sm:text-2xl font-extrabold text-foreground leading-snug">
            {[product.productname, product.productsubname].filter(Boolean).join(' — ')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {[weightText, product.type, product.packaging].filter(Boolean).join(' • ')}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            variant="outline"
            size="icon"
            onClick={handleWishlist}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={cn(wishlisted && 'border-rose-200 bg-rose-50 text-rose-500 hover:bg-rose-100')}
          >
            <Heart className={cn('h-4 w-4', wishlisted && 'fill-current')} />
          </Button>
          <Button variant="outline" size="icon" onClick={handleShare} aria-label="Share product">
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Separator />

      {/* Pricing */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="text-3xl font-extrabold text-foreground">
            {formatCurrency(effectivePrice)}
          </span>
          {discountPercent > 0 && (
            <>
              <span className="text-base text-muted-foreground line-through">
                MRP {formatCurrency(mrp)}
              </span>
              <Badge variant="warning" className="text-xs">
                Save {formatCurrency(savings)}
              </Badge>
            </>
          )}
        </div>
        <p className="text-xs text-muted-foreground">Inclusive of all taxes</p>
      </div>

      {/* Delivery & Authenticity */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-border px-3.5 py-2.5 text-sm">
          <Clock className="h-4 w-4 text-primary shrink-0" />
          <span>
            Delivery within <strong className="text-foreground">1–3 days</strong>
          </span>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-border px-3.5 py-2.5 text-sm">
          <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
          <span>100% genuine product</span>
        </div>
      </div>

      {/* CTAs */}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <QuantityStepper
          qty={qty}
          onChange={handleQtyChange}
          size="lg"
          addLabel="Add to Cart"
          className="min-w-[168px]"
        />
        <Button
          size="lg"
          variant="outline"
          onClick={() => {
            if (qty === 0) setItemQty(product, 1);
            navigate('/productcart');
          }}
        >
          <ShoppingBag className="h-4 w-4" />
          Buy Now
        </Button>
        <Button size="lg" variant="ghost" onClick={() => navigate('/filterpage')}>
          Continue Shopping
        </Button>
      </div>

      {/* Description (DOMPurify-sanitized HTML) */}
      {safeDescription && (
        <>
          <Separator />
          <div>
            <h2 className="text-base font-bold text-foreground mb-2">Product Description</h2>
            <div
              className="prose-description"
              dangerouslySetInnerHTML={{ __html: safeDescription }}
            />
          </div>
        </>
      )}

      {/* Specifications */}
      {specs.length > 0 && (
        <>
          <Separator />
          <div>
            <h2 className="text-base font-bold text-foreground mb-3">Specifications</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center justify-between gap-4 border-b border-border/60 pb-2"
                >
                  <dt className="text-muted-foreground">{spec.label}</dt>
                  <dd className="font-semibold text-foreground text-right">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </>
      )}
    </div>
  );
}
