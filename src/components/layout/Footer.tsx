import Link from 'next/link';
import { Crosshair, Globe, MessageCircle, PlaySquare, MessageSquare } from 'lucide-react';
import { createAdminClient } from '@/lib/supabase/admin';

export async function Footer() {
  const currentYear = new Date().getFullYear();
  const adminClient = createAdminClient();
  const { data: settings } = await adminClient.from('admin_settings').select('whatsapp_number, discord_link').single();
  const whatsapp = settings?.whatsapp_number ? `https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}` : '#';
  const discord = settings?.discord_link || '#';

  return (
    <footer className="border-t border-gray-800/80 bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <Crosshair className="w-5 h-5 text-white" />
              </div>
              <span className="font-black text-lg text-white">
                FF<span className="text-emerald-400">Arena</span>
              </span>
            </Link>
            <p className="text-gray-500 text-sm max-w-xs leading-relaxed">
              Nepal&apos;s premier Free Fire tournament platform. Compete, win, and rise to the top.
            </p>
            <div className="flex items-center gap-3 mt-6">
              {[
                { Icon: Globe, href: '#', label: 'Facebook' },
                { Icon: MessageCircle, href: whatsapp, label: 'WhatsApp' },
                { Icon: MessageSquare, href: discord, label: 'Discord' },
                { Icon: PlaySquare, href: '#', label: 'YouTube' },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 flex items-center justify-center text-gray-400 hover:text-white transition-all hover:border-emerald-500/40"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Platform</h4>
            <ul className="space-y-2.5">
              {[
                { href: '/dashboard', label: 'Browse Tournaments' },
                { href: '/signup', label: 'Create Account' },
                { href: '/login', label: 'Sign In' },
              ].map(link => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-500 hover:text-emerald-400 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Support</h4>
            <ul className="space-y-2.5">
              {[
                { href: '#how-it-works', label: 'How It Works' },
                { href: '#faq', label: 'FAQ' },
                { href: '#contact', label: 'Contact Us' },
              ].map(link => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-gray-500 hover:text-emerald-400 transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-600">
            © {currentYear} FFArena. All rights reserved. Not affiliated with Garena.
          </p>
          <p className="text-xs text-gray-600">
            Built for the Free Fire community 🎮
          </p>
        </div>
      </div>
    </footer>
  );
}
