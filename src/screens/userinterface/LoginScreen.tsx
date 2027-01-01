import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import OtpInput from 'react-otp-input';
import { ShieldCheck, ArrowLeft, Loader2, Mail, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import loginImg from '@/assets/login-img.png';
import { serverURL } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { isValidEmail, isValidPhone } from '@/lib/utils';
import type { UserProfile } from '@/types';
import { StorefrontLayout } from '@/components/layout/StorefrontLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';

type Step = 'email' | 'verify';

const RESEND_COOLDOWN = 30;

interface AuthApiResponse {
  status?: boolean;
  isNewUser?: boolean;
  token?: string;
  user?: UserProfile;
  message?: string;
}

async function postAuth(path: string, body: unknown): Promise<{ ok: boolean; status: number; data: AuthApiResponse }> {
  const res = await fetch(`${serverURL}/auth/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  let data: AuthApiResponse = {};
  try {
    data = (await res.json()) as AuthApiResponse;
  } catch {
    data = { status: false, message: 'Unexpected server response.' };
  }
  return { ok: res.ok, status: res.status, data };
}

export default function LoginScreen() {
  useDocumentTitle('Sign In');
  const navigate = useNavigate();
  const location = useLocation();
  const { loginUser } = useAuth();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/';

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
  const [otp, setOtp] = useState('');
  const [username, setUsername] = useState('');
  const [mobileno, setMobileno] = useState('');

  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Resend countdown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const sendOtp = async () => {
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const { ok, data } = await postAuth('send-otp', { email: cleanEmail });
      if (!ok || !data.status) {
        setError(data.message || 'Could not send OTP. Please try again.');
        return;
      }
      setIsNewUser(Boolean(data.isNewUser));
      setOtp('');
      setStep('verify');
      setCooldown(RESEND_COOLDOWN);
      toast.success('Verification code sent to your email!');
    } catch {
      setError('Unable to reach server. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async (e: FormEvent) => {
    e.preventDefault();
    await sendOtp();
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isNewUser) {
      if (!username.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (!isValidPhone(mobileno)) {
        setError('Please enter a valid 10-digit mobile number.');
        return;
      }
    }
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter the 6-digit verification code from your email.');
      return;
    }

    setLoading(true);
    try {
      const { ok, data } = await postAuth('verify-otp', {
        email: email.trim().toLowerCase(),
        otp,
        ...(isNewUser ? { username: username.trim(), mobileno: mobileno.trim() } : {}),
      });

      if (!ok || !data.status || !data.user) {
        setError(data.message || 'Verification failed. Please try again.');
        return;
      }

      loginUser(data.user, data.token);
      toast.success(
        isNewUser
          ? 'Account created! Welcome to MedBazzar.'
          : `Welcome back${data.user.username ? `, ${data.user.username.split(' ')[0]}` : ''}!`,
      );
      navigate(redirectTo, { replace: true });
    } catch {
      setError('Unable to reach server. Please check your connection.');
    } finally {
      setLoading(false);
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
              <h2 className="text-xl font-bold">Secure, passwordless sign in</h2>
              <p className="text-sm text-emerald-100">
                Get a one-time 6-digit code in your inbox — verified on the server and backed by JWT auth.
              </p>
            </div>
          </div>

          {/* Auth Card */}
          <Card className="p-6 sm:p-8 shadow-lg">
            {step === 'email' ? (
              <form onSubmit={handleRequestOtp} className="space-y-5">
                <div className="space-y-1.5">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-soft text-primary mb-1">
                    <Mail className="h-5 w-5" />
                  </div>
                  <h1 className="text-2xl font-extrabold text-foreground">Sign in to MedBazzar</h1>
                  <p className="text-sm text-muted-foreground">
                    Enter your email and we&apos;ll send a 6-digit verification code.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="login-email">Email Address</Label>
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    autoFocus
                    placeholder="you@example.com"
                    value={email}
                    error={Boolean(error)}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError(null);
                    }}
                  />
                  {error && <p className="text-xs font-medium text-destructive">{error}</p>}
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Send OTP
                </Button>

                <p className="text-xs text-center text-muted-foreground leading-relaxed">
                  New here? We&apos;ll automatically create your account after verifying your email.
                </p>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setStep('email');
                    setError(null);
                    setOtp('');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Change email
                </button>

                <div className="space-y-1">
                  <h1 className="text-2xl font-extrabold text-foreground">
                    {isNewUser ? 'Complete your account' : 'Check your inbox'}
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    We sent a 6-digit code to{' '}
                    <strong className="text-foreground">{email.trim().toLowerCase()}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-primary-soft px-3 py-2 text-xs font-medium text-primary">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Code expires in 5 minutes (also check spam/promotions folder).</span>
                </div>

                {isNewUser && (
                  <div className="space-y-3 pt-1">
                    <div className="space-y-1">
                      <Label htmlFor="reg-name">Full Name *</Label>
                      <Input
                        id="reg-name"
                        placeholder="e.g. Deepak Ramani"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          setError(null);
                        }}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="reg-phone">Mobile Number *</Label>
                      <div className="flex items-center gap-2">
                        <span className="flex h-10 items-center rounded-lg border border-input bg-slate-50 px-3 text-sm font-semibold text-foreground">
                          +91
                        </span>
                        <Input
                          id="reg-phone"
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          placeholder="10-digit number"
                          value={mobileno}
                          onChange={(e) => {
                            setMobileno(e.target.value.replace(/\D/g, '').slice(0, 10));
                            setError(null);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2 pt-1">
                  <Label className="block text-center">Enter 6-digit OTP</Label>
                  <div className="flex justify-center">
                    <OtpInput
                      value={otp}
                      onChange={(val) => {
                        setOtp(val.replace(/\D/g, ''));
                        setError(null);
                      }}
                      numInputs={6}
                      inputType="tel"
                      renderSeparator={<span className="mx-1 text-muted-foreground" />}
                      renderInput={(props) => (
                        <input
                          {...props}
                          className="!w-10 !h-12 sm:!w-11 rounded-xl border border-input bg-white text-center text-lg font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                      )}
                    />
                  </div>
                </div>

                {error && <p className="text-xs font-medium text-center text-destructive">{error}</p>}

                <Button type="submit" size="lg" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isNewUser ? 'Verify & Create Account' : 'Verify & Sign In'}
                </Button>

                <button
                  type="button"
                  disabled={cooldown > 0 || loading}
                  onClick={sendOtp}
                  className="w-full text-center text-xs font-semibold text-primary hover:underline disabled:text-muted-foreground disabled:no-underline"
                >
                  {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend OTP'}
                </button>
              </form>
            )}

            <div className="mt-6 pt-4 border-t border-border flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Server-verified OTP • Encrypted JWT session
            </div>
          </Card>
        </div>
      </div>
    </StorefrontLayout>
  );
}
