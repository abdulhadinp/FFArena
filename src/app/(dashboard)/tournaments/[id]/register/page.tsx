'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight, Plus, Trash2, MessageCircle, QrCode, Users, Check } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/EmptyState';
import type { TournamentPublic, AdminSettings } from '@/lib/supabase/types';

interface Props {
  params: Promise<{ id: string }>;
}

type Step = 'team' | 'payment' | 'confirm';

export default function RegisterPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const [step, setStep] = useState<Step>('team');
  const [tournament, setTournament] = useState<TournamentPublic | null>(null);
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [teamName, setTeamName] = useState('');
  const [teamMembers, setTeamMembers] = useState([{ ign: '', uid: '' }]);
  const [paymentNote, setPaymentNote] = useState('');
  const [registrationId, setRegistrationId] = useState('');

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const [{ data: t }, { data: s }] = await Promise.all([
        supabase.from('tournaments_public').select('*').eq('id', id).single(),
        supabase.from('admin_settings').select('*').single(),
      ]);
      setTournament(t as TournamentPublic);
      setSettings(s as AdminSettings);
      setLoading(false);
    };
    load();
  }, [id]);

  const addMember = () => setTeamMembers(prev => [...prev, { ign: '', uid: '' }]);
  const removeMember = (idx: number) => setTeamMembers(prev => prev.filter((_, i) => i !== idx));
  const updateMember = (idx: number, field: 'ign' | 'uid', val: string) =>
    setTeamMembers(prev => prev.map((m, i) => i === idx ? { ...m, [field]: val } : m));

  const requiredMembers = tournament?.mode === 'squad' ? 4 : tournament?.mode === 'duo' ? 1 : 0;

  const handleSubmit = async () => {
    setError('');
    if (tournament?.mode !== 'solo' && !teamName.trim()) {
      setError('Team name is required for duo/squad registration.');
      return;
    }
    if (teamMembers.some(m => !m.ign.trim() || !m.uid.trim()) && tournament?.mode !== 'solo') {
      setError('All teammate IGNs and UIDs are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tournament_id: id,
          team_name: tournament?.mode !== 'solo' ? teamName : null,
          payment_reference_note: paymentNote,
          team_members: tournament?.mode !== 'solo' ? teamMembers : [],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed.');
        return;
      }

      setRegistrationId(data.registration.id);
      setStep('payment');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="text-center py-20 text-gray-400">
        Tournament not found.{' '}
        <Link href="/dashboard" className="text-emerald-400">Back to dashboard</Link>
      </div>
    );
  }

  const WHATSAPP_NUMBER = settings?.whatsapp_number || '';
  const ESEWA_QR = settings?.esewa_qr_url || '';

  const waMessage = `Hi! I've registered for "${tournament.title}" on FFArena. My registration ID is: ${registrationId}. Please confirm my payment.`;
  const waLink = `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, '')}?text=${encodeURIComponent(waMessage)}`;

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/dashboard" className="hover:text-gray-300">Dashboard</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href={`/tournaments/${id}`} className="hover:text-gray-300 truncate">{tournament.title}</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-gray-300">Register</span>
      </nav>

      {/* Step progress */}
      <div className="flex items-center gap-3 mb-8">
        {(['team', 'payment', 'confirm'] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${
              step === s ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400' :
              ['payment', 'confirm'].indexOf(step) > ['payment', 'confirm'].indexOf(s) ? 
                'border-emerald-500 bg-emerald-500 text-white' :
              'border-gray-700 bg-gray-800 text-gray-500'
            }`}>
              {['payment', 'confirm'].indexOf(step) > i ? <Check className="w-4 h-4" /> : i + 1}
            </div>
            {i < 2 && <div className={`flex-1 h-px transition-all ${
              ['payment', 'confirm'].indexOf(step) > i ? 'bg-emerald-500' : 'bg-gray-700'
            }`} />}
          </div>
        ))}
      </div>

      {/* STEP 1: Team setup */}
      {step === 'team' && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
          <div>
            <h1 className="text-xl font-black text-white mb-1">Register for Tournament</h1>
            <p className="text-sm text-gray-500">{tournament.title} · {tournament.mode}</p>
          </div>

          {/* Entry fee summary */}
          <div className="bg-gray-800/50 rounded-xl p-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Entry fee</span>
              <span className="font-bold text-emerald-400">
                {tournament.entry_fee === 0 ? 'Free' : `Rs. ${tournament.entry_fee}`}
              </span>
            </div>
          </div>

          {tournament.mode !== 'solo' && (
            <>
              <Input
                label="Team Name"
                value={teamName}
                onChange={e => setTeamName(e.target.value)}
                placeholder="Your team name"
                required
              />

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <Users className="w-4 h-4" /> Teammates
                    <span className="text-xs text-gray-500">({requiredMembers} needed)</span>
                  </label>
                  {teamMembers.length < requiredMembers && (
                    <Button variant="ghost" size="sm" onClick={addMember}>
                      <Plus className="w-3.5 h-3.5" /> Add
                    </Button>
                  )}
                </div>

                <div className="space-y-3">
                  {teamMembers.slice(0, requiredMembers).map((member, idx) => (
                    <div key={idx} className="bg-gray-800/50 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-400">
                          Teammate {idx + 1}
                        </span>
                        {teamMembers.length > 1 && (
                          <button onClick={() => removeMember(idx)} className="text-gray-600 hover:text-red-400 transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <Input
                        label="In-Game Name (IGN)"
                        value={member.ign}
                        onChange={e => updateMember(idx, 'ign', e.target.value)}
                        placeholder="TheirIGN"
                        required
                      />
                      <Input
                        label="Free Fire UID"
                        value={member.uid}
                        onChange={e => updateMember(idx, 'uid', e.target.value)}
                        placeholder="123456789"
                        required
                      />
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tournament.mode === 'solo' && (
            <div className="bg-gray-800/50 rounded-xl p-4 text-sm text-gray-400">
              Solo registration — you will be registered directly with your account IGN and UID.
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <Button fullWidth size="lg" loading={submitting} onClick={handleSubmit}>
            Continue to Payment
          </Button>
        </div>
      )}

      {/* STEP 2: Payment */}
      {step === 'payment' && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-xl font-black text-white mb-1">Pay via eSewa</h2>
            <p className="text-sm text-gray-500">Registration ID: <code className="text-emerald-400 font-mono">{registrationId.slice(0, 8)}...</code></p>
          </div>

          {/* Amount */}
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 text-center">
            <p className="text-xs text-gray-500 mb-1">Amount to pay</p>
            <p className="text-3xl font-black text-emerald-400">
              {tournament.entry_fee === 0 ? 'Free' : `Rs. ${tournament.entry_fee}`}
            </p>
          </div>

          {/* eSewa QR */}
          <div className="bg-white rounded-2xl p-4 flex flex-col items-center gap-3">
            <div className="flex items-center gap-2 text-gray-800 font-semibold text-sm">
              <QrCode className="w-4 h-4" />
              eSewa QR Code
            </div>
            {ESEWA_QR ? (
              <Image
                src={ESEWA_QR}
                alt="eSewa QR Code"
                width={200}
                height={200}
                className="rounded-lg"
              />
            ) : (
              <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-sm text-center">
                QR code not configured yet. Contact admin.
              </div>
            )}
          </div>

          {/* Instructions */}
          <ol className="space-y-2 text-sm text-gray-400">
            <li className="flex gap-2.5">
              <span className="w-5 h-5 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-xs flex-shrink-0 mt-0.5">1</span>
              Open eSewa and scan the QR code above
            </li>
            <li className="flex gap-2.5">
              <span className="w-5 h-5 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-xs flex-shrink-0 mt-0.5">2</span>
              Pay exactly <strong className="text-white">Rs. {tournament.entry_fee}</strong>
            </li>
            <li className="flex gap-2.5">
              <span className="w-5 h-5 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-xs flex-shrink-0 mt-0.5">3</span>
              Take a screenshot of the payment confirmation
            </li>
            <li className="flex gap-2.5">
              <span className="w-5 h-5 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-xs flex-shrink-0 mt-0.5">4</span>
              Send the screenshot to our WhatsApp with your registration ID
            </li>
          </ol>

          <Input
            label="Transaction note (optional)"
            value={paymentNote}
            onChange={e => setPaymentNote(e.target.value)}
            placeholder="e.g., eSewa transaction ID or note"
          />

          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            Send Screenshot via WhatsApp
          </a>

          <Button variant="outline" fullWidth onClick={() => setStep('confirm')}>
            I&apos;ve paid — Mark as done
          </Button>
        </div>
      )}

      {/* STEP 3: Confirmation */}
      {step === 'confirm' && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center space-y-4">
          <div className="text-5xl mb-2">🎮</div>
          <h2 className="text-xl font-black text-white">Registration Submitted!</h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            Your registration is <strong className="text-yellow-400">pending payment confirmation</strong>.
            Once the admin verifies your eSewa payment, your status will change to confirmed.
          </p>
          <div className="bg-gray-800 rounded-xl p-4 text-left space-y-2">
            <p className="text-xs text-gray-500">Registration ID</p>
            <p className="font-mono text-emerald-400 text-sm break-all">{registrationId}</p>
          </div>
          <p className="text-xs text-gray-500">
            Make sure you&apos;ve sent your payment screenshot to WhatsApp referencing this ID.
          </p>
          <Button fullWidth onClick={() => router.push(`/tournaments/${id}`)}>
            View Tournament
          </Button>
        </div>
      )}
    </div>
  );
}
