import type { Metadata } from 'next';
import Link from 'next/link';
import { Crosshair, Trophy, Users, Zap, Shield, ChevronRight, Star, Check, ArrowRight, Target, Clock } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { createAdminClient } from '@/lib/supabase/admin';
import { StatusBadge, ModeBadge } from '@/components/ui/Badge';
import { formatNPT } from '@/lib/formatNPT';
import type { TournamentPublic } from '@/lib/supabase/types';

export const revalidate = 60; // Cache landing page for 60 seconds

export const metadata: Metadata = {
  title: "FFArena — Nepal's Premier Free Fire Tournament Platform",
  description: "Join competitive Free Fire tournaments in Nepal. Register solo, duo, or squad. Win real prizes. Powered by FFArena.",
};

async function getUpcomingTournaments(): Promise<TournamentPublic[]> {
  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from('tournaments_public')
      .select('*')
      .in('status', ['open', 'upcoming'])
      .order('start_time', { ascending: true })
      .limit(3);
    return (data as TournamentPublic[]) || [];
  } catch {
    return [];
  }
}

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Users,
    title: 'Create Your Account',
    desc: 'Sign up with your Free Fire IGN and UID. Your identity is verified before every match.',
  },
  {
    step: '02',
    icon: Target,
    title: 'Register for a Tournament',
    desc: 'Browse open tournaments, pick your slot, and register solo, duo, or as a squad leader.',
  },
  {
    step: '03',
    icon: Zap,
    title: 'Pay via eSewa',
    desc: 'Scan the eSewa QR code, pay the entry fee, and send your payment screenshot to WhatsApp.',
  },
  {
    step: '04',
    icon: Trophy,
    title: 'Compete & Win',
    desc: 'Get the Room ID and Password just before the match starts. Play, dominate, and claim your prize.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Aarav Thapa',
    ign: 'GhostSlayer99',
    uid: '••••4521',
    quote: 'Won Rs. 3,000 in my first squad tournament. The platform is super clean and the admin confirms payments fast!',
    prize: 'Rs. 3,000',
    rating: 5,
  },
  {
    name: 'Sita Gurung',
    ign: 'PhoenixRisingX',
    uid: '••••8832',
    quote: 'Love that I can manage my team roster as squad leader. The room ID drops right on time — no chaos.',
    prize: 'Rs. 1,500',
    rating: 5,
  },
  {
    name: 'Raj Maharjan',
    ign: 'IronFistFF',
    uid: '••••2290',
    quote: 'Most legit tournament platform in Nepal. Payouts are real and the admin actually verifies your UID.',
    prize: 'Rs. 5,000',
    rating: 5,
  },
];

const FEATURES = [
  { icon: Shield, title: 'UID-Verified Matches', desc: 'Every player is verified by Free Fire UID before entering the lobby.' },
  { icon: Clock, title: 'Timed Room Reveal', desc: 'Room ID + Password unlock automatically close to match time — no leaks.' },
  { icon: Zap, title: 'Fast Confirmation', desc: 'Admin confirms eSewa payments within 30 minutes on match day.' },
  { icon: Users, title: 'Solo / Duo / Squad', desc: 'Register individually or manage your full team roster as the squad leader.' },
];

