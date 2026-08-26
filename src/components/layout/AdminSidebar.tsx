'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, Trophy, Users, Settings, Crosshair, LogOut, Menu, X, ClipboardList } from 'lucide-react';
import { clsx } from 'clsx';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

const ADMIN_BASE = '/control/arena-ops';

const navItems = [
  { href: ADMIN_BASE, icon: BarChart3, label: 'Overview', exact: true },
  { href: `${ADMIN_BASE}/tournaments`, icon: Trophy, label: 'Tournaments' },
  { href: `${ADMIN_BASE}/registrations`, icon: Users, label: 'Registrations', disabled: true },
  { href: `${ADMIN_BASE}/audit-log`, icon: ClipboardList, label: 'Audit Log' },
  { href: `${ADMIN_BASE}/settings`, icon: Settings, label: 'Settings' },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
  };

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  const SidebarContent = () => (
    <>
      {/* Brand */}
      <div className="p-4 border-b border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Crosshair className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="font-black text-white text-sm">FFArena</p>
            <p className="text-xs text-gray-500">Admin Panel</p>
          </div>
        </div>
        {/* Close button on mobile */}
        <button
          className="lg:hidden text-gray-400 hover:text-white p-1"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 pt-4">
        {navItems.map(({ href, icon: Icon, label, exact, disabled }) => (
          <Link
            key={href}
            href={disabled ? '#' : href}
            onClick={() => setOpen(false)}
            className={clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              disabled && 'pointer-events-none',
              isActive(href, exact)
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : disabled
                  ? 'text-gray-600 cursor-default'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
            )}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        ))}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-gray-800 space-y-1">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-500 hover:text-white hover:bg-gray-800 transition-colors"
        >
          ← Back to site
        </Link>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-gray-800 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile top bar with hamburger */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-800">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Crosshair className="w-4 h-4 text-white" />
          </div>
          <span className="font-black text-white text-sm">FFArena <span className="text-gray-500 font-normal text-xs">Admin</span></span>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-gray-800 transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile overlay drawer */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          onClick={() => setOpen(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          {/* Drawer */}
          <aside
            className="relative flex flex-col w-64 bg-gray-900 border-r border-gray-800 h-full z-10"
            onClick={e => e.stopPropagation()}
          >
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Desktop sidebar (always visible) */}
      <aside className="hidden lg:flex flex-col w-60 bg-gray-900 border-r border-gray-800 min-h-screen">
        <SidebarContent />
      </aside>
    </>
  );
}
