import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { postData } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { isValidEmail } from '@/lib/utils';
import type { AdminUser } from '@/types';
import logo from '@/assets/MedBazzarNewLogo1.png';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export default function AdminLogin() {
  useDocumentTitle('Admin Sign In');
  const navigate = useNavigate();
  const location = useLocation();
  const { loginAdmin } = useAuth();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/admindashboard';

  const [emailid, setEmailid] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!emailid.trim() || !isValidEmail(emailid)) {
      setError('Please enter a valid admin email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    const res = await postData<AdminUser>('admin/check_admin_login', {
      emailid: emailid.trim(),
      password,
    });
    setLoading(false);

    if (res.ok && res.status && res.data && !Array.isArray(res.data)) {
      loginAdmin(res.data, res.data.token);
      toast.success('Signed in to Admin Portal');
      navigate(redirectTo, { replace: true });
    } else {
      setError(res.message || 'Invalid email or password.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-emerald-50/40 to-slate-100 p-4">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center">
          <Link to="/" className="inline-flex flex-col items-center gap-2">
            <img src={logo} alt="MedBazzar" className="h-11 w-auto object-contain" />
          </Link>
        </div>

        <Card className="p-7 shadow-xl">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-extrabold text-foreground">Admin Sign In</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage catalog, banners, and store inventory.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email">Email Address</Label>
              <Input
                id="admin-email"
                type="email"
                autoComplete="email"
                autoFocus
                placeholder="admin@medbazzar.in"
                value={emailid}
                onChange={(e) => {
                  setEmailid(e.target.value);
                  setError(null);
                }}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-password">Password</Label>
              <div className="relative">
                <Input
                  id="admin-password"
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-destructive-soft px-3 py-2 text-xs font-medium text-destructive">
                {error}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign In
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to storefront
            </Link>
          </div>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} MedBazzar Admin Portal
        </p>
      </div>
    </div>
  );
}
