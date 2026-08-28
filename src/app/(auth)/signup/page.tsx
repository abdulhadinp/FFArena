'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, UserPlus, Info } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    username: '',
    ff_ign: '',
    ff_uid: '',
    phone_number: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (field: string, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.email) errs.email = 'Email is required';
    if (form.password.length < 8) errs.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (!form.username.trim()) errs.username = 'Username is required';
    if (!form.ff_ign.trim()) errs.ff_ign = 'Free Fire IGN is required';
    if (!form.ff_uid.trim()) errs.ff_uid = 'Free Fire UID is required';
    return errs;
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            username: form.username.trim(),
            ff_ign: form.ff_ign.trim(),
            ff_uid: form.ff_uid.trim(),
            phone_number: form.phone_number.trim() || null,
          },
        },
      });

      if (authError) {
        console.error('[Signup] Auth error:', authError);
        if (authError.message.includes('already registered')) {
          setError('An account with this email already exists. Please log in.');
        } else {
          setError(authError.message);
        }
        setLoading(false);
        return;
      }

      if (!data.session) {
        // This happens when email confirmation is enabled
        setError('Account created! If email confirmation is enabled, check your inbox. Otherwise, please log in.');
        setLoading(false);
        return;
      }

      // Use full page navigation to ensure cookies are sent to the server
      window.location.href = '/dashboard';
    } catch (err) {
      console.error('[Signup] Unexpected error:', err);
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-900/80 border border-gray-700/50 rounded-2xl p-8 shadow-2xl shadow-black/50">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-white mb-1.5">Create your account</h1>
        <p className="text-gray-500 text-sm">Join FFArena and start competing</p>
      </div>

      <form onSubmit={handleSignup} className="space-y-4">
        {/* Basic info */}
        <Input
          label="Email address"
          type="email"
          value={form.email}
          onChange={e => set('email', e.target.value)}
          placeholder="you@example.com"
          required
          autoComplete="email"
          error={errors.email}
        />
        <Input
          label="Username"
          type="text"
          value={form.username}
          onChange={e => set('username', e.target.value)}
          placeholder="YourUsername"
          required
          error={errors.username}
          hint="Displayed publicly on the platform"
        />

        {/* FF Identity — mandatory section */}
        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <Info className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <p className="text-xs font-semibold text-emerald-400">Free Fire Identity (Required)</p>
          </div>
          <p className="text-xs text-gray-500 -mt-1">
            Your IGN and UID are used to verify you in the custom room lobby. They cannot be skipped.
          </p>
          <Input
            label="Free Fire IGN"
            type="text"
            value={form.ff_ign}
            onChange={e => set('ff_ign', e.target.value)}
            placeholder="YourInGameName"
            required
            error={errors.ff_ign}
          />
          <Input
            label="Free Fire UID"
            type="text"
            value={form.ff_uid}
            onChange={e => set('ff_uid', e.target.value)}
            placeholder="123456789"
            required
            error={errors.ff_uid}
            hint="Find it in your FF profile page"
          />
        </div>

        <Input
          label="WhatsApp number"
          type="tel"
          value={form.phone_number}
          onChange={e => set('phone_number', e.target.value)}
          placeholder="+977 98XXXXXXXX"
          hint="Used for payment confirmation messages (optional)"
        />

        {/* Password */}
        <div className="relative">
          <Input
            label="Password"
            type={showPw ? 'text' : 'password'}
            value={form.password}
            onChange={e => set('password', e.target.value)}
            placeholder="At least 8 characters"
            required
            autoComplete="new-password"
            error={errors.password}
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            className="absolute right-3 bottom-2.5 text-gray-500 hover:text-gray-300 transition-colors"
          >
            {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <Input
          label="Confirm Password"
          type={showPw ? 'text' : 'password'}
          value={form.confirmPassword}
          onChange={e => set('confirmPassword', e.target.value)}
          placeholder="Repeat your password"
          required
          error={errors.confirmPassword}
        />

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <Button type="submit" fullWidth loading={loading} size="lg">
          <UserPlus className="w-4 h-4" />
          Create Account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Already have an account?{' '}
        <Link href="/login" className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  );
}
