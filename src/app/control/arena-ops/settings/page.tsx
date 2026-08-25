'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/EmptyState';
import { Settings, QrCode, MessageCircle, Save, MessageSquare } from 'lucide-react';
import type { AdminSettings } from '@/lib/supabase/types';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Partial<AdminSettings>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(r => r.json())
      .then(d => { setSettings(d.settings || {}); setLoading(false); });
  }, []);

  const set = (field: string, value: string) =>
    setSettings(p => ({ ...p, [field]: value }));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setSuccess('Settings saved!');
      setTimeout(() => setSuccess(''), 3000);
    } catch { setError('Network error'); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <Spinner size="lg" />
    </div>
  );

  return (
    <div className="p-6 sm:p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-blue-500/20 border border-blue-500/30 rounded-xl flex items-center justify-center">
          <Settings className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">Platform Settings</h1>
          <p className="text-gray-500 text-sm">Manage eSewa QR, WhatsApp contact, and platform info</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Platform identity */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Platform Identity</h2>
          <Input
            label="Platform Name"
            value={settings.platform_name || ''}
            onChange={e => set('platform_name', e.target.value)}
            placeholder="FF Arena"
          />
          <Input
            label="Tagline"
            value={settings.platform_tagline || ''}
            onChange={e => set('platform_tagline', e.target.value)}
            placeholder="Nepal's Premier Free Fire Tournament Platform"
          />
        </div>

        {/* eSewa QR */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <QrCode className="w-5 h-5 text-emerald-400" />
            <h2 className="font-bold text-white">eSewa QR Code</h2>
          </div>
          <Input
            label="eSewa QR Image URL"
            type="url"
            value={settings.esewa_qr_url || ''}
            onChange={e => set('esewa_qr_url', e.target.value)}
            placeholder="https://your-supabase.co/storage/v1/object/public/..."
            hint="Upload the QR image to Supabase Storage and paste the public URL here"
          />
          {settings.esewa_qr_url && settings.esewa_qr_url.startsWith('http') && (
            <div className="bg-white rounded-xl p-3 w-fit">
              <Image
                src={settings.esewa_qr_url}
                alt="eSewa QR Preview"
                width={150}
                height={150}
                className="rounded"
                onError={() => {}}
              />
            </div>
          )}

          <div className="bg-gray-800/50 rounded-xl p-4 text-sm text-gray-400 space-y-2">
            <p className="font-medium text-gray-300">How to upload to Supabase Storage:</p>
            <ol className="space-y-1 list-decimal list-inside text-xs">
              <li>Go to your Supabase project → Storage</li>
              <li>Create a public bucket called <code className="text-emerald-400">payment</code></li>
              <li>Upload your eSewa QR image</li>
              <li>Right-click the file → Copy URL → paste it here</li>
            </ol>
          </div>
        </div>

        {/* WhatsApp */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-5 h-5 text-green-400" />
            <h2 className="font-bold text-white">WhatsApp Contact</h2>
          </div>
          <Input
            label="WhatsApp Number (with country code)"
            value={settings.whatsapp_number || ''}
            onChange={e => set('whatsapp_number', e.target.value)}
            placeholder="+9779812345678"
            hint="Players will click-to-chat this number after payment. Include + and country code."
          />
          {settings.whatsapp_number && (
            <a
              href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-green-400 hover:text-green-300 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Test WhatsApp link →
            </a>
          )}
        </div>

        {/* Discord */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold text-white">Discord Invite</h2>
          </div>
          <Input
            label="Discord Invite Link"
            type="url"
            value={settings.discord_link || ''}
            onChange={e => set('discord_link', e.target.value)}
            placeholder="https://discord.gg/..."
            hint="Players can click this link to join your community."
          />
          {settings.discord_link && (
            <a
              href={settings.discord_link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              Test Discord link →
            </a>
          )}
        </div>

        {error && <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400">{error}</div>}
        {success && <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-4 py-3 text-sm text-emerald-400">✅ {success}</div>}

        <Button type="submit" size="lg" loading={saving}>
          <Save className="w-4 h-4" />
          Save Settings
        </Button>
      </form>
    </div>
  );
}
