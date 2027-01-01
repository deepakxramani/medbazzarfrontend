import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Banknote,
  ShieldCheck,
  Truck,
  Tag,
  Loader2,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '@/context/CartContext';
import { postData } from '@/services/api';
import { FREE_DELIVERY_THRESHOLD } from '@/lib/constants';
import { formatCurrency } from '@/lib/utils';
import type { UserAddress, UserProfile } from '@/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import logo from '@/assets/medbazzar-logo.png';

interface OrderSummaryProps {
  user: UserProfile | null;
  isAuthenticated: boolean;
  selectedAddress: UserAddress | null;
  onAddAddressClick: () => void;
}

const RAZORPAY_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window !== 'undefined' && window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function OrderSummary({
  user,
  isAuthenticated,
  selectedAddress,
  onAddAddressClick,
}: OrderSummaryProps) {
  const navigate = useNavigate();
  const {
    itemList,
    itemCount,
    mrpTotal,
    discount,
    deliveryFee,
    netTotal,
    amountForFreeDelivery,
    clearCart,
  } = useCart();

  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'online'>('cod');
  const [instructions, setInstructions] = useState('');
  const [placing, setPlacing] = useState(false);
  const [orderPlacedId, setOrderPlacedId] = useState<string | null>(null);

  const razorpayKey = import.meta.env.VITE_SERVER_URL_RAZORPAY_API_KEY;

  useEffect(() => {
    if (paymentMethod === 'online') {
      loadRazorpayScript();
    }
  }, [paymentMethod]);

  const saveOrder = async (status: 'Online' | 'COD', paymentid: string) => {
    setPlacing(true);
    const res = await postData('users/save_order', {
      userid: user?.userid,
      orderdate: new Date().toISOString().split('T')[0],
      mobileno: user?.mobileno,
      emailid: user?.emailid,
      paymentstatus: status,
      paymentid,
      instructions: instructions.trim() || undefined,
      orderlist: itemList.map((item) => ({
        ...item,
        qty: item.cartQty,
      })),
    });
    setPlacing(false);

    if (res.ok && res.status) {
      toast.success('Order placed successfully!');
      setOrderPlacedId(paymentid || 'CONFIRMED');
      clearCart();
    } else {
      toast.error(res.message || 'Could not save order. Please contact support.');
    }
  };

  const handleCheckout = async () => {
    if (itemCount === 0) {
      toast.error('Your cart is empty');
      return;
    }
    if (!isAuthenticated) {
      navigate('/loginscreen', { state: { from: '/productcart' } });
      return;
    }
    if (!selectedAddress) {
      toast.error('Please add a delivery address first.');
      onAddAddressClick();
      return;
    }

    if (paymentMethod === 'cod') {
      await saveOrder('COD', `COD-${Date.now()}`);
      return;
    }

    // Online payment via Razorpay
    if (!razorpayKey) {
      toast.error('Online payment is not configured yet. Please use Cash on Delivery.');
      return;
    }
    setPlacing(true);
    const ready = await loadRazorpayScript();
    setPlacing(false);

    if (!ready || !window.Razorpay) {
      toast.error('Payment gateway failed to load. Please check your connection or use COD.');
      return;
    }

    const rzp = new window.Razorpay({
      key: razorpayKey,
      amount: Math.round(netTotal * 100),
      currency: 'INR',
      name: 'MedBazzar',
      description: `Order for ${itemCount} item(s)`,
      image: logo,
      handler: (response) => {
        saveOrder('Online', response.razorpay_payment_id);
      },
      prefill: {
        name: user?.username,
        contact: user?.mobileno,
        email: user?.emailid,
      },
      notes: {
        address: `${selectedAddress.address}, ${selectedAddress.city} - ${selectedAddress.pincode}`,
      },
      theme: { color: '#065f46' },
      modal: {
        ondismiss: () => toast('Payment cancelled'),
      },
    });
    rzp.open();
  };

  if (orderPlacedId) {
    return (
      <Card className="p-6 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground">Order Confirmed!</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Reference: <strong className="text-foreground">{orderPlacedId}</strong>
          </p>
        </div>
        <Button className="w-full" onClick={() => navigate('/filterpage')}>
          Continue Shopping
        </Button>
      </Card>
    );
  }

  const freeDeliveryProgress = Math.min(
    100,
    Math.round(((FREE_DELIVERY_THRESHOLD - amountForFreeDelivery) / FREE_DELIVERY_THRESHOLD) * 100),
  );

  const ctaLabel = !isAuthenticated
    ? 'Sign In to Proceed'
    : !selectedAddress
      ? 'Add Address to Checkout'
      : paymentMethod === 'online'
        ? `Pay ${formatCurrency(netTotal)}`
        : `Place Order • ${formatCurrency(netTotal)}`;

  return (
    <Card className="p-5 space-y-5 sticky top-24">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-foreground">Order Summary</h2>
        <span className="text-xs font-medium text-muted-foreground">
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
      </div>

      {/* Free delivery progress */}
      <div className="rounded-xl border border-emerald-200/80 bg-primary-soft/70 p-3 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary">
          <Truck className="h-4 w-4 shrink-0" />
          {amountForFreeDelivery > 0 ? (
            <span>
              Add {formatCurrency(amountForFreeDelivery)} more for{' '}
              <strong>FREE delivery</strong>
            </span>
          ) : (
            <span>Yay! You&apos;ve unlocked <strong>FREE delivery</strong></span>
          )}
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-200/70">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${freeDeliveryProgress}%` }}
          />
        </div>
      </div>

      {/* Totals */}
      <div className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">MRP Total</span>
          <span className="font-medium text-foreground">{formatCurrency(mrpTotal)}</span>
        </div>
        {discount > 0 && (
          <div className="flex items-center justify-between text-emerald-700">
            <span className="inline-flex items-center gap-1">
              <Tag className="h-3.5 w-3.5" />
              Discount Savings
            </span>
            <span className="font-semibold">−{formatCurrency(discount)}</span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Delivery Fee</span>
          <span className={deliveryFee === 0 ? 'font-semibold text-emerald-700' : 'font-medium'}>
            {deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}
          </span>
        </div>
        <Separator />
        <div className="flex items-center justify-between text-base">
          <span className="font-bold text-foreground">Total Payable</span>
          <span className="font-extrabold text-foreground">{formatCurrency(netTotal)}</span>
        </div>
        {discount > 0 && (
          <p className="text-xs font-medium text-emerald-700">
            You save {formatCurrency(discount)} on this order!
          </p>
        )}
      </div>

      <Separator />

      {/* Payment method */}
      <div className="space-y-2.5">
        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Payment Method
        </Label>
        <RadioGroup
          value={paymentMethod}
          onValueChange={(v) => setPaymentMethod(v as 'cod' | 'online')}
          className="space-y-2"
        >
          <label
            className={`flex items-center gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
              paymentMethod === 'cod'
                ? 'border-primary bg-primary-soft/50'
                : 'border-border hover:bg-slate-50'
            }`}
          >
            <RadioGroupItem value="cod" id="pay-cod" />
            <Banknote className="h-4 w-4 text-primary shrink-0" />
            <div className="text-sm">
              <p className="font-semibold text-foreground leading-none">Cash on Delivery</p>
              <p className="text-xs text-muted-foreground mt-0.5">Pay when delivered</p>
            </div>
          </label>

          <label
            className={`flex items-center gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
              paymentMethod === 'online'
                ? 'border-primary bg-primary-soft/50'
                : 'border-border hover:bg-slate-50'
            }`}
          >
            <RadioGroupItem value="online" id="pay-online" />
            <CreditCard className="h-4 w-4 text-primary shrink-0" />
            <div className="text-sm">
              <p className="font-semibold text-foreground leading-none">Pay Online</p>
              <p className="text-xs text-muted-foreground mt-0.5">UPI, Cards, Net Banking</p>
            </div>
          </label>
        </RadioGroup>
      </div>

      {/* Delivery instructions */}
      <div className="space-y-1.5">
        <Label htmlFor="delivery-note" className="text-xs font-semibold text-muted-foreground">
          Delivery Instructions (optional)
        </Label>
        <Textarea
          id="delivery-note"
          rows={2}
          maxLength={200}
          placeholder="Call on arrival, leave at reception..."
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          className="min-h-[60px] text-xs"
        />
      </div>

      <Button size="lg" className="w-full" onClick={handleCheckout} disabled={placing || itemCount === 0}>
        {placing ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ArrowRight className="h-4 w-4" />
        )}
        {ctaLabel}
      </Button>

      <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5 text-primary" />
        Safe &amp; encrypted checkout
      </p>
    </Card>
  );
}
