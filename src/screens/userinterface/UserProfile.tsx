import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Camera,
  Loader2,
  LogOut,
  Heart,
  MapPin,
  User,
  Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { postData } from '@/services/api';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import {
  formatAddress,
  getImageUrl,
  isValidEmail,
  validateImageFile,
} from '@/lib/utils';
import type { UserAddress, UserProfile as UserProfileType } from '@/types';
import { StorefrontLayout } from '@/components/layout/StorefrontLayout';
import { ProductCard } from '@/components/storefront/ProductCard';
import { AddressDrawer } from '@/components/storefront/AddressDrawer';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EmptyState } from '@/components/ui/empty-state';

export default function UserProfile() {
  useDocumentTitle('My Account');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, updateUser, logoutUser } = useAuth();
  const { itemList: wishlistItems, count: wishlistCount } = useWishlist();

  const initialTab = searchParams.get('tab') === 'wishlist'
    ? 'wishlist'
    : searchParams.get('tab') === 'addresses'
      ? 'addresses'
      : 'profile';

  const [username, setUsername] = useState(user?.username || '');
  const [emailid, setEmailid] = useState(user?.emailid || '');
  const [address, setAddress] = useState(user?.address || '');
  const [avatarUrl, setAvatarUrl] = useState(getImageUrl(user?.picture));
  const [saving, setSaving] = useState(false);
  const [uploadingPic, setUploadingPic] = useState(false);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const blobRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (blobRef.current) URL.revokeObjectURL(blobRef.current);
    };
  }, []);

  const fetchUserData = useCallback(async () => {
    if (!user?.mobileno) return;
    const res = await postData<UserProfileType>('users/check_userdata', {
      mobileno: user.mobileno,
    });
    if (res.ok && res.status && res.data && !Array.isArray(res.data)) {
      if (res.data.picture) setAvatarUrl(getImageUrl(res.data.picture));
      if (res.data.username) setUsername(res.data.username);
      if (res.data.emailid) setEmailid(res.data.emailid);
      if (res.data.address) setAddress(res.data.address);
      updateUser(res.data);
    }
  }, [user?.mobileno, updateUser]);

  const fetchAddresses = useCallback(async () => {
    if (!user?.mobileno) return;
    const res = await postData<UserAddress[]>('users/check_user_address', {
      mobileno: user.mobileno,
    });
    if (res.ok && res.status && Array.isArray(res.data)) {
      setAddresses(res.data);
    }
  }, [user?.mobileno]);

  useEffect(() => {
    fetchUserData();
    fetchAddresses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.mobileno]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      toast.error('Name cannot be empty.');
      return;
    }
    if (!isValidEmail(emailid)) {
      toast.error('Enter a valid email address.');
      return;
    }
    setSaving(true);
    const payload = {
      username: username.trim(),
      mobileno: user?.mobileno,
      emailid: emailid.trim(),
      address: address.trim(),
    };
    const res = await postData('users/edit_user_data', payload);
    setSaving(false);

    if (res.ok && res.status) {
      updateUser(payload);
      toast.success('Profile updated successfully!');
    } else {
      toast.error(res.message || 'Could not update profile.');
    }
  };

  const handlePictureChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.mobileno) return;
    const invalid = validateImageFile(file);
    if (invalid) {
      toast.error(invalid);
      return;
    }

    if (blobRef.current) URL.revokeObjectURL(blobRef.current);
    const preview = URL.createObjectURL(file);
    blobRef.current = preview;
    setAvatarUrl(preview);

    const formData = new FormData();
    formData.append('mobileno', user.mobileno);
    formData.append('picture', file);

    setUploadingPic(true);
    const res = await postData('users/edit_user_picture', formData);
    setUploadingPic(false);

    if (res.ok && res.status) {
      toast.success('Profile picture updated!');
      fetchUserData();
    } else {
      toast.error(res.message || 'Failed to upload picture.');
    }
  };

  const handleLogout = () => {
    logoutUser();
    toast.success('Signed out successfully');
    navigate('/');
  };

  const initials = (user?.username || 'U').charAt(0).toUpperCase();

  return (
    <StorefrontLayout showCategoryNav={false}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-10 space-y-6">
        {/* Profile Header Card */}
        <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="h-20 w-20 border-2 border-primary/20">
                <AvatarImage src={avatarUrl} alt={user?.username || 'User'} />
                <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
              </Avatar>
              <label
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-primary text-white shadow cursor-pointer hover:bg-primary-hover transition-colors"
                title="Change profile picture"
              >
                {uploadingPic ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5" />
                )}
                <input
                  type="file"
                  hidden
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handlePictureChange}
                />
              </label>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-foreground">
                {user?.username || 'Customer'}
              </h1>
              <p className="text-sm text-muted-foreground">+91 {user?.mobileno}</p>
              {user?.emailid && <p className="text-xs text-muted-foreground">{user.emailid}</p>}
            </div>
          </div>

          <Button
            variant="outline"
            onClick={handleLogout}
            className="text-destructive hover:bg-destructive-soft hover:text-destructive self-start sm:self-center"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </Card>

        {/* Tabs */}
        <Tabs
          value={initialTab}
          onValueChange={(val) => setSearchParams({ tab: val }, { replace: true })}
        >
          <TabsList className="w-full sm:w-auto justify-start overflow-x-auto">
            <TabsTrigger value="profile">
              <User className="h-4 w-4" />
              Account Details
            </TabsTrigger>
            <TabsTrigger value="addresses">
              <MapPin className="h-4 w-4" />
              Addresses ({addresses.length})
            </TabsTrigger>
            <TabsTrigger value="wishlist">
              <Heart className="h-4 w-4" />
              Wishlist ({wishlistCount})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card className="p-6">
              <form onSubmit={handleSave} className="max-w-lg space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="prof-name">Full Name</Label>
                  <Input
                    id="prof-name"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-phone">Mobile Number</Label>
                  <Input id="prof-phone" value={user?.mobileno || ''} disabled className="bg-slate-50" />
                  <p className="text-[11px] text-muted-foreground">
                    Mobile number is linked to your account and cannot be changed here.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-email">Email Address</Label>
                  <Input
                    id="prof-email"
                    type="email"
                    value={emailid}
                    onChange={(e) => setEmailid(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-addr">Default Address</Label>
                  <Input
                    id="prof-addr"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your primary address"
                  />
                </div>
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="addresses">
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-foreground">Saved Delivery Addresses</h2>
                <Button size="sm" onClick={() => setDrawerOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Add Address
                </Button>
              </div>
              {addresses.length === 0 ? (
                <EmptyState
                  icon={<MapPin className="h-6 w-6" />}
                  title="No saved addresses"
                  description="Add a delivery address for faster checkout."
                  className="py-10"
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {addresses.map((addr, idx) => (
                    <div
                      key={addr.addressid ?? idx}
                      className="rounded-xl border border-border bg-slate-50/60 p-4"
                    >
                      <p className="text-sm font-bold text-foreground">{user?.username}</p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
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
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="wishlist">
            {wishlistItems.length === 0 ? (
              <EmptyState
                icon={<Heart className="h-6 w-6" />}
                title="Your wishlist is empty"
                description="Save medicines and health products you want to buy later."
                action={
                  <Button onClick={() => navigate('/filterpage')}>Browse Products</Button>
                }
              />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {wishlistItems.map((item) => (
                  <ProductCard key={item.productdetailid} product={item} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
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
