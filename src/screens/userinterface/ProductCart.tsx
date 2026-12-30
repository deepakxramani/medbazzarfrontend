import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Trash2,
  Heart,
  MapPin,
  Plus,
  Clock,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { postData } from '@/services/api';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import {
  cn,
  formatAddress,
  formatCurrency,
  formatWeight,
  getDiscountPercent,
  getEffectivePrice,
  getImageUrl,
} from '@/lib/utils';
import type { UserAddress } from '@/types';
import { StorefrontLayout } from '@/components/layout/StorefrontLayout';
import { SafeImage } from '@/components/common/SafeImage';
import { QuantityStepper } from '@/components/storefront/QuantityStepper';
import { OrderSummary } from '@/components/storefront/OrderSummary';
import { AddressDrawer } from '@/components/storefront/AddressDrawer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProductCart() {
  useDocumentTitle('Your Cart');
  const navigate = useNavigate();
  const { user, isUserAuthenticated } = useAuth();
  const { itemList, setItemQty, removeFromCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loadingAddr, setLoadingAddr] = useState(false);
  const [addrError, setAddrError] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const fetchAddresses = useCallback(async () => {
    if (!user?.mobileno) {
      setAddresses([]);
      return;
    }
    setLoadingAddr(true);
    setAddrError(null);
    const res = await postData<UserAddress[]>('users/check_user_address', {
      mobileno: user.mobileno,
    });
    setLoadingAddr(false);

    if (!res.ok) {
      setAddrError(res.error || 'Could not load saved addresses.');
    } else if (res.status && Array.isArray(res.data)) {
      setAddresses(res.data);
      setSelectedIndex(0);
    } else {
      setAddresses([]);
    }
  }, [user?.mobileno]);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  const selectedAddress = addresses[selectedIndex] ?? null;

  return (
    <StorefrontLayout showCategoryNav={false}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
              Shopping Cart
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {itemList.length} {itemList.length === 1 ? 'product' : 'products'} in your bag
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/filterpage">
              <ArrowLeft className="h-4 w-4" />
              Continue Shopping
            </Link>
          </Button>
        </div>

        {itemList.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart className="h-7 w-7" />}
            title="Your cart is empty"
            description="Looks like you haven't added any healthcare items yet. Explore our catalog to find great deals."
            action={
              <Button size="lg" asChild>
                <Link to="/filterpage">Start Shopping</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Address + Items */}
            <div className="lg:col-span-8 space-y-5">
              {/* Delivery Address Card */}
              <Card className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h2 className="text-base font-bold text-foreground inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    Delivery Address
                  </h2>
                  {isUserAuthenticated && (
                    <Button
                      size="sm"
                      variant="soft"
                      onClick={() => setDrawerOpen(true)}
                    >
                      <Plus className="h-4 w-4" />
                      Add New Address
                    </Button>
                  )}
                </div>

                {!isUserAuthenticated ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-slate-50 border border-border p-4">
                    <p className="text-sm text-muted-foreground">
                      Sign in to select or add your delivery address.
                    </p>
                    <Button
                      size="sm"
                      onClick={() =>
                        navigate('/loginscreen', { state: { from: '/productcart' } })
                      }
                    >
                      Sign In
                    </Button>
                  </div>
                ) : loadingAddr ? (
                  <Skeleton className="h-20 w-full rounded-xl" />
                ) : addrError ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-destructive-soft px-4 py-3 text-sm text-destructive">
                    <span className="inline-flex items-center gap-2">
                      <AlertCircle className="h-4 w-4" />
                      {addrError}
                    </span>
                    <Button size="sm" variant="outline" onClick={fetchAddresses}>
                      Retry
                    </Button>
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-dashed border-border p-4">
                    <p className="text-sm text-muted-foreground">
                      No saved address yet. Add one to complete your order.
                    </p>
                    <Button size="sm" onClick={() => setDrawerOpen(true)}>
                      <Plus className="h-4 w-4" />
                      Add Address
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {addresses.map((addr, idx) => {
                      const active = idx === selectedIndex;
                      return (
                        <button
                          key={addr.addressid ?? idx}
                          type="button"
                          onClick={() => setSelectedIndex(idx)}
                          className={cn(
                            'text-left rounded-xl border p-3.5 transition-all',
                            active
                              ? 'border-primary bg-primary-soft/50 ring-1 ring-primary/20'
                              : 'border-border bg-white hover:border-slate-300',
                          )}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-sm font-bold text-foreground truncate">
                              {user?.username || 'Recipient'}
                            </span>
                            {active && <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {formatAddress(addr.address)}
                          </p>
                          {addr.landmark && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Landmark: {addr.landmark}
                            </p>
                          )}
                          <p className="text-xs font-medium text-foreground mt-1">
                            {addr.city}, {addr.state} — {addr.pincode}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </Card>

              {/* Cart Items */}
              <div className="space-y-3">
                {itemList.map((item) => {
                  const effectivePrice = getEffectivePrice(item);
                  const discountPercent = getDiscountPercent(item);
                  const weightText = formatWeight(item.weight, item.weighttype);
                  const saved = isWishlisted(item.productdetailid);

                  return (
                    <Card
                      key={item.productdetailid}
                      className="p-4 sm:p-5 flex gap-4 items-start"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/productdetailsui?id=${encodeURIComponent(String(item.productdetailid))}`,
                            { state: { data: item } },
                          )
                        }
                        className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-xl bg-slate-50 border border-border p-2 overflow-hidden"
                      >
                        <SafeImage
                          src={getImageUrl(item.product_picture || item.picture)}
                          alt={item.productname}
                          className="object-contain"
                        />
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="min-w-0">
                            {item.brandname && (
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                                {item.brandname}
                              </p>
                            )}
                            <h3 className="text-sm sm:text-base font-bold text-foreground line-clamp-2">
                              {[item.productname, item.productsubname]
                                .filter(Boolean)
                                .join(' — ')}
                            </h3>
                            {weightText && (
                              <p className="text-xs text-muted-foreground mt-0.5">{weightText}</p>
                            )}
                          </div>

                          <QuantityStepper
                            qty={item.cartQty}
                            onChange={(next) => {
                              setItemQty(item, next);
                              if (next === 0) toast.success('Item removed from cart');
                            }}
                            size="sm"
                          />
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className="text-lg font-extrabold text-foreground">
                            {formatCurrency(effectivePrice * item.cartQty)}
                          </span>
                          {discountPercent > 0 && (
                            <span className="text-xs text-muted-foreground line-through">
                              {formatCurrency((Number(item.price) || 0) * item.cartQty)}
                            </span>
                          )}
                          <span className="text-xs text-muted-foreground">
                            ({formatCurrency(effectivePrice)} each)
                          </span>
                        </div>

                        <div className="mt-3 pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Clock className="h-3.5 w-3.5 text-primary" />
                            Delivery within <strong className="text-foreground">1–3 days</strong>
                          </span>

                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className={cn(
                                'h-7 px-2 text-xs',
                                saved ? 'text-rose-500' : 'text-muted-foreground',
                              )}
                              onClick={() => {
                                const added = toggleWishlist(item);
                                toast.success(added ? 'Saved to wishlist' : 'Removed from wishlist');
                              }}
                            >
                              <Heart className={cn('h-3.5 w-3.5', saved && 'fill-current')} />
                              {saved ? 'Saved' : 'Save for later'}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs text-destructive hover:bg-destructive-soft hover:text-destructive"
                              onClick={() => {
                                removeFromCart(item.productdetailid);
                                toast.success('Removed from cart');
                              }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Summary */}
            <div className="lg:col-span-4">
              <OrderSummary
                user={user}
                isAuthenticated={isUserAuthenticated}
                selectedAddress={selectedAddress}
                onAddAddressClick={() => setDrawerOpen(true)}
              />
            </div>
          </div>
        )}
      </div>

      <AddressDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        mobileno={user?.mobileno}
        username={user?.username}
        onSaved={fetchAddresses}
      />
    </StorefrontLayout>
  );
}
