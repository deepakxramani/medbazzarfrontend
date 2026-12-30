import { useState, type FormEvent } from 'react';
import { Loader2, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { postData } from '@/services/api';
import { isValidPincode } from '@/lib/utils';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

interface AddressDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mobileno?: string;
  username?: string;
  onSaved: () => void;
}

export function AddressDrawer({
  open,
  onOpenChange,
  mobileno,
  username,
  onSaved,
}: AddressDrawerProps) {
  const [addressOne, setAddressOne] = useState('');
  const [addressTwo, setAddressTwo] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pincode, setPincode] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!addressOne.trim()) next.addressOne = 'Address line 1 is required.';
    if (!isValidPincode(pincode)) next.pincode = 'Enter a valid 6-digit pincode.';
    if (!city.trim()) next.city = 'City is required.';
    if (!state.trim()) next.state = 'State is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const resetForm = () => {
    setAddressOne('');
    setAddressTwo('');
    setLandmark('');
    setPincode('');
    setCity('');
    setState('');
    setErrors({});
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!mobileno) {
      toast.error('Please sign in to save an address.');
      return;
    }
    if (!validate()) return;

    setSaving(true);
    const body = {
      mobileno,
      address: [addressOne.trim(), addressTwo.trim()].filter(Boolean).join('*'),
      landmark: landmark.trim(),
      pincode: pincode.trim(),
      city: city.trim(),
      state: state.trim(),
    };
    const res = await postData('users/submit_user_address', body);
    setSaving(false);

    if (res.ok && res.status) {
      toast.success('Delivery address saved!');
      resetForm();
      onOpenChange(false);
      onSaved();
    } else {
      toast.error(res.message || 'Could not save address. Please try again.');
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="p-0">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            Add Delivery Address
          </SheetTitle>
          <SheetDescription>
            {username ? `${username}, enter` : 'Enter'} where you&apos;d like your order delivered.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto p-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="addr-1">Address Line 1 *</Label>
            <Input
              id="addr-1"
              placeholder="Flat / House No., Building Name"
              value={addressOne}
              error={Boolean(errors.addressOne)}
              onChange={(e) => {
                setAddressOne(e.target.value);
                setErrors((prev) => ({ ...prev, addressOne: '' }));
              }}
            />
            {errors.addressOne && <p className="text-xs text-destructive">{errors.addressOne}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr-2">Address Line 2</Label>
            <Input
              id="addr-2"
              placeholder="Street, Area, Locality (optional)"
              value={addressTwo}
              onChange={(e) => setAddressTwo(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr-landmark">Landmark</Label>
            <Input
              id="addr-landmark"
              placeholder="Near hospital, metro station, etc."
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr-pin">Pincode *</Label>
            <Input
              id="addr-pin"
              inputMode="numeric"
              maxLength={6}
              placeholder="e.g. 474001"
              value={pincode}
              error={Boolean(errors.pincode)}
              onChange={(e) => {
                setPincode(e.target.value.replace(/\D/g, '').slice(0, 6));
                setErrors((prev) => ({ ...prev, pincode: '' }));
              }}
            />
            {errors.pincode && <p className="text-xs text-destructive">{errors.pincode}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="addr-city">City *</Label>
              <Input
                id="addr-city"
                placeholder="City"
                value={city}
                error={Boolean(errors.city)}
                onChange={(e) => {
                  setCity(e.target.value);
                  setErrors((prev) => ({ ...prev, city: '' }));
                }}
              />
              {errors.city && <p className="text-xs text-destructive">{errors.city}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="addr-state">State *</Label>
              <Input
                id="addr-state"
                placeholder="State"
                value={state}
                error={Boolean(errors.state)}
                onChange={(e) => {
                  setState(e.target.value);
                  setErrors((prev) => ({ ...prev, state: '' }));
                }}
              />
              {errors.state && <p className="text-xs text-destructive">{errors.state}</p>}
            </div>
          </div>

          <div className="pt-4 mt-auto">
            <Button type="submit" size="lg" className="w-full" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save &amp; Proceed
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
