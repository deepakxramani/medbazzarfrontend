import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import OtpInput from 'react-otp-input';
import { ShieldCheck, ArrowLeft, Loader2, Phone, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import loginImg from '@/assets/login-img.png';
import { postData } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { isValidEmail, isValidPhone } from '@/lib/utils';
import type { UserProfile } from '@/types';
import { StorefrontLayout } from '@/components/layout/StorefrontLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';

type Step = 'phone' | 'verify' | 'register';

export default function LoginScreen() {
  useDocumentTitle('Sign In');
  const navigate = useNavigate();
  const location = useLocation();
  const { loginUser } = useAuth();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/';

  const [step, setStep] = useState<Step>('phone');
  const [mobileno, setMobileno] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [existingUser, setExistingUser] = useState<UserProfile | null>(null);

  // Registration fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [emailid, setEmailid] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const issueDemoOtp = () => {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedOtp(code);
    setEnteredOtp('');
    toast(`Demo OTP: ${code}`, { icon: '🔐', duration: 8000 });
  };

  const handleRequestOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isValidPhone(mobileno)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setLoading(true);
    const res = await postData<UserProfile>('users/check_userdata', { mobileno: mobileno.trim() });
    setLoading(false);

    if (!res.ok) {
      setError(res.error || 'Could not reach server. Please try again.');
      return;
    }

    issueDemoOtp();
    if (res.status && res.data && !Array.isArray(res.data)) {
      setExistingUser(res.data);
      setStep('verify');
    } else {
      setExistingUser(null);
      setStep('register');
    }
  };

  const handleVerifyOtp = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (enteredOtp.length !== 4) {
      setError('Enter the 4-digit OTP.');
      return;
    }
    if (enteredOtp !== generatedOtp) {
      setError('Incorrect OTP. Please try again.');
      return;
    }
    if (existingUser) {
      loginUser({ ...existingUser, mobileno: existingUser.mobileno || mobileno });
      toast.success(`Welcome back${existingUser.username ? `, ${existingUser.username.split(' ')[0]}` : ''}!`);
      navigate(redirectTo, { replace: true });
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!firstName.trim()) {
      setError('First name is required.');
      return;
    }
    if (!isValidEmail(emailid)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (enteredOtp !== generatedOtp) {
      setError('Incorrect OTP. Please try again.');
      return;
    }

    const payload: UserProfile = {
      mobileno: mobileno.trim(),
      emailid: emailid.trim(),
      username: [firstName.trim(), lastName.trim()].filter(Boolean).join(' '),
    };

    setLoading(true);
    const res = await postData('users/submit_user', payload);
    setLoading(false);

    if (res.ok && res.status) {
      loginUser(payload);
      toast.success('Account created! Welcome to MedBazzar.');
      navigate(redirectTo, { replace: true });
    } else {
      setError(res.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <StorefrontLayout showCategoryNav={false} showFooter={false}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Illustration Panel */}
          <div className="hidden md:flex flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-700 p-8 text-white shadow-lg">
            <img
              src={loginImg}
              alt="MedBazzar Healthcare"
              className="w-full max-w-sm rounded-2xl object-contain"
            />
            <div className="mt-6 text-center space-y-1.5">
              <h2 className="text-xl font-bold">Healthcare made effortless</h2>
              <p className="text-sm text-emerald-100">
                Manage addresses, reorder essentials, and track savings securely.
              </p>
            </div>
          </div>

          {/* Auth Card */}
          <Card className="p-6 sm:p-8 shadow-lg">
            {step === 'phone' && (
              <form onSubmit={handleRequestOtp} className="space-y-5">
                <div className="space-y-1.5">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-soft text-primary mb-1">
                    <Phone className="h-5 w-5" />
                  </div>
                  <h1 className="text-2xl font-extrabold text-foreground">Sign in to MedBazzar</h1>
                  <p className="text-sm text-muted-foreground">
                    Access your addresses, saved wishlist, and faster checkout.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="login-phone">Mobile Number</Label>
                  <div className="flex items-center gap-2">
                    <span className="flex h-10 items-center rounded-lg border border-input bg-slate-50 px-3 text-sm font-semibold text-foreground">
                      +91
                    </span>
                    <Input
                      id="login-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      autoFocus
                      placeholder="Enter 10-digit number"
                      value={mobileno}
                      error={Boolean(error)}
                      onChange={(e) => {
                        setMobileno(e.target.value.replace(/\D/g, '').slice(0, 10));
                        setError(null);
                      }}
                    />
                  </div>
                  {error && <p className="text-xs font-medium text-destructive">{error}</p>}
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Get OTP
                </Button>

                <p className="text-xs text-center text-muted-foreground leading-relaxed">
                  By continuing, you agree to MedBazzar&apos;s Terms of Service &amp; Privacy Policy.
                </p>
              </form>
            )}

            {step === 'verify' && (
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Change number
                </button>

                <div className="space-y-1">
                  <h1 className="text-2xl font-extrabold text-foreground">Verify OTP</h1>
                  <p className="text-sm text-muted-foreground">
                    Enter the 4-digit code sent to <strong className="text-foreground">+91 {mobileno}</strong>
                  </p>
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
                  <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>
                    Demo mode OTP (client-generated): <strong>{generatedOtp}</strong>. Backend SMS verification should replace this in production.
                  </span>
                </div>

                <div className="flex justify-center py-2">
                  <OtpInput
                    value={enteredOtp}
                    onChange={(val) => {
                      setEnteredOtp(val);
                      setError(null);
                    }}
                    numInputs={4}
                    inputType="tel"
                    renderSeparator={<span className="mx-1.5 text-muted-foreground">–</span>}
                    renderInput={(props) => (
                      <input
                        {...props}
                        className="!w-12 !h-12 rounded-xl border border-input bg-white text-center text-lg font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    )}
                  />
                </div>

                {error && <p className="text-xs font-medium text-center text-destructive">{error}</p>}

                <Button type="submit" size="lg" className="w-full">
                  Verify &amp; Sign In
                </Button>

                <button
                  type="button"
                  onClick={issueDemoOtp}
                  className="w-full text-center text-xs font-semibold text-primary hover:underline"
                >
                  Resend OTP
                </button>
              </form>
            )}

            {step === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Change number
                </button>

                <div className="space-y-1">
                  <h1 className="text-2xl font-extrabold text-foreground">Create your account</h1>
                  <p className="text-sm text-muted-foreground">
                    New to MedBazzar with <strong className="text-foreground">+91 {mobileno}</strong>
                  </p>
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
                  <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>
                    Demo mode OTP: <strong>{generatedOtp}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="reg-first">First Name *</Label>
                    <Input
                      id="reg-first"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="First name"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="reg-last">Last Name</Label>
                    <Input
                      id="reg-last"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="reg-email">Email Address</Label>
                  <Input
                    id="reg-email"
                    type="email"
                    value={emailid}
                    onChange={(e) => setEmailid(e.target.value)}
                    placeholder="you@example.com (optional)"
                  />
                </div>

                <div className="space-y-2 pt-1">
                  <Label className="block text-center">Enter 4-digit OTP</Label>
                  <div className="flex justify-center">
                    <OtpInput
                      value={enteredOtp}
                      onChange={(val) => {
                        setEnteredOtp(val);
                        setError(null);
                      }}
                      numInputs={4}
                      inputType="tel"
                      renderSeparator={<span className="mx-1.5 text-muted-foreground">–</span>}
                      renderInput={(props) => (
                        <input
                          {...props}
                          className="!w-11 !h-11 rounded-xl border border-input bg-white text-center text-base font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                      )}
                    />
                  </div>
                </div>

                {error && <p className="text-xs font-medium text-center text-destructive">{error}</p>}

                <Button type="submit" size="lg" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Create Account
                </Button>
              </form>
            )}

            <div className="mt-6 pt-4 border-t border-border flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Your personal data is safe with us
            </div>
          </Card>
        </div>
      </div>
    </StorefrontLayout>
  );
}
