import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatCurrency, getEffectivePrice, getImageUrl } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { SafeImage } from '@/components/common/SafeImage';

export function CartPreviewPopover() {
  const navigate = useNavigate();
  const { itemList, itemCount, subtotal, removeFromCart } = useCart();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`Open cart preview (${itemCount} items)`}
        >
          <ShoppingCart className="h-5 w-5" />
          {itemCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
              {itemCount > 9 ? '9+' : itemCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-border">
          <p className="text-sm font-bold text-foreground">Your Cart</p>
          <span className="text-xs font-medium text-muted-foreground">
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </span>
        </div>

        {itemList.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <ShoppingCart className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-foreground">Your cart is empty</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Add medicines or wellness items to get started.
            </p>
            <Button size="sm" className="mt-4" onClick={() => navigate('/filterpage')}>
              Browse Products
            </Button>
          </div>
        ) : (
          <>
            <div className="max-h-64 overflow-y-auto divide-y divide-border">
              {itemList.map((item) => (
                <div key={item.productdetailid} className="flex items-center gap-3 px-4 py-3">
                  <div className="h-12 w-12 shrink-0 rounded-lg bg-slate-50 p-1 border border-border">
                    <SafeImage
                      src={getImageUrl(item.product_picture || item.picture)}
                      alt={item.productname}
                      className="object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-foreground truncate">
                      {item.productname}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Qty {item.cartQty} × {formatCurrency(getEffectivePrice(item))}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productdetailid)}
                    aria-label={`Remove ${item.productname}`}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-destructive-soft hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <Separator />
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-bold text-foreground">{formatCurrency(subtotal)}</span>
              </div>
              <Button className="w-full" onClick={() => navigate('/productcart')}>
                Proceed to Cart
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