export default async function LandingPage() {
  const tournaments = await getUpcomingTournaments();

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <Navbar />

      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden grid-bg py-20 sm:py-32">
        {/* Radial glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl" />
        </div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-40 bg-gradient-to-b from-emerald-500/50 to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-8">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            Now hosting tournaments across Nepal 🇳🇵
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white leading-tight tracking-tight mb-6">
            Compete. Win.{' '}
            <span className="gradient-text glow-text">Dominate.</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Nepal&apos;s most trusted Free Fire tournament platform.{' '}
            <strong className="text-gray-300">Register your team, pay securely via eSewa,</strong>{' '}
            and fight for real prize pools every week.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link
              href="/signup"
              id="hero-cta-signup"
              className="group flex items-center gap-2 px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl text-base transition-all shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:-translate-y-0.5 active:scale-95"
            >
              Start Playing Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-8 py-4 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-200 font-bold rounded-xl text-base transition-all hover:-translate-y-0.5"
            >
              Browse Tournaments
            </Link>
          </div>

          {/* Hero stats */}
          <div className="grid grid-cols-3 gap-6 max-w-md mx-auto">
            {[
              { value: '500+', label: 'Players' },
              { value: 'Rs. 50K+', label: 'Prize Money' },
              { value: '100+', label: 'Matches' },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl sm:text-3xl font-black text-white mb-0.5">{stat.value}</div>
                <div className="text-xs text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== UPCOMING TOURNAMENTS TEASER ===== */}
      <section className="py-20 bg-gray-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white mb-2">
                Upcoming Tournaments
              </h2>
              <p className="text-gray-500 text-sm">Don&apos;t miss your chance to compete</p>
            </div>
            <Link
              href="/dashboard"
              className="hidden sm:flex items-center gap-1 text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
            >
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {tournaments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tournaments.map(t => (
                <Link key={t.id} href="/dashboard" className="group">
                  <div className="bg-gray-900 border border-gray-800 hover:border-emerald-500/40 rounded-xl p-5 transition-all hover:shadow-lg hover:shadow-emerald-500/10">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <h3 className="font-bold text-white group-hover:text-emerald-300 transition-colors">{t.title}</h3>
                      <div className="flex gap-1 flex-shrink-0">
                        <StatusBadge status={t.status} />
                        <ModeBadge mode={t.mode} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-emerald-400 font-semibold">
                        {t.entry_fee === 0 ? 'Free' : `Rs. ${t.entry_fee}`}
                      </span>
                      <span className="text-yellow-400 font-semibold flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5" /> Rs. {t.prize_pool.toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                      <span>{t.map}</span>
                      <span>{formatNPT(t.start_time)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-900/50 rounded-2xl border border-gray-800">
              <Trophy className="w-10 h-10 text-gray-700 mx-auto mb-3" />
              <p className="text-gray-500">No open tournaments right now. Check back soon!</p>
            </div>
          )}

          <div className="mt-6 text-center sm:hidden">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 text-sm text-emerald-400 hover:text-emerald-300 font-medium"
            >
              View all tournaments <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-3">
              How It Works
            </h2>
            <p className="text-gray-500 max-w-md mx-auto text-sm">
              From signup to victory in four simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="relative group">
                {/* Connector line */}
                <div className="hidden lg:block absolute top-8 left-full w-full h-px bg-gradient-to-r from-emerald-500/20 to-transparent -z-0 translate-x-0 last:hidden" />

                <div className="bg-gray-900/80 border border-gray-800 group-hover:border-emerald-500/30 rounded-2xl p-6 transition-all hover:shadow-lg hover:shadow-emerald-500/5 relative">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-xs font-bold text-emerald-500/60 font-mono">{step}</span>
                    <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                      <Icon className="w-5 h-5 text-emerald-400" />
                    </div>
                  </div>
                  <h3 className="font-bold text-white mb-2 text-sm">{title}</h3>
                  <p className="text-gray-500 text-xs leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="py-20 bg-gray-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-6">
                Why FFArena
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-4 leading-tight">
                Built for{' '}
                <span className="gradient-text">competitive</span>{' '}
                Free Fire players
              </h2>
              <p className="text-gray-500 leading-relaxed mb-8">
                We&apos;ve solved every friction point that plagues informal tournament organizers — from payment verification to room credential security.
              </p>

              <ul className="space-y-3">
                {[
                  'UID verified check-in for every participant',
                  'Room credentials released on a timed lock',
                  'Solo, Duo, and Squad modes supported',
                  'Pay securely via eSewa with WhatsApp confirmation',
                  'Admin CMS for instant registration management',
                ].map(item => (
                  <li key={item} className="flex items-center gap-3 text-sm text-gray-300">
                    <span className="w-5 h-5 bg-emerald-500/15 border border-emerald-500/30 rounded-full flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-emerald-400" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {FEATURES.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="bg-gray-900 border border-gray-800 hover:border-emerald-500/30 rounded-2xl p-5 transition-all hover:shadow-lg hover:shadow-emerald-500/5">
                  <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-emerald-400" />
                  </div>
                  <h3 className="font-bold text-white text-sm mb-1.5">{title}</h3>
                  <p className="text-gray-500 text-xs leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-3">
              Players Love FFArena
            </h2>
            <p className="text-gray-500 text-sm">Real feedback from our community</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ name, ign, quote, prize, rating }) => (
              <div key={ign} className="bg-gray-900 border border-gray-800 hover:border-emerald-500/20 rounded-2xl p-6 transition-all">
                {/* Stars */}
                <div className="flex items-center gap-0.5 mb-4">
                  {Array.from({ length: rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>

                <p className="text-gray-300 text-sm leading-relaxed mb-5 italic">
                  &ldquo;{quote}&rdquo;
                </p>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white text-sm">{name}</p>
                    <p className="text-xs text-gray-500">{ign}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-600">Won</p>
                    <p className="text-sm font-bold text-emerald-400">{prize}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="py-20 bg-gray-900/30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="bg-gradient-to-br from-emerald-500/10 to-gray-900/50 border border-emerald-500/20 rounded-3xl p-10 sm:p-14 relative overflow-hidden">
            <div className="absolute inset-0 grid-bg opacity-30" />
            <div className="relative">
              <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/30 animate-float">
                <Crosshair className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
                Ready to compete?
              </h2>
              <p className="text-gray-400 mb-8 max-w-md mx-auto">
                Create your free account, register for a tournament, and start your journey to the top.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/signup"
                  id="cta-section-signup"
                  className="group flex items-center gap-2 px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl transition-all shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:-translate-y-0.5"
                >
                  Create Free Account
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/dashboard"
                  className="px-8 py-4 text-gray-300 hover:text-white font-bold rounded-xl transition-colors"
                >
                  Browse first →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
