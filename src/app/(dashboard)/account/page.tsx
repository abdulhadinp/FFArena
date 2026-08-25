'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/EmptyState';
import { User, Shield, Phone, Save, AlertCircle } from 'lucide-react';
import type { Profile } from '@/lib/supabase/types';
import { updateProfile } from '@/app/actions/profile';

export default function AccountPage() {
  const [profile, setProfile] = useState<Partial<Profile>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (data) setProfile(data as Profile);
      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!profile.ff_ign?.trim()) { setError('Free Fire IGN is required.'); return; }
    if (!profile.ff_uid?.trim()) { setError('Free Fire UID is required.'); return; }

    setSaving(true);
    try {
      const result = await updateProfile({
        username: profile.username || '',
        ff_ign: profile.ff_ign?.trim() || '',
        ff_uid: profile.ff_uid?.trim() || '',
        phone_number: profile.phone_number?.trim() || null,
      });

      if (result.error) {
        setError(result.error);
        return;
      }
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1.5">Account Settings</h1>
        <p className="text-gray-500 text-sm">Manage your profile and Free Fire identity</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile info */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 bg-blue-500/20 border border-blue-500/30 rounded-lg flex items-center justify-center">
              <User className="w-4 h-4 text-blue-400" />
            </div>
            <h2 className="font-bold text-white">Profile</h2>
          </div>
          <Input
            label="Username"
            value={profile.username || ''}
            onChange={e => setProfile(p => ({ ...p, username: e.target.value }))}
            placeholder="YourUsername"
            required
          />
        </div>

        {/* FF Identity — always editable */}
        <div className="bg-gray-900 border border-emerald-500/20 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 bg-emerald-500/20 border border-emerald-500/30 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h2 className="font-bold text-white">Free Fire Identity</h2>
              <p className="text-xs text-gray-500">Update if your IGN or UID has changed</p>
            </div>
          </div>

          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-2.5 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-yellow-300/80">
              Make sure these match your in-game name and UID exactly. Admins verify this during lobby check-in.
            </p>
          </div>

          <Input
            label="Free Fire IGN"
            value={profile.ff_ign || ''}
            onChange={e => setProfile(p => ({ ...p, ff_ign: e.target.value }))}
            placeholder="YourInGameName"
            required
          />
          <Input
            label="Free Fire UID"
            value={profile.ff_uid || ''}
            onChange={e => setProfile(p => ({ ...p, ff_uid: e.target.value }))}
            placeholder="123456789"
            required
            hint="Find it on your in-game profile page"
          />
        </div>

        {/* Contact */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 bg-green-500/20 border border-green-500/30 rounded-lg flex items-center justify-center">
              <Phone className="w-4 h-4 text-green-400" />
            </div>
            <h2 className="font-bold text-white">Contact</h2>
          </div>
          <Input
            label="WhatsApp number"
            type="tel"
            value={profile.phone_number || ''}
            onChange={e => setProfile(p => ({ ...p, phone_number: e.target.value }))}
            placeholder="+977 98XXXXXXXX"
            hint="For payment confirmation messages"
          />
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-4 py-3 text-sm text-emerald-400">
            ✅ Profile updated successfully!
          </div>
        )}

        <Button type="submit" size="lg" loading={saving}>
          <Save className="w-4 h-4" />
          Save Changes
        </Button>
      </form>
    </div>
  );
}
